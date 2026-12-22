"""Manual public-source review queue. Writes reports only, never publishes rates."""
from pathlib import Path
import csv,subprocess,concurrent.futures,hashlib,json,time,urllib.robotparser,urllib.parse,re,datetime
from bs4 import BeautifulSoup
from zoneinfo import ZoneInfo
day=str(datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=6))).date())
root=Path('qa/evidence');root.mkdir(parents=True,exist_ok=True)
leads=list(csv.reader(open('data/leads.csv',encoding='utf-8-sig')))[1:]
extras=[
('order','BERC June retail order','https://customer.nesco.gov.bd/uploads/acts_and_policies/Retail-electricity-tariff-2026.pdf'),
('amend','BERC correction','https://customer.nesco.gov.bd/uploads/acts_and_policies/Retail-electricity-tariff-2026-amendment.pdf'),
('pbs','BREB PBS websites','https://reb.gov.bd/pages/static-pages/6922dfe0933eb65569e24707'),
('offices','BREB local office contacts','https://reb.gov.bd/pages/static-pages/6922e14b933eb65569e2b5d7'),
('docs','NESCO documents for new supply','https://customer.nesco.gov.bd/uploads/acts_and_policies/new-conn-documents-23-12-2025.pdf'),
('police','Bangladesh Police','https://www.police.gov.bd/en/hot_line_number'),
('geo','Bangladesh National Portal','https://bangladesh.gov.bd/'),
('bpdbapply','BPDB connections','https://newconnection.bpdb.gov.bd/'),
('measurement','US Energy Information Administration','https://www.eia.gov/energyexplained/electricity/measuring-electricity.php'),
('safety','CDC power line emergencies','https://www.cdc.gov/natural-disasters/safety/stay-safe-after-a-hurricane-or-other-tropical-storm.html'),
('gazette','Government Press 2024 historical','https://www.dpp.gov.bd/upload_file/gazettes/52599_58803.pdf'),
('nemcircular','Rooftop circular December 2025','https://customer.nesco.gov.bd/uploads/acts_and_policies/netmeter-circular-23-12-2025.pdf'),
('charter','NESCO citizen charter','https://customer.nesco.gov.bd/uploads/acts_and_policies/citizen_charter.pdf')]
ids='power berc press laws nbr library mirror bss prepaid applications citizen grs bpdb breb desco dpdc dpdcweb nesco wzpdcl homna pbsapply descoapply dpdcapply nescoapply wzpdclapply nescoportal descopre leaflet vending sreda solar nem nemfaq nemguide idcol grid nwpgcl egcb apscl rpcl bippa summit baraka bkash bkashbn reference'.split()
urls=[(ids[i],a[1],a[2]) for i,a in enumerate(leads)]+extras
def fetch(u,f):
 a=subprocess.run(['curl.exe','--proto','=https','--proto-redir','=https','-sSL','--max-time','16','--max-filesize','22000000','-A','BDBillPublicSourceReview/1.0','-o',str(f),'-w','%{http_code} %{url_effective}',u],capture_output=True)
 return a.stdout.decode(errors='replace').partition(' ')[::2]
def domain(items):
 u=items[0][2];rb=urllib.robotparser.RobotFileParser();r=root/(items[0][0]+'.robots')
 status,_=fetch(urllib.parse.urljoin(u,'/robots.txt'),r)
 if status=='200':rb.parse(r.read_text(encoding='utf8',errors='replace').splitlines())
 for key,name,url in items:
  f=root/(key+'.public')
  row=dict(id=key,organization=name,original_url=url,checked_at=day,status='unknown')
  if status=='200' and not rb.can_fetch('BDBillPublicSourceReview',url):row['status']='robots-disallowed'
  elif key in ['pbsapply','descoapply','dpdcapply','nescoapply','wzpdclapply','nescoportal','descopre','vending','bpdbapply']:
   row['status']='portal-link-only'
  else:
   time.sleep(max(.6,rb.crawl_delay('*') or 0))
   code,dest=fetch(url,f);row.update(status=code,resolved_url=dest)
   if code=='200' and f.exists():
    raw=f.read_bytes();row['checksum_if_available']=hashlib.sha256(raw).hexdigest()
    if raw.startswith(b'%PDF'):row['type']='pdf'
    else:
     doc=BeautifulSoup(raw.decode('utf8','replace'),'html.parser')
     row['title']=doc.title.get_text(strip=True)[:170] if doc.title else ''
     row['language']=doc.html.get('lang') if doc.html else None
  yield row
def main():
 groups={}
 for t in urls:groups.setdefault(urllib.parse.urlparse(t[2]).netloc,[]).append(t)
 with concurrent.futures.ThreadPoolExecutor(7) as p:
  result=[row for group in p.map(lambda g:list(domain(g)),groups.values()) for row in group]
 Path('reports').mkdir(exist_ok=True)
 Path('reports/source-probes.json').write_text(json.dumps(result,ensure_ascii=False,indent=1),encoding='utf8')
 if Path('data/sources.json').exists():
  known={x['id']:x for x in json.load(open('data/sources.json',encoding='utf8'))}
  alerts=[x['id'] for x in result if x['status']!='200' or x.get('checksum_if_available')!=known.get(x['id'],{}).get('checksum_if_available')]
  alerts+= [x['id'] for x in json.load(open('data/claims.json',encoding='utf8')) if x['next_review_date']<=day or (x.get('valid_to') and x['valid_to']<day)]
  Path('reports/review-queue.json').write_text(json.dumps(alerts,indent=1))
 print(len(result),'public entries checked or classified')
if __name__=='__main__':main()
