"""Recalcula el ancho de calzada con el espacio libre real entre fachadas y acomoda postes y árboles.
Uso: python 3_anchos.py <carpeta_datos>   (necesita numpy y shapely). Se puede repetir: parte solo de las huellas.
Entradas: calles, edificios, postes y árboles del juego (OSM / Overture). No usa ni guarda datos municipales; las secciones
de la Municipalidad de San José sirvieron solo para comprobar el resultado.
Regla: libre = distancia a fachada izquierda + derecha (percentil 25 a lo largo del tramo);
ancho = libre - 2 aceras de 1,6 m, entre 5 m y el tope de su clase."""
import json,math,sys,collections
import numpy as np
from shapely.geometry import Polygon,LineString,Point
from shapely.strtree import STRtree
D=sys.argv[1];ACERA=1.6;TOPE={0:17,1:12,2:9,3:9,4:9,5:6,6:6};MINIMO=5
# Avenida Central, tramo con tránsito al oeste del Museo del Jade: medido y modelado a mano en js/avenida.js
A_MANO=lambda n,x:n.startswith('Avenida Central') and 500<x<720
def lee(f):return json.load(open(f'{D}/{f}.json',encoding='utf8'))
def guarda(f,filas):
  with open(f'{D}/{f}.json','w',encoding='utf8',newline='\n') as o:o.write('[\n'+',\n'.join(json.dumps(r,ensure_ascii=False,separators=(',',':')) for r in filas)+'\n]\n')
cab,*C=lee('calles');N=cab['nombres'];E=lee('edificios')
par=lambda q:[(q[k]/10,q[k+1]/10) for k in range(0,len(q),2)]
P=[p if p.is_valid else p.buffer(0) for p in (Polygon(par(e[4])) for e in E)];T=STRtree(P)
def libre(l):
  o=[[],[]]
  for t in np.linspace(.1,.9,max(5,int(l.length/5))):
    a=l.interpolate(t,True);b=l.interpolate(max(0,t-.02),True);c=l.interpolate(min(1,t+.02),True);L=math.hypot(c.x-b.x,c.y-b.y) or 1;nx,nz=-(c.y-b.y)/L,(c.x-b.x)/L
    for s,g in((0,1),(1,-1)):
      r=LineString([(a.x,a.y),(a.x+nx*g*25,a.y+nz*g*25)]);o[s].append(min((P[k].intersection(r).distance(a) for k in T.query(r,'intersects')),default=25))
  return [float(np.percentile(x,25)) for x in o]
LIN=[LineString(par(c[6])) for c in C];antes=[c[1]/10 for c in C];cruda={}
for i,c in enumerate(C):
  if c[0] in TOPE and not A_MANO(N[c[3]],c[6][0]/10):
    a,b=libre(LIN[i]);cruda[i]=max(MINIMO,min(TOPE[c[0]],a+b-2*ACERA))
# Suaviza saltos entre cuadras seguidas de la misma calle, sin pasar del espacio libre de cada una.
nodo=collections.defaultdict(list)
for i in cruda:
  for n in C[i][4:6]:nodo[n].append(i)
for i,w in cruda.items():
  v=[cruda[j] for n in C[i][4:6] for j in nodo[n] if j!=i and C[j][3]==C[i][3] and C[j][0]==C[i][0]]
  C[i][1]=round(10*min(w+.4,(w*2+sum(v))/(2+len(v))))
guarda('calles',[cab]+C)
via=[i for i,c in enumerate(C) if c[0]<8];VT=STRtree([LIN[i] for i in via])
def acomoda(x,z,margen,pared):
  """Saca un objeto de la calzada hacia la acera. None si no cabe."""
  for _ in range(4):
    p=Point(x,z);peor=None
    for k in VT.query(p.buffer(14)):
      i=via[k];f=margen-(LIN[i].distance(p)-C[i][1]/20)
      if f>.02 and(peor is None or f>peor[0]):peor=(f,i)
    if not peor:break
    q=LIN[peor[1]].interpolate(LIN[peor[1]].project(p));d=math.hypot(x-q.x,z-q.y)
    if d<.2:return None
    x+=(x-q.x)/d*(peor[0]+.03);z+=(z-q.y)/d*(peor[0]+.03)
  else:return None
  return None if len(T.query(Point(x,z),'dwithin',pared)) else (round(x*10),round(z*10))
mov=[0,0,0,0];postes=[]
for f in lee('postes'):
  o=[]
  for k in range(0,len(f),3):
    r=acomoda(f[k]/10,f[k+1]/10,.35,.05)
    if r is None:mov[1]+=1;continue
    mov[0]+=r!=(f[k],f[k+1]);o+=[*r,f[k+2]]
  if o:postes.append(o)
arb=[]
for a in lee('arboles'):
  r=acomoda(a[0]/10,a[1]/10,.5,.3)
  if r is None and any(LIN[via[k]].distance(Point(a[0]/10,a[1]/10))<C[via[k]][1]/20+.5 for k in VT.query(Point(a[0]/10,a[1]/10).buffer(14))):mov[3]+=1;continue
  r=r or (a[0],a[1]);mov[2]+=r!=(a[0],a[1]);arb.append([*r,*a[2:]])
guarda('postes',postes);guarda('arboles',arb)
for k in TOPE:
  v=[(antes[i],C[i][1]/10) for i in cruda if C[i][0]==k]
  if v:print('clase',k,'tramos',len(v),'mediana antes',np.median([a for a,_ in v]),'ahora',np.median([b for _,b in v]))
print('postes movidos',mov[0],'quitados',mov[1],'| árboles movidos',mov[2],'quitados',mov[3])
