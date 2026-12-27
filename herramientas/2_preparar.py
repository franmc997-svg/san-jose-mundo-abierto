"""Convierte los datos abiertos (Overture Maps / OpenStreetMap, relieve Terrarium) en los
archivos compactos que usa el juego. Uso: python 2_preparar.py <carpeta_data> <carpeta_tiles> <salida>
Sistema local: metros, x = este, z = sur, origen cerca del Teatro Melico Salazar."""
import json,math,random,sys,os,urllib.request,concurrent.futures as cf
import numpy as np, shapely
from shapely.geometry import Polygon,LineString,Point
from shapely.strtree import STRtree
from scipy.ndimage import gaussian_filter,map_coordinates
from PIL import Image
D,T,O=sys.argv[1:4]
LON0,LAT0=-84.0795,9.9335
KX=111320*math.cos(math.radians(LAT0));KY=110574
W,S,E,N=-84.112,9.922,-84.062,9.946
X0,X1,Z0,Z1=-3550,1900,-1370,1260
R=random.Random(506)
load=lambda k:[json.loads(l) for l in open(f'{D}/{k}.json')]
def geo(w):
  g=shapely.from_wkt(w) if isinstance(w,str) else w
  return shapely.transform(g,lambda a:np.column_stack(((a[:,0]-LON0)*KX,-(a[:,1]-LAT0)*KY)))
name=lambda x:(x.get('names')or{}).get('primary')
polys=lambda g:[p for p in (g.geoms if hasattr(g,'geoms') else [g]) if p.geom_type=='Polygon' and p.area>0]
dm=lambda cs:[int(round(v*10)) for c in cs for v in c[:2]]
def save(f,rows):
  with open(f'{O}/{f}.json','w') as o:
    o.write('[\n'+',\n'.join(json.dumps(r,ensure_ascii=False,separators=(',',':')) for r in rows)+'\n]\n')
  print(f,len(rows),os.path.getsize(f'{O}/{f}.json')//1024,'KB',flush=True)
inside=lambda x,z,m=0:X0-m<x<X1+m and Z0-m<z<Z1+m
box=shapely.box(X0,Z0,X1,Z1)

# ---------- relieve
def tile(z,x,y):
  f=f'{T}/{z}_{x}_{y}.png'
  if not os.path.exists(f): urllib.request.urlretrieve(f'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png',f)
  a=np.asarray(Image.open(f).convert('RGB')).astype(float)
  return a[...,0]*256+a[...,1]+a[...,2]/256-32768
def sampler(z,w,s,e,n,sig):
  k=2**z;fx=lambda lo:(lo+180)/360*k;fy=lambda la:(1-np.arcsinh(np.tan(np.radians(la)))/math.pi)/2*k
  xa,xb,ya,yb=int(fx(w)),int(fx(e)),int(fy(n)),int(fy(s))
  with cf.ThreadPoolExecutor(8) as p:
    t=list(p.map(lambda q:tile(z,q[1],q[0]),[(y,x) for y in range(ya,yb+1) for x in range(xa,xb+1)]))
  nx=xb-xa+1;m=np.vstack([np.hstack(t[i*nx:(i+1)*nx]) for i in range(yb-ya+1)])
  if sig:m=gaussian_filter(m,sig)
  return lambda x,zz:map_coordinates(m,[(fy(LAT0-np.asarray(zz)/KY)-ya)*256-.5,(fx(LON0+np.asarray(x)/KX)-xa)*256-.5],order=1,mode='nearest')
hs=sampler(14,W-.02,S-.02,E+.02,N+.02,3.2)
PASO=12.5;nx=int((X1-X0)/PASO)+1;nz=int(math.ceil((Z1-Z0)/PASO))+1
gx,gz=np.meshgrid(X0+np.arange(nx)*PASO,Z0+np.arange(nz)*PASO)
H=hs(gx,gz);base=float(hs(np.array([85.]),np.array([81.]))[0])
rows=[{'x0':X0,'z0':Z0,'paso':PASO,'nx':nx,'nz':nz,'base':round(base,1)}]+[[int(round((v-base)*10)) for v in r] for r in H]
save('relieve',rows);print('relieve',H.min(),H.max(),base)
hh=sampler(11,LON0-.45,LAT0-.45,LON0+.45,LAT0+.45,.6)
NA=288;rad=[1200*(45000/1200)**(i/44) for i in range(45)]
rows=[{'radios':[round(r) for r in rad],'na':NA}]
for r in rad:
  a=np.arange(NA)/NA*2*math.pi;rows.append([int(round(v-base)) for v in hh(r*np.cos(a),r*np.sin(a))])
save('horizonte',rows)

# ---------- calles
ANCHO={'trunk':10.5,'primary':10,'secondary':9.5,'tertiary':8.5,'residential':7,'living_street':6,'unknown':6,'service':4.2,'pedestrian':9,'footway':2,'steps':2,'path':1.6,'track':3,'standard_gauge':3}
COD={k:i for i,k in enumerate(['trunk','primary','secondary','tertiary','residential','living_street','unknown','service','pedestrian','footway','steps','path','track','standard_gauge'])}
B=[]
for x in load('building'):
  if x['is_underground']:continue
  for p in polys(geo(x['geometry'])):
    p=p.simplify(.25)
    if p.geom_type=='Polygon' and p.is_valid and p.area>9 and inside(p.centroid.x,p.centroid.y,20):B.append((x,p))
BT=STRtree([p for _,p in B])
nodos={};nxy=[];nombres=[''];ni={'':0};calles=[];lin=[]
for s in load('segment'):
  g=geo(s['geometry']);c=s['class']
  if c not in ANCHO or not g.intersects(box):continue
  w=ANCHO[c]
  if COD[c]<8:
    pts=[g.interpolate(t,True) for t in np.linspace(.12,.88,9)]
    ds=sorted(BT.geometries[i].distance(p) for p in pts for i in [BT.nearest(p)])
    w=max(3.4 if c=='service' else 5,min(w,2*ds[2]-2.6))
  ow=0
  for a in s['access_restrictions'] or []:
    h=(a.get('when')or{})
    if a['access_type']=='denied' and h.get('heading')and not h.get('mode'):ow={'backward':1,'forward':-1}[h['heading']]
  n=name(s) or ''
  if n not in ni:ni[n]=len(nombres);nombres.append(n)
  L=g.length;cs=list(g.coords);ac=[0]
  for a,b in zip(cs,cs[1:]):ac.append(ac[-1]+math.dist(a[:2],b[:2]))
  con=sorted(s['connectors'],key=lambda q:q['at'])
  for a,b in zip(con,con[1:]):
    da,db=a['at']*L,b['at']*L
    if db-da<.5:continue
    P=[g.interpolate(da).coords[0]]+[q for q,t in zip(cs,ac) if da+.3<t<db-.3]+[g.interpolate(db).coords[0]]
    q=[]
    for k,pt in((a,P[0]),(b,P[-1])):
      i=k['connector_id']
      if i not in nodos:nodos[i]=len(nxy);nxy.append(pt)
      q.append(nodos[i])
    if ow==-1:P=P[::-1];q=q[::-1]
    calles.append([COD[c],round(w*10),abs(ow),ni[n],q[0],q[1],dm(P)]);lin.append(LineString([p[:2] for p in P]))
sem=set();nt=STRtree([Point(p) for p in nxy])
for x in load('infrastructure'):
  if x['class']=='traffic_signals':
    p=geo(x['geometry'])
    grado={}
    for i in nt.query(p.buffer(22)):sem.add(int(i))
grado=[0]*len(nxy)
for c in calles:
  if c[0]<7:grado[c[4]]+=1;grado[c[5]]+=1
sem=[i for i in sem if grado[i]>=3]
save('calles',[{'nombres':nombres,'semaforos':sorted(sem),'nodos':dm(nxy)}]+calles)
veh=[(l,c) for l,c in zip(lin,calles) if c[0]<8 or c[0]==13]
VT=STRtree([l for l,_ in veh])
def en_calle(p,m=0):
  return any(veh[i][0].distance(p)<veh[i][1][1]/20+m for i in VT.query(p.buffer(9+m)))

# ---------- edificios
PISOS={'Delta Hotels by Marriott San Jose Aurola':17,'Centro Colón':13,'INS - Sede Corporativa Financiera':8,'Museo del Jade y la Cultura Precolombina':5,'Hotel Presidente':8,'Parqueo La Asamblea':2,'Estación Pacífico':2,'Antigua Aduana':2,'Mercado Central de San José':2,'Mercado Borbón':2,'Museo Nacional de Costa Rica':2,'Casa Amarilla':2,'El Castillo Azul':2,'Teatro Melico Salazar':3,'Correos de Costa Rica - San José':3,'Teatro Variedades':2,'Museo de Arte Costarricense':2,'Hotel Balmoral':7,'Hotel del Rey':5}
ESPECIAL={'Teatro Nacional':'teatro','Catedral Metropolitana de San José':'catedral','Asamblea Legislativa de la República de Costa Rica':'asamblea','Correos de Costa Rica - San José':'correos','Museo Nacional de Costa Rica':'museo','Parroquia Nuestra Señora de La Merced':'iglesia','Parroquia Nuestra Señora de la Soledad':'iglesia','Parroquia Nuestra Señora de los Dolores':'iglesia','Parroquia Nuestra Señora de El Carmen':'iglesia','Parroquia Santa Teresita del Niño Jesús':'iglesia','Iglesia San Juan Bosco':'iglesia','Templo Votivo del Corazón de Jesús':'iglesia','Iglesia de Las Ánimas':'iglesia','Parroquia Nuestra Señora de Luján':'iglesia','Museo del Jade y la Cultura Precolombina':'jade','Museo de Arte Costarricense':'blanco','Instituto Costarricense de Electricidad':'oficina','El Castillo Azul':'azul','Casa Amarilla':'amarillo'}
TIPO={'casa':0,'comercio':1,'oficina':2,'apto':3,'bodega':4,'iglesia':5,'publico':6,'teatro':7,'catedral':8,'asamblea':9,'correos':10,'museo':11,'jade':12,'blanco':13,'azul':14,'amarillo':15}
edi=[];BP=[]
for x,p in B:
  n=name(x);a=p.area;c=p.representative_point()
  pi=sum(p.intersection(veh[i][0].buffer(veh[i][1][1]/20-.3,cap_style=2)).area for i in VT.query(p))
  if pi>.3*a and not n:continue
  cen=math.hypot(p.centroid.x-100,p.centroid.y+100);cl=(x['class']or'')
  f=PISOS.get(n) or x['num_floors'];r=R.random()
  if not f:
    if cen<800:f=(1 if r<.2 else 2 if r<.62 else 3 if r<.88 else 4) if a>110 else (1 if r<.5 else 2)
    else:f=1 if r<.66 else 2 if r<.95 else 3
    if a>1500:f=min(f+(1 if cen<900 else 0),4) 
  f=min(f,32)
  if n in ESPECIAL:t=ESPECIAL[n]
  elif n and any(k in n for k in('Iglesia','Parroquia','Templo')):t='iglesia'
  elif f>=9:t='apto' if n and any(k in n for k in('Cond','Apart','Aptos','Torres')) else 'oficina'
  elif f>=5:t='apto' if R.random()<.45 else 'oficina'
  elif a>1100 and cen>800:t='bodega'
  elif cl in('school','university','hospital','government','public','civic','college'):t='publico'
  elif cen<950 or a>420:t='comercio'
  else:t='casa'
  h=float(x['height'] or 0) or (f*3.15+(.6 if f<3 else 1.2))
  if t=='bodega':h=6+R.random()*2
  if t=='iglesia':h=8 if a<600 else 11
  fijo={'teatro':14,'catedral':13,'asamblea':70,'correos':14,'jade':25,'museo':8}
  h=fijo.get(t,h)
  q=0
  if f<=2 and a<650 and t in('casa','comercio','blanco','amarillo','azul') and not p.interiors or t in('iglesia','catedral'):
    mr=p.minimum_rotated_rectangle
    if mr.geom_type=='Polygon' and a>(.8 if t in('casa','comercio') else .3)*mr.area:
      m=list(mr.exterior.coords);u=math.dist(m[0],m[1]);v=math.dist(m[1],m[2]);k=0 if u>=v else 1
      an=math.atan2(m[k+1][1]-m[k][1],m[k+1][0]-m[k][0])
      q=[round(mr.centroid.x*10),round(mr.centroid.y*10),round(max(u,v)*10),round(min(u,v)*10),round(an*1000)]
  p=shapely.geometry.polygon.orient(p,1)
  edi.append([TIPO[t],round(h*10),n or 0,q]+[dm(r.coords[:-1]) for r in [p.exterior,*p.interiors]]);BP.append(p)
save('edificios',edi)
BT=STRtree(BP)
en_edif=lambda p,m=0:len(BT.query(p,'dwithin',m))>0 if m else len(BT.query(p,'intersects'))>0

# ---------- zonas
Z=[];parq=[];cancha=[]
K={'park':'parque','garden':'jardin','grass':'pasto','grassland':'pasto','pitch':'cancha','greenfield':'pasto','plaza':'plaza','brownfield':'lote','cemetery':'cementerio','track':'pista','playground':'plaza','stadium':'estadio','flowerbed':'jardin','dog_park':'pasto','wood':'bosque','forest':'bosque','scrub':'bosque','lake':'agua','swimming_pool':'agua','parking':'parqueo','school':'escuela','university':'escuela','construction':'lote'}
for src in('land_use','land','water','infrastructure'):
  for x in load(src):
    k=K.get(x['class'])
    if not k:continue
    if k in('parque','jardin','pasto') and (name(x) or '').startswith(('Plaza ','Plazoleta','Boulevard')) and 'Deportes' not in name(x) and 'Hatillo' not in name(x) and 'Cleto' not in name(x):k='plaza'
    for p in polys(geo(x['geometry'])):
      if not p.intersects(box):continue
      p=p.simplify(.3)
      if p.geom_type!='Polygon' or not p.is_valid:continue
      Z.append((k,p,name(x)))
      if k in('parque','bosque','jardin','cementerio'):parq.append((k,p))
      if k in('cancha','pista','plaza','agua','parqueo','estadio'):cancha.append(p)
orden=['escuela','lote','parque','cementerio','estadio','pasto','bosque','jardin','parqueo','plaza','pista','cancha','agua']
Z.sort(key=lambda z:(orden.index(z[0]),-z[1].area))
rios=[]
for x in load('water'):
  g=geo(x['geometry'])
  if g.geom_type=='LineString' and g.intersects(box) :rios.append(['rio' if x['class']=='river' else 'quebrada',name(x) or 0,dm(g.coords)])
save('zonas',[[k,n or 0]+[dm(r.coords[:-1]) for r in [p.exterior,*p.interiors]] for k,p,n in Z]+rios)

# ---------- árboles  [x,z,especie,tamaño]  0 frondoso 1 palma 2 roble sabana 3 corteza amarilla 4 ciprés
CT=STRtree(cancha);arb=[];ya={}
def planta(x,z,esp=None,m=1.2):
  p=Point(x,z)
  if not inside(x,z,-5) or en_edif(p,m) or en_calle(p,.6):return
  k=(int(x//3.5),int(z//3.5))
  if any((k[0]+i,k[1]+j) in ya for i in(-1,0,1) for j in(-1,0,1)):return
  ya[k]=1;r=R.random()
  if esp is None:esp=0 if r<.62 else 1 if r<.72 else 2 if r<.86 else 3 if r<.93 else 4
  arb.append([round(x*10),round(z*10),esp,round(7+R.random()*7)])
for x in load('land'):
  g=geo(x['geometry'])
  if x['class']=='tree':planta(g.x,g.y,m=.3)
  if x['class']=='tree_row':
    for i in range(int(g.length//8)+1):q=g.interpolate(i*8);planta(q.x,q.y)
for k,p in parq:
  a,b,c,d=p.bounds
  for i in range(min(900,int(p.area/(55 if k=='bosque' else 230)))):
    x,z=R.uniform(a,c),R.uniform(b,d);q=Point(x,z)
    if p.contains(q) and (k=='bosque' or not len(CT.query(q,'intersects'))):planta(x,z,0 if k=='bosque' and R.random()<.8 else None)
for i in range(16000):
  x,z=R.uniform(X0,X1),R.uniform(Z0,Z1)
  if math.hypot(x,z)>700 and not len(CT.query(Point(x,z),'intersects')):planta(x,z,m=2.2)
  if len(arb)>9000:break
save('arboles',arb)

# ---------- postes con cableado: [x,z,rumbo, ...] por tramo
pos=[];lib={}
for l,c in zip(lin,calles):
  if c[0]>6 or l.length<22:continue
  lado=1 if (c[3]*7+c[0])%2 else -1;fila=[];n=int(l.length//31)+1
  for i in range(n):
    s=(i+.5)*l.length/n;p=l.interpolate(s);q=l.interpolate(min(s+1,l.length));o=l.interpolate(max(s-1,0))
    a=math.atan2(q.y-o.y,q.x-o.x);d=c[1]/20+.55
    x,z=p.x-math.sin(a)*d*lado,p.y+math.cos(a)*d*lado;pt=Point(x,z);k=(int(x//9),int(z//9))
    if not inside(x,z,-3) or en_edif(pt) or en_calle(pt,.1) or k in lib:continue
    lib[k]=1;fila+=[round(x*10),round(z*10),round((a+(math.pi if lado<0 else 0))*100)]
  if fila:pos.append(fila)
save('postes',pos)

# ---------- rótulos de comercios
OK={'restaurant','bar','casual_eatery','coffee_shop','cafe','fast_food_restaurant','bakery','fashion_and_apparel_store','shopping','hardware_home_and_garden_store','food_and_beverage_store','hotel','lodging','electronics_store','vehicle_parts_store','flowers_and_gifts_store','arts_crafts_and_hobby_store','gym','books_music_and_video_store','personal_care_and_beauty_store','sporting_goods_store','bank_or_credit_union','pharmacy_and_drug_store','warehouse_club_store','specialty_store','theatre_venue','shopping_mall','convenience_store','art_gallery','department_store','museum','second_hand_store','music_venue','dance_club','auto_dealer','supermarket','grocery_store','movie_theater','gas_station'}
rot=[];slots={};CL=STRtree([l for l,c in veh if c[0]<8]);
for x in sorted(load('place'),key=lambda x:-x['confidence']):
  n=name(x)
  if x['basic_category'] not in OK or x['confidence']<.55 or not n or len(n)>30 or x['operating_status'] in('permanently_closed','closed'):continue
  p=geo(x['geometry'])
  if not inside(p.x,p.y,-5):continue
  i=BT.query_nearest(p,max_distance=14)
  if not len(i):continue
  i=int(i[0]);cs=list(BP[i].exterior.coords);best=None
  if edi[i][0]>=7:continue
  for a,b in zip(cs,cs[1:]):
    L=math.dist(a,b)
    if L<3.5:continue
    m=Point((a[0]+b[0])/2,(a[1]+b[1])/2);nn=((b[1]-a[1])/L,-(b[0]-a[0])/L)
    f=Point(m.x+nn[0]*2.5,m.y+nn[1]*2.5)
    if en_edif(f):continue
    ca=CL.geometries[CL.nearest(m)];sc=ca.distance(m)*1.5+LineString([a,b]).distance(p)+(20 if ca.distance(f)>ca.distance(m) else 0)
    if best is None or sc<best[0]:best=(sc,a,b,L,nn)
  if not best or best[0]>45:continue
  _,a,b,L,nn=best;w=min(6.5,L-.5,max(2.6,len(n)*.34));t0=((p.x-a[0])*(b[0]-a[0])+(p.y-a[1])*(b[1]-a[1]))/L
  for off in(0,6,-6,12,-12,18,-18):
    t=min(max(t0+off,w/2+.2),L-w/2-.2);X,Zz=a[0]+(b[0]-a[0])*t/L,a[1]+(b[1]-a[1])*t/L
    if any(math.dist((X,Zz),s)<(w+sw)/2+.3 for s,sw in slots.get(i,[])):continue
    slots.setdefault(i,[]).append(((X,Zz),w))
    rot.append([round((X+nn[0]*.12)*10),round((Zz+nn[1]*.12)*10),round(math.atan2(nn[0],nn[1])*100),round(w*10),n,x['basic_category']]);break
save('rotulos',rot)
bar=[]
for x in load('division'):
  if x['subtype'] in('neighborhood','microhood','macrohood','locality','localadmin'):
    p=geo(x['geometry'])
    if inside(p.x,p.y,400) and name(x):bar.append([name(x),round(p.x),round(p.y)])
save('barrios',bar);print([b[0] for b in bar])
for k,p,n in Z:
  if k=='estadio':print(n,p.centroid,[round(v) for v in p.bounds])
