"""HEAD only for public directory targets. No lookups on customer portals."""
import concurrent.futures,subprocess,json
from pathlib import Path
from urllib.parse import urlparse
urls=sorted(set(x['url'].replace('http:','https:') for x in json.loads(Path('data/pbs.json').read_text(encoding='utf8'))))
def check(url):
 assert urlparse(url).hostname.endswith('.gov.bd')
 p=subprocess.run(['curl.exe','-IsSL','--proto','=https','--proto-redir','=https','--max-time','10','-o','NUL','-w','%{http_code} %{url_effective}',url],capture_output=True)
 return (url,p.stdout.decode(errors='replace'))
with concurrent.futures.ThreadPoolExecutor(5) as e:
 d=dict(e.map(check,urls))
Path('reports/pbs-links.json').write_text(json.dumps(d,indent=1))
print(len(d),sum(x.startswith('200') for x in d.values()))
