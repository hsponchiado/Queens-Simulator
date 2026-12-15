"""Bake local metres east and south of Grant Hall. Requires Pillow and NumPy."""
import math, json, pathlib, urllib.request
from PIL import Image
import numpy as np
cache=pathlib.Path('.cache')
cache.mkdir(exist_ok=True)
def fetch(name,url):
    f=cache/name
    if not f.exists():
        urllib.request.urlretrieve(url,f)
    return f
osm=fetch('queens.osm.json','https://api.openstreetmap.org/api/0.6/map.json?bbox=-76.503,44.219,-76.487,44.231')
elements=json.load(open(osm))['elements']
nodes={e['id']:[round((e['lon']+76.495125)*79800,2),round((44.226023-e['lat'])*111120,2)] for e in elements if e['type']=='node'}
ways={e['id']:e for e in elements if e['type']=='way'}
def rings(members):
    parts=[ways[m['ref']]['nodes'][:] for m in members if m['role']=='outer' and m['ref'] in ways]
    while parts:
        p=parts.pop()
        while p[0]!=p[-1]:
            for i,q in enumerate(parts):
                if p[-1] in (q[0],q[-1]):
                    if p[-1]!=q[0]:q.reverse()
                    p+=parts.pop(i)[1:]
                    break
            else: break
        if p[0]==p[-1]:yield p
buildings=[];roads=[];land=[];trees=[];used=set()
def add(ids,t):
    p=[nodes[k] for k in ids]
    if len(p)<4 or not any(-600<x<545 and -535<z<565 for x,z in p):return
    area=abs(sum(a[0]*b[1]-a[1]*b[0] for a,b in zip(p,p[1:])))/2
    if area<13 or t.get('building') in ['roof','bridge','construction']:return
    h=t.get('height','0').split()[0]
    lv=t.get('building:levels','0').split(';')[0]
    height=float(h) if h.replace('.','').isdigit() else 0
    height=height or ((float(lv)*3.55+1 if lv.replace('.','').isdigit() and float(lv)>0 else 0)) or (14 if area>480 else 9 if area>180 else 7)
    buildings.append([t.get('name',''), round(height,1),p[:-1]])
for e in elements:
    t=e.get('tags',{})
    if e['type']=='relation' and 'building'in t:
        # Named buildings in the Integrated Learning Centre share an outer relation.
        named={tuple(w['nodes']):w['tags'] for m in e['members'] if m['role']=='outer'
               and (w:=ways.get(m['ref'])) and w.get('tags',{}).get('name')}
        for ids in rings(e['members']):
            add(ids,named.get(tuple(ids),t) if e['id']==13668799 else t)
        used.update(m['ref'] for m in e['members'] if m['role']=='outer')
    elif e['type']=='node' and t.get('natural')=='tree': trees.append(nodes[e['id']])
for k,w in ways.items():
    t=w.get('tags',{});ids=w['nodes'];p=[nodes[j] for j in ids]
    if k not in used and 'building'in t and ids[0]==ids[-1]:add(ids,t)
    if 'highway'in t and t.get('tunnel')!='yes' and t.get('indoor')!='yes':
        kind=t['highway']
        if kind in ['construction','proposed','corridor']:continue
        width={'tertiary':10,'secondary':11,'primary':12,'residential':7,'unclassified':8.5,'service':4.4,'pedestrian':4,'steps':2.5,'cycleway':2.7}.get(kind,2.2)
        if t.get('name')=='University Avenue':width=9
        if k==34591284:width=4.6
        if t.get('area')=='yes':land.append(['plaza',p])
        else:roads.append([width,p])
    if t.get('leisure')=='pitch':land.append(['pitch',p])
    if t.get('amenity')=='parking':land.append(['lot',p])
    if k==996757275:land.append(['plaza',p])
shore=[]
for k in [3751675,783476780,779735065,4600935,10905331]:
    shore.extend([nodes[n] for n in ways[k]['nodes'] if -740<nodes[n][0]<700 and nodes[n][1]>260])
def tile(x,y):
    f=fetch(f'{x}-{y}.png',f'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/15/{x}/{y}.png')
    a=np.asarray(Image.open(f).convert('RGB'),dtype=float)
    return a[:,:,0]*256+a[:,:,1]+a[:,:,2]/256-32768
dem=np.block([[tile(x,y) for x in [9420,9421]] for y in [11885,11886,11887]])
def elev(x,z):
    lon=x/79800-76.495125;lat=44.226023-z/111120
    i=round(((lon+180)/360*32768-9420)*256)
    j=round(((1-math.asinh(math.tan(math.radians(lat)))/math.pi)/2*32768-11885)*256)
    i=max(6,min(i,505))
    return round(float(np.mean(dem[j-6:j+7,i-6:i+7]))-92,2)
heights=[[elev(x,z) for x in range(-600,601,20)]for z in range(-600,601,20)]
json.dump(dict(buildings=buildings,roads=roads,land=land,trees=trees,shore=shore,heights=heights),open('src/data.json','w'),separators=(',',':'))
print(len(buildings),len(roads),len(trees),len(shore))
