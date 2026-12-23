"""Rebuild reviewed snapshot from pinned inputs only. No automatic promotion of crawled pages."""
from pathlib import Path
import json,csv,re
D=Path("data")
day="2026-12-22"
def read(p):return Path(p).read_text(encoding="utf-8-sig").strip().splitlines()
def save(key,rows):
 (D/(key+'.json')).write_text(json.dumps(rows,ensure_ascii=False,indent=1),encoding="utf8")
def load(key):return json.loads((D/(key+'.json')).read_text(encoding="utf8"))
sources=load('sources')
lookup={x['id']:x for x in sources}
geo=[]
for l in read(D/'districts.txt'):
 div,rows=l.split('|')
 for r in rows.split(','):
  name,bn,*aliases=r.replace('_','~').split()
  geo.append(dict(id=name.lower(),division=div,district=name.replace('~',' '),bn=bn,aliases=aliases,city=None,union=None,ward=None,locality=None,zone=None,subzone=None,pbs=None,possible=[],confidence='unknown',source_ids=['geo']))
geo.append({**next(x for x in geo if x['district']=='Cumilla'),'id':'homna','city':'Homna • হোমনা','possible':['breb'],'pbs':'Cumilla PBS-3','confidence':'historical','source_ids':['homna','pbs']})
save('geography',geo)
rates=[]
for i,row in enumerate(read(D/'classes.txt')):
 k,name,bn,nums=row.split('|')
 demand,*prices=map(int,nums.split())
 v=k.split('-')[0]
 rates.append(dict(id=k,name=name,bn=bn,voltage=dict(LT='230/400 V',MT='11 kV',HT='33 kV',EHT='132/230 kV')[v],phase='1/3' if v=='LT' else '3',contract=dict(LT='≤7.5 / ≤80 kW',MT='>50 kW to 5 MW',HT='>5 to 30 MW',EHT=name)[v],demand=demand,prices=prices,page=1 if i<7 else 2 if i<15 else 3))
version=dict(id='BD-2026-06-r1',authority='BERC',order='2026/22',source_ids=['order','amend'],effective_from='2026-06',effective_to=None,checked_at=day,unit='paisa/kWh',classes=rates,life=463,cap=50,steps=[[75,526],[200,850],[300,910],[400,962],[600,1501],[None,1735]],meter=['pre','post'],minimum=None,rent=None,vat=None,exemptions=None,rounding=None,rebate=0.5,terms='p4 notes 2–7. Sanctioned kW for LT/MT. Higher of recorded maximum and 80% sanctioned for HT/EHT. MT-5 campus exception. Peak 17–23, EV super off-peak 05–09. Prepaid rebate on net excluding VAT.')
save('tariff_versions',[version])
providers=[];phones=[];procedures=[]
for key,phone,label in zip('power bpdb breb dpdc desco wzpdcl nesco'.split(),'16999 16200 16899 16116 16120 16117 16603'.split(),['Power Division','BPDB','BREB / Palli Bidyut','DPDC','DESCO','WZPDCL','NESCO']):
 phones.append(dict(id=key,organization=label,office='Central',purpose='Service',public_phone=phone,verified_hours=None,call_cost=None,supported_networks=None,escalation_route='grs',source_ids=['power'],last_verified=day))
 if key=='power':continue
 apply='pbsapply' if key=='breb' else key+'apply'
 providers.append(dict(id=key,name=label,official=lookup[key]['title_bn'],aliases=[label]+(['polli biddut','পল্লী বিদ্যুৎ','pbs','palli bidyut','পল্লী'] if key=='breb' else []),role='Board / PBS' if key=='breb' else 'Distributor',territory=None,portal=key,application=apply,payment=None,billing={'nesco':'nescoportal','desco':'descopre'}.get(key),complaint='grs',outage=None,tariff='order',source_ids=[key,apply,'applications','power']))
 for code,extra in [('LT-A','Ask about applicable rooftop rules and building clearance for taller buildings.'),('LT-B','Irrigation committee approval. Confirm land use and pump load.'),('LT-E','Trade licence. Check rooftop and building requirements.'),('LT-C1','Trade licence and industrial site evidence. Confirm rooftop rules.'),('LT-T','Purpose, duration, permission from the appropriate authority and tenancy evidence if applicable.')]:
  procedures.append(dict(id=key+code,provider=key,customer_type=code,request='New supply',prerequisites='Match class and office first',checklist=['Photo and an accepted identity document','Requested load', 'Site rights or applicable lease evidence',extra],channel=apply,fee=None,turnaround=None,escalation='grs',source_ids=['docs','applications',apply]))
for row in providers:
 k=row['id']
 row['links']={kind:dict(source_id=src,url=lookup[src]['original_url']) if src else None for kind,src in dict(website=k,application=row['application'],billing=row['billing'],complaint='grs',payment=None,outage=None,tariff='order').items()}
 for kind,url in {
 'nesco':{'payment':'https://customer.nesco.gov.bd/bill-payment-media','complaint':'https://complain.nesco.gov.bd/nesco-citizen-complaint','office':'https://customer.nesco.gov.bd/office-wise-complain'},
 'bpdb':{'outage':'https://bpdb.gov.bd/pages/static-pages/6922de2e933eb65569e18d6c'},
 'breb':{'office':lookup['offices']['original_url'],'payment':'https://reb.gov.bd/pages/static-pages/6922dcac933eb65569e11845'},
 'dpdc':{'payment':'https://dpdc.gov.bd/pages/static-pages/6922ddfb933eb65569e176f6','billing':'https://dpdc.gov.bd/pages/static-pages/6922dee2933eb65569e1e1bb'},
 'desco':{'payment':'https://desco.gov.bd/pages/static-pages/6922de0f933eb65569e17ea9','billing':'https://desco.gov.bd/pages/static-pages/6922e007933eb65569e251c9'},
 'wzpdcl':{'outage':'https://wzpdcl.gov.bd/pages/files/6965dba2af6c385f9948de39'}
 }.get(k,{}).items():row['links'][kind]=dict(source_id='library' if k=='nesco' else k,url=url)
save('distributors',providers);save('contacts',phones);save('procedures',procedures)
save('meters',[dict(id=x['id'],manufacturer=None,model=None,firmware=None,technology='prepaid',actions=[],labels=[],codes=[],manual=None,warning='Verify exact model with provider before entering codes.',source_ids=['power']) for x in providers])
save('examples',[dict(id=str(n),units=n) for n in map(int,'0 1 10 20 30 40 49 50 51 60 74 75 76 80 90 100 120 150 175 199 200 201 225 250 275 299 300 301 350 399 400 401 450 500 550 599 600 601 650 700 750 800 900 1000 1500 2000 5000'.split())])
save('test_fixtures',[dict(id=str(n),kwh=n,paisa=p) for n,p in zip([50,51,60,75,76,100,200,300,400,500,600,700],[23150,26826,31560,39450,40300,60700,145700,236700,332900,483000,633100,806600])])
save('update_history',[dict(id='2026-06-03',change='June schedule. Original first two LT-A entries 532 and 618 paisa superseded before use.'),dict(id='2026-06-04',change='Correction replaces lifeline and first regular rate.'),dict(id=day,change='Removed unsupported automatic lifeline demand waiver. Reviewed directory and connection list.')])
articles=[dict(id=l.split('|')[0],title=l.split('|')[3],category=l.split('|')[1]) for l in read('data/cases.txt')]
save('articles',articles)
knowledge=[]
def add(family,id,en,bn,alias,a,b,refs,tool,page,context,loc):
 knowledge.append(dict(id=id,family=family,intent=en,question_bn=bn,aliases=alias.split(';'),answer_en=a,answer_bn=b,source_ids=refs.split(),calculator_id=tool,needed_inputs=context.split(),decision_steps=['Confirm scope',loc,'Check exclusions'],exceptions='No provider-specific promise, personal data or unsupported fees',related_pages=['/services/'+page],reviewed_at=day,fallback='Check bill heading and ask distributor',locator=loc))
for x in rates:
 code=x['id'];price=' / '.join('৳%.2f'%(n/100) for n in x['prices'])
 add('classes',code,code+' '+x['name']+' rate?',code+' '+x['bn']+' দর কত?',code+' er dam koto;'+code+' rate ki',x['name']+'. '+('Flat, then off, optional super-off and peak where listed. '+price if price else 'Apply lifeline or regular bands, never both.')+' · ৳'+str(x['demand'])+'/kW/month. Check special terms.',x['bn']+'। '+('ফ্ল্যাট, এরপর প্রযোজ্য অফ, সুপার অফ ও পিক। '+price if price else 'লাইফলাইন অথবা সাধারণ ধাপ।')+' · ৳'+str(x['demand'])+'/কিলোওয়াট/মাস। বিশেষ শর্ত দেখুন।','order amend','getTariff','rates','class month','p'+str(x['page'])+' '+code+', p4 notes 2–7 and correction')
for p in load('pbs'):
 name=p['name']
 add('local',p['id'],'Where is the '+name+' website?',name+' এর ওয়েবসাইট কোনটি?',name+' er website koi;'+name+' link chai','Use the '+name+' entry in the BREB directory. Confirm the full branch number.', 'বিআরইবি তালিকায় '+name+' দেখুন। সমিতির নম্বর মিলিয়ে নিন।','pbs','findDistributor','finder','PBS',name)
for l in read(D/'answers.txt'):
 family,key,alias,a,b,refs,tool,page,context,loc=l.split('|')
 en,bn,other=alias.split('~')
 add(family,key,en,bn,other,a,b,refs,tool,page,context,loc)
save('knowledge',knowledge)
save('translations',[dict(id=x['id'],en=x['intent'],bn=x['question_bn']) for x in knowledge])
save('claims',[dict(id=x['id'],topic=x['family'],text_en=x['answer_en'],text_bn=x['answer_bn'],scope=x['needed_inputs'],source_ids=x['source_ids'],evidence_locator=x['locator'],valid_from='2026-06' if 'order' in x['source_ids'] else None,valid_to=None,confidence='qualified' if set(x['source_ids'])&{'prepaid','homna'} else 'reference',review_status='editorial',next_review_date='2026-12-29') for x in knowledge])
chunks=[]
for x in knowledge:
 s=lookup[x['source_ids'][0]]
 chunks.append({**x,'title':s['title_en'],'language':'en+bn','page_or_section':x['locator'],'url':s['original_url'],'class':x['id'] if x['family']=='classes' else None,'provider':'breb' if x['family']=='local' else None,'effective_from':s['effective_from'],'status':s['status']})
for key,rows in [('knowledge',chunks),('intents',[{**x,'split':'evaluation-family' if x['family'] in {'classes','safety','prepaid','billing','service'} else 'reference'} for x in knowledge])]:
 (D/(key+'.jsonl')).write_text(''.join(json.dumps(x,ensure_ascii=False)+'\n' for x in rows),encoding='utf8')
print(len(knowledge))
