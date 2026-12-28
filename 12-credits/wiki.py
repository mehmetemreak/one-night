"""Reads how many bytes English and Turkish Wikipedia give to each person. python3 wiki.py -> people.json"""
import json,subprocess,urllib.parse,datetime,time
P="""Ada Lovelace|Alan Turing|Claude Shannon|Norbert Wiener|Warren Sturgis McCulloch|Walter Pitts|Cahit Arf|John McCarthy (computer scientist)|Marvin Minsky|Allen Newell|Herbert A. Simon|Arthur Samuel (computer scientist)|Oliver Selfridge|Ray Solomonoff|Frank Rosenblatt|I. J. Good|Donald Michie|Joseph Weizenbaum|Seymour Papert|Hubert Dreyfus|Margaret Boden|Lotfi A. Zadeh|Edward Feigenbaum|Terry Winograd|Karen Spärck Jones|Barbara J. Grosz|Alexey Ivakhnenko|Seppo Linnainmaa|Kunihiko Fukushima|Paul Werbos|John Hopfield|David Rumelhart|Ronald J. Williams|Judea Pearl|Leslie Valiant|Vladimir Vapnik|Geoffrey Hinton|Yann LeCun|Yoshua Bengio|Jürgen Schmidhuber|Sepp Hochreiter|Richard S. Sutton|Andrew Barto|Stuart J. Russell|Daphne Koller|Cynthia Breazeal|Fei-Fei Li|Demis Hassabis|Ilya Sutskever|Alex Krizhevsky|Ian Goodfellow|Ashish Vaswani|Timnit Gebru|Joy Buolamwini|Margaret Mitchell (scientist)""".split('|')
def api(l,**q):
    q.update(action='query',format='json',redirects=1,formatversion=2); time.sleep(.5)
    for k in range(8): # when asked to slow down, wait as long as asked
        r=subprocess.run(['curl','-sS','-m','30','-A','credits-script/1.0','-w','\n%{http_code} %header{retry-after}',f'https://{l}.wikipedia.org/w/api.php?'+urllib.parse.urlencode(q)],capture_output=True,text=True,check=True).stdout
        body,code=r.rsplit('\n',1); c=code.split()
        if c[0]=='200': return json.loads(body)['query']
        if c[0] not in('429','503'): raise SystemExit(code)
        time.sleep(min(60,int(c[1])+2 if len(c)>1 and c[1].isdigit() else 30))
    raise SystemExit('still limited')
o=[]
for i in range(0,len(P),25):
    ch=P[i:i+25]; q=api('en',titles='|'.join(ch),prop='info|langlinks|pageprops',lllang='tr',lllimit='max',ppprop='disambiguation')
    r={x['from']:x['to'] for x in q.get('redirects',[])}; pg={x['title']:x for x in q['pages']}; tr={}
    ts=[x['langlinks'][0]['title'] for x in q['pages'] if x.get('langlinks')]
    if ts:
        t=api('tr',titles='|'.join(ts),prop='info'); rr={x['from']:x['to'] for x in t.get('redirects',[])}; tp={x['title']:x.get('length') for x in t['pages']}; tr={x:tp.get(rr.get(x,x)) for x in ts}
    for n in ch:
        x=pg.get(r.get(n,n),{}); l=x.get('langlinks'); bad=x.get('missing') or 'disambiguation' in x.get('pageprops',{})
        o.append(dict(name=n.split(' (')[0],page=x.get('title'),en=None if bad else x.get('length'),tr=tr.get(l[0]['title']) if l else None))
json.dump(dict(read=str(datetime.date.today()),people=o),open('people.json','w'),ensure_ascii=False,indent=0)
for x in sorted(o,key=lambda x:-(x['en'] or 0)): print(x['en'],x['tr'],x['name'],'' if x['page'] and x['page'].startswith(x['name']) else '<- '+str(x['page']))
