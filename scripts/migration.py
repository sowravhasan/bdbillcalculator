"""Run from the package root after npm run check:seo."""
from pathlib import Path
import csv,json,xml.etree.ElementTree as ET
R=Path('reports') if Path('reports').exists() else Path('../reports')
def read(p):return json.loads(Path(p).read_text(encoding='utf-8-sig'))
def save(n,s):(R/n).write_text(s,encoding='utf8')
def table(n,rows):
 with (R/n).open('w',encoding='utf-8-sig',newline='') as f:csv.writer(f).writerows(rows)
audit=read(R/'original-seo-audit.json')
pages=read('qa/pages.json')
old=audit['zip'];live=audit['live']
assert set(old)-{'/404'}<=set(pages)
root=ET.parse('out/sitemap.xml')
assert len(root.getroot())==len(pages)
assert len(ET.parse('out/feed.xml').findall('channel/item'))==40
rules={r[0]:r[1] for l in Path('out/_redirects').read_text().splitlines() if len(r:=l.split())==3}
summary=['# URL and metadata comparison','','The home title keeps the deployed 2026 query and provider names. All 20 indexable ZIP routes and all ten existing articles have a canonical destination. New pages are listed below. The archive’s clean routes and the explicit /blog requirement determine canonical paths. The live site served many .html pages as separate 200 responses, usually with .html canonicals. That migration carries ranking risk. The export forces those aliases to their corresponding clean URL. Check Netlify normalization on a draft deploy before replacing the live version.','','Missing probes previously returned home content with status 200. The export has a dedicated 404 document and no universal rewrite. Earlier broad savings claims, unsupported ratings, social handles and time-specific prices were removed where the evidence did not support them. Providers share the LT-A calculator. No provider doorway pages were added. Article links remain available through the HTML directory regardless of search or pagination.','','Full field comparisons are in seo-diff.json. Inferred keyword intent uses original H1 and new title. HTTP evidence is from the baseline. Final codes represent local tests and configured rules.','']
matrix=[['Original path','Original status','Original final URL','Original canonical','ZIP title','Live title','Action','Destination','New title']]
diff={}
for p in sorted(set(pages)|set(live)|set(rules)):
 if '#' in p and p.endswith('.html'):continue
 v=live.get(p,{})
 data=v.get('data',{});data=data if isinstance(data,dict) else {}
 dest=rules.get(p,p)
 key=dest.split('?')[0].split('#')[0]
 action='301' if p in rules else 'improve' if p in old and p in pages else 'new' if p in pages else 'fragment' if '#' in p else 'file' if p in ['/robots.txt','/ads.txt','/sitemap.xml'] else '404'
 matrix.append([p,v.get('status'),v.get('url'),data.get('canonical'),old.get(p,{}).get('title'),data.get('title'),action,dest if action!='404' else '404',pages.get(key,{}).get('title')])
 if p in pages:
  prev=old.get(p,{})
  diff[p]=dict(zipTitle=prev.get('title'),zipDescription=prev.get('meta',{}).get('description'),liveTitle=data.get('title'),liveDescription=data.get('meta',{}).get('description'),liveCanonical=data.get('canonical'),liveSchema=data.get('schema'),intent=prev.get('primary'),previousLinks=prev.get('links'),final=pages[p])
  summary.extend(['## '+p+' ('+action+')','', 'Prior title in ZIP: '+str(prev.get('title') or 'New page'),'','Published title observed: '+str(data.get('title') or 'No live baseline'),'','New title: '+pages[p]['title'],'','New description: '+pages[p]['description'],''])
table('url-migration-map.csv',matrix)
save('seo-migration-report.md','\n'.join(summary));save('seo-diff.json',json.dumps(diff,ensure_ascii=False,indent=1))
save('final-seo-audit.md','# Static export\n\n'+str(len(pages))+' canonical pages. All have distinct titles and descriptions, a single H1, self canonical, social metadata and parseable JSON-LD. XML sitemap and RSS parsed. Lastmod is omitted rather than inferred from build time. External links were checked separately.\n\n'+'\n'.join('* '+p+' | '+v['title']+' | '+', '.join(v['schema']) for p,v in pages.items()))
table('content-inventory.csv',[['URL','Title','Description','Approx main words including UI','Type']]+[[p,v['title'],v['description'],v['words'],v['schema'][0]] for p,v in pages.items()])
table('image-licenses.csv',[['Asset','Source','Rights or license']]+[[str(x.relative_to('out')).replace(chr(92),'/'),'Original illustrated comparison with Lucide pictogram' if 'art' in x.parts else 'Project typography or brand design','Project artwork with Lucide ISC and MIT terms in /licenses/lucide.txt' if 'art' in x.parts else 'Original project artwork. Fonts retain their respective rights.'] for x in Path('out').rglob('*') if x.suffix in ['.webp','.avif','.png','.ico','.jpg','.svg'] and '_next' not in x.parts])
for name in ['mobile','desktop']:
 a=read('qa/'+name+'.json')
 assert not a.get('errors')
data=['# Lighthouse local homepage','', 'One headless Chromium lab run per profile on the local static server. The measured site had no ad script, CDN or live Netlify headers. Production performance, field INP and real-user Core Web Vitals remain unknown.','','| Profile | Performance | Accessibility | Best practices | SEO | LCP ms | CLS | Blocking ms |','|---|---|---|---|---|---|---|---|']
for profile in ['mobile','desktop']:
 a=read('qa/'+profile+'.json');m=a['metrics']
 data.append('| '+' | '.join(map(str,[profile,*[round(100*a['scores'][k]) for k in ['performance','accessibility','best-practices','seo']],m['largestContentfulPaint'],round(m['cumulativeLayoutShift'],6),m['totalBlockingTime']]))+' |')
save('performance-report.md','\n'.join(data))
print(len(pages),'routes',len(matrix)-1,'mapping rows')
