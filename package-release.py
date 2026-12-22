from pathlib import Path
import zipfile,json,hashlib,shutil
B=Path('.');R=Path('reports')
for name in ['footer375.png','footer1440.png','chrome.png','mobile.png','dark.png','mobile.json','desktop.json','audit.json','axe-.json','axe-bn.json','axe-appliance-calculator.json','axe-blog.json']:
 shutil.copyfile(B/'qa'/name,R/name)
(R/'test-run.txt').write_text((B/'full.log').read_text(encoding='utf-16'),encoding='utf8')
(R/'external-links.json').write_text(json.dumps(dict((s.split()[1],int(s.split()[0])) for s in (R/'links.txt').read_text(encoding='utf-8-sig').splitlines()),indent=2),encoding='utf8')
p=R/'original-seo-audit.md'
s=p.read_text(encoding='utf8')
if '## Technical findings' not in s:
 p.write_text(s+"""
## Technical findings

The extracted archive contains 40 files matching the original workspace byte for byte. It includes 20 indexable routes, ten articles, 404, a Google verification document, two icon versions, one shared social image, CSS, the front-end scripts, build and test files and host rules. The JSON inventory retains every title, heading set, description, schema string, link, alt inventory and page text from the source and live probes. Headings serve as keyword evidence. No traffic, search volume or Search Console history was supplied.

The hosted site differed from the ZIP. The home page used a runtime Tailwind script, aggregate rating metadata and a legacy script. The live /config/manifest.json and /js/sw.js were found separately. The worker used the bd-bill-calc-v2 cache and homepage fallback. The ZIP already contained retirement logic and lowercase publisher text. There was no dedicated analytics script in the ZIP inventory. The supplied source already used a single band function for the 60-unit example, but still applied demand to eligible lifeline accounts and modeled prepaid monthly cost without a separate deposit workflow. Its generic blue-green styles, manual HTML generation and shared thumbnails have been replaced.

The live missing-page probe returned status 200 with homepage canonical. Several clean paths also returned that same home document. A status of 200 in this baseline does not establish a distinct indexed page. See legacy-assets.json for script and cache observations and url-migration-map.csv for final actions.
""",encoding='utf8')
source=Path('BD-Bill-Calculator-NextJS-Source.zip')
deploy=Path('BD-Bill-Calculator-Netlify-Production.zip')
with zipfile.ZipFile(source,'w',zipfile.ZIP_DEFLATED,compresslevel=8) as z:
 for f in B.iterdir():
  if f.name!='PROJECT_PROGRESS.md' and f.is_file() and (f.suffix in {'.ts','.tsx','.mjs','.json','.md','.toml','.txt'} or f.name=='.gitignore'):z.write(f,f.name)
 for d in ['public','app','scripts','netlify','data']:
  for f in (B/d).rglob('*'):
   if f.is_file() and (f.suffix!='.py' or f.name in ['migration.py','knowledge.py','sources.py','links.py']):z.write(f,f.relative_to(B))
 for f in R.rglob('*'):
  if f.is_file():z.write(f,f)
 z.write('PROJECT_PROGRESS.md')
 z.write('package-release.py')
with zipfile.ZipFile(deploy,'w',zipfile.ZIP_DEFLATED,compresslevel=8) as z:
 for f in (B/'out').rglob('*'):
  if f.is_file():z.write(f,f.relative_to(B/'out'))
for a in [source,deploy]:
 with zipfile.ZipFile(a) as z:
  assert z.testzip() is None
  assert not any('node_modules' in n or n.startswith(('.env','.next/')) for n in z.namelist())
  if a==deploy:
   for f in ['google6cf348dae9b116c4.html','ads.txt']:assert z.read(f)==Path('site',f).read_bytes()
   for f in json.loads((R/'original-seo-audit.json').read_text(encoding='utf8'))['zip']:assert ('index' if f=='/' else f[1:])+'.html' in z.namelist()
   assert len([n for n in z.namelist() if n.startswith('blog/') and n.endswith('.html')])==40
  print(a,len(z.namelist()),a.stat().st_size,hashlib.sha256(a.read_bytes()).hexdigest())


