import json
d=json.load(open('people.json'))
t=open('template.html',encoding='utf8').read()
open('index.html','w',encoding='utf8').write(t.replace('/*PEOPLE*/',json.dumps([[p['name'],p['en'],p['tr']] for p in d['people']],ensure_ascii=False)))
print(len(d['people']),'people,',sum(p['tr'] is None for p in d['people']),'missing in Turkish')
