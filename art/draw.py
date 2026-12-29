"""Draws the card pictures: python3 art/draw.py writes one SVG per word to art/cards/."""
import math, os
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'cards')
def spl(P,closed=True,k=.5):
    """smooth path through points (centripetal-ish Catmull-Rom); a point (x,y,'c') is a corner"""
    n=len(P); d=f'M{P[0][0]:.1f} {P[0][1]:.1f}'
    g=lambda i:P[i%n] if closed else P[max(0,min(n-1,i))]
    for i in range(n if closed else n-1):
        a,b,c,e=g(i-1),g(i),g(i+1),g(i+2); L=math.dist(b[:2],c[:2])
        def tan(p,q,r):
            if len(q)>2: return 0,0
            l=math.dist(p[:2],r[:2]) or 1; return (r[0]-p[0])/l,(r[1]-p[1])/l
        t1,t2=tan(a,b,c),tan(b,c,e); h=L*k*.72
        d+=f'C{b[0]+t1[0]*h:.1f} {b[1]+t1[1]*h:.1f} {c[0]-t2[0]*h:.1f} {c[1]-t2[1]*h:.1f} {c[0]:.1f} {c[1]:.1f}'
    return d+('Z' if closed else '')
def limb(C):
    """tapered limb through circles (x,y,r)"""
    S=[]
    for i in range(len(C)-1):
        a,b,c,e=C[max(0,i-1)],C[i],C[i+1],C[min(len(C)-1,i+2)]
        for s in range(8):
            t=s/8; S.append([.5*(2*b[j]+(c[j]-a[j])*t+(2*a[j]-5*b[j]+4*c[j]-e[j])*t*t+(3*b[j]-a[j]-3*c[j]+e[j])*t**3) for j in range(3)])
    S.append(list(C[-1])); L=[];R=[]
    for i,(x,y,r) in enumerate(S):
        p,q=S[max(0,i-1)],S[min(len(S)-1,i+1)]; a=math.atan2(q[1]-p[1],q[0]-p[0]); L.append((x+r*math.sin(a),y-r*math.cos(a))); R.append((x-r*math.sin(a),y+r*math.cos(a)))
    def cap(i,A):
        x,y,r=S[i]; p,q=S[max(0,i-1)],S[min(len(S)-1,i+1)]; a=math.atan2(q[1]-p[1],q[0]-p[0]); return [(x+r*math.cos(a+math.radians(f)),y+r*math.sin(a+math.radians(f))) for f in A]
    pts=L+cap(-1,range(-75,76,15))+R[::-1]+cap(0,range(105,256,15))
    return 'M'+'L'.join(f'{x:.1f} {y:.1f}' for x,y in pts)+'Z'
gid=0
def grad(stops,x1=0,y1=0,x2=0,y2=1):
    global gid,defs; gid+=1
    defs+=f'<linearGradient id="g{gid}" x1="{x1}" y1="{y1}" x2="{x2}" y2="{y2}">'+''.join(f'<stop offset="{o}" stop-color="{c}"/>' for o,c in stops)+'</linearGradient>'; return f'url(#g{gid})'
def rad(stops,cx=.4,cy=.35,r=.75):
    global gid,defs; gid+=1
    defs+=f'<radialGradient id="g{gid}" cx="{cx}" cy="{cy}" r="{r}">'+''.join(f'<stop offset="{o}" stop-color="{c}"/>' for o,c in stops)+'</radialGradient>'; return f'url(#g{gid})'
def clip(d):
    global gid,defs; gid+=1; defs+=f'<clipPath id="g{gid}"><path d="{d}"/></clipPath>'; return f'url(#g{gid})'
def p(d,f,extra=''): return f'<path d="{d}" fill="{f}" {extra}/>'
def ln(d,c,w,o=1): return f'<path d="{d}" fill="none" stroke="{c}" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round" opacity="{o}"/>'
def shadow(x,y,rx,ry=14): return f'<ellipse cx="{x}" cy="{y}" rx="{rx}" ry="{ry}" fill="#3b2f25" opacity=".16" filter="url(#soft)"/>'
def svg(body,bg='#FCFAF5'):
    global defs
    s=f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 600"><defs><filter id="soft" x="-30%" y="-80%" width="160%" height="260%"><feGaussianBlur stdDeviation="7"/></filter><filter id="sm" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="9"/></filter>{defs}</defs><rect width="600" height="600" fill="{bg}"/>{body}</svg>'; defs=''; return s
defs=''
SK,SD,SO='#F0C3A0','#DDA07A','#B9775A'; HR,HD,HL='#5A3A25','#3F2717','#80573A'

def profile(mode):
    """natural child's profile facing right, 300 high, crown at y=0, chin at y=298"""
    face=[(150,30),(196,62),(217,100),(222,132),(215,158),(222,176),(241,199),(240,209),(224,214),(223,221),(233,230),(232,236),(224,239),(230,247),(227,256),(219,262),(222,277),(212,293),(188,299),(150,284),(132,262),(128,330),(140,360),(60,370),(48,300),(30,200),(60,60)]
    if mode=='drink': face[10:14]=[(231,227),(227,233),(222,236),(233,245)]
    f=spl(face); sk=grad([(0,SK),(.65,SK),(1,SD)],1,0,.2,1); c=clip(f)
    out=p(f,sk)+f'<g clip-path="{c}"><ellipse cx="180" cy="222" rx="30" ry="22" fill="#E58F78" opacity=".45" filter="url(#sm)"/><path d="{spl([(132,262),(150,284),(188,299),(215,296),(205,330),(140,380),(60,380),(100,300)])}" fill="{SO}" opacity=".45" filter="url(#sm)"/><ellipse cx="150" cy="60" rx="80" ry="34" fill="{SO}" opacity=".35" filter="url(#sm)"/></g>'
    if mode=='sleep':
        out+=ln(spl([(184,170),(195,177),(209,174)],False),HD,4.5)+ln('M188 174l-3 7M195 177l0 7M203 176l3 6',HD,2.6)
    else:
        ex=0
        out+=p(spl([(184,168,'c'),(196,158),(209,161),(210,171),(207,178),(195,177)]),'#fff')+f'<ellipse cx="204" cy="169" rx="6" ry="8.6" fill="#4A2C17"/><ellipse cx="205.5" cy="169" rx="3" ry="4.8" fill="#120904"/><circle cx="206" cy="165.5" r="1.8" fill="#fff"/>'
        out+=ln(spl([(182,168),(194,157),(210,160)],False),HD,4)+ln('M210 160l6 -3',HD,2.6)+ln(spl([(186,152),(198,148),(210,151)],False),SO,2,.6)
    out+=ln(spl([(182,140),(198,132),(215,137)],False),HR,5.5,.9)
    out+=ln(spl([(229,207),(223,203),(221,208)],False),SO,3,.8)
    out+={'drink':'','sleep':ln(spl([(226,238),(214,238),(207,235)],False),'#A65B4C',3),'smile':ln(spl([(226,238),(212,238),(202,230)],False),'#A65B4C',3.4)}[mode]
    if mode!='drink': out+=p(spl([(224,224),(231,230),(230,236),(222,238),(210,237),(218,231)]),'#CF8673','opacity=".8"')+p(spl([(222,239),(229,246),(226,252),(218,248),(212,239)]),'#D9937F','opacity=".8"')
    # ear
    out+=p(spl([(104,170),(120,160),(134,172),(131,196),(118,222),(106,214)]),grad([(0,SK),(1,SD)]))+ln(spl([(111,178),(121,170),(127,180),(120,197),(114,205)],False),SO,3.4,.75)
    # hair
    hair=[(208,86),(180,96),(156,104),(144,126),(141,158),(133,164),(122,154),(107,160),(99,182),(97,214),(88,248),(66,276),(38,262),(16,214),(2,150),(8,84),(44,28),(98,2),(152,4),(194,30),(214,66)]
    hg=grad([(0,HL),(.45,HR),(1,HD)],.6,0,.2,1); hc=clip(spl(hair)); out+=p(spl(hair),hg)
    st=''
    for i in range(15):
        t=i/14; x0,y0=92+t*30,20+t*4
        st+=ln(spl([(100+6*t,16),(20+150*t-20*(1-t),60+30*t*(1-t)),(6+190*t**1.1,150-66*t)],False),HD if i%2 else HL,3,.35)
    for i in range(8): t=i/7; st+=ln(spl([(20+12*t,110+8*t),(16+30*t,190),(44+44*t,268-24*t)],False),HD if i%2 else HL,3,.35)
    return out+f'<g clip-path="{hc}">{st}</g>'
def put(g,x,y,s,r=0,ox=128,oy=200): return f'<g transform="translate({x} {y}) rotate({r}) scale({s}) translate({-ox} {-oy})">{g}</g>'

# ---------- drink: profile, glass at the lips ----------
def drink():
    sh=grad([(0,'#5B8FC4'),(1,'#386A9E')],0,0,.3,1); shd='#2C5684'
    body=spl([(150,392),(196,372),(262,372),(306,398),(334,452),(344,520),(346,640,'c'),(40,640,'c'),(48,540),(78,440)])
    o=p(body,sh)+f'<g clip-path="{clip(body)}"><path d="{spl([(80,430),(60,640),(20,640),(20,430)])}" fill="{shd}" opacity=".5" filter="url(#sm)"/></g>'
    h=put(profile('drink'),206,232,1.06,-9)
    o=h+o+p(spl([(150,392),(196,366),(262,366),(292,384),(276,398),(216,392),(168,404)]),'#7FA9D3')
    # mouth in page coords
    a=math.radians(-9); mx,my=(228-128)*1.06,(238-200)*1.06; G=(206+mx*math.cos(a)-my*math.sin(a),232+mx*math.sin(a)+my*math.cos(a))
    th=math.radians(13); u=(math.cos(th),-math.sin(th)); v=(-math.sin(th),-math.cos(th)); at=lambda l,w:(G[0]+u[0]*l+v[0]*w,G[1]+u[1]*l+v[1]*w)
    q=lambda *z:'M'+'L'.join(f'{x:.1f} {y:.1f}' for x,y in z)+'Z'
    LEN=176; gl=q(at(0,-4),at(LEN,6),at(LEN,66),at(0,74)); inn=q(at(3,1),at(LEN-12,11),at(LEN-12,61),at(3,69)); lev=at(3,1)[1]+4
    o+=p(gl,'#DDEFF7','fill-opacity=".45"')
    o+=f'<g clip-path="{clip(inn)}"><rect x="200" y="{lev-42:.0f}" width="400" height="200" fill="{grad([(0,"#FFB02E"),(1,"#F08A10")])}"/><rect x="200" y="{lev-42:.0f}" width="400" height="7" fill="#FFD27A"/></g>'
    o+=ln(gl,'#9DBFCF',3.5)+ln('M%.1f %.1fL%.1f %.1f'%(*at(12,60),*at(LEN-26,53)),'#fff',7,.85)
    # hand and forearm
    H=at(96,30); W=at(92,-74)
    skn=grad([(0,SK),(1,SD)],0,0,1,.4)
    arm=limb([(300,610,46),(376,566,40),(W[0]-6,W[1]+66,29),(W[0],W[1]+6,25)])
    o+=p(limb([(W[0]-22,W[1]+2,17),(*at(58,-8),14),(*at(52,26),12.5),(*at(56,46),11)]),SK)+ln(limb([(W[0]-22,W[1]+2,17),(*at(58,-8),14),(*at(52,26),12.5),(*at(56,46),11)]),SO,2,.5)
    o+=p(arm,skn)
    o+=p(spl([at(64,-56),at(62,-18),at(72,12),at(110,26),at(136,8),at(134,-30),at(118,-66),at(92,-84)]),skn)
    for i,(l,w,r) in enumerate(((78,56,12.5),(99,62,13),(120,58,12.5),(139,48,11.5))):
        d=limb([(*at(l+2,4),r+1),(*at(l-1,32),r),(*at(l-3,w),r-1.5)]); o+=p(d,skn)+ln(d,SO,2.2,.55)+ln('M%.1f %.1fL%.1f %.1f'%(*at(l-10,w+1),*at(l+3,w+1)),'#F9DDC8',7,.9)
    o+=p(spl([at(74,-40),at(76,-6),at(104,10),at(134,-4),at(128,-36),at(100,-60)]),SK,'opacity=".9" filter="url(#sm)"')
    sl=limb([(190,462,64),(236,548,62),(316,600,56)]); o+=p(sl,grad([(0,'#6A9ACC'),(1,'#3C6EA3')]))+ln(spl([(134,470),(160,540),(214,606)],False),shd,4,.45)
    return svg(o)

# ---------- sleep: lying on the back, seen from the side ----------
def sleep():
    o='<rect width="600" height="600" fill="#DCE3F0"/><rect y="520" width="600" height="80" fill="#C9B79F"/>'
    o+=f'<rect x="352" y="54" width="170" height="170" rx="6" fill="#fff"/><rect x="364" y="66" width="146" height="146" fill="{grad([(0,"#1D2B57"),(1,"#3A4C85")])}"/><path d="M452 100a40 40 0 1 0 22 66a34 34 0 1 1 -22 -66z" fill="#FFE9A8"/><g fill="#FFE9A8"><circle cx="390" cy="96" r="3"/><circle cx="488" cy="92" r="3.4"/><circle cx="386" cy="186" r="2.6"/><circle cx="494" cy="196" r="2.6"/></g>'
    wd=grad([(0,'#B98352'),(1,'#93623A')]); o+=shadow(306,560,270,12)
    o+=f'<rect x="28" y="262" width="26" height="296" rx="9" fill="{wd}"/><rect x="556" y="368" width="24" height="190" rx="9" fill="{wd}"/><rect x="40" y="470" width="530" height="50" rx="6" fill="{wd}"/>'
    o+=f'<rect x="52" y="406" width="506" height="72" rx="20" fill="{grad([(0,"#FFFFFF"),(1,"#D9DEE8")])}"/>'
    pil=spl([(58,372),(76,340),(130,346),(190,366),(226,384),(234,408),(206,424),(120,424),(66,418),(52,396)]); o+=p(pil,grad([(0,'#FFFFFF'),(1,'#CFD8E8')]))
    o+=ln(spl([(72,404),(120,410),(180,408)],False),'#B4C0D6',3,.7)
    o+=put(profile('sleep'),158,330,.62,-82)
    # pyjama shoulder and arm over the blanket
    pj=grad([(0,'#F4C95D'),(1,'#DDA63A')])
    o+=p(spl([(214,350),(236,326),(290,322),(330,350),(330,420),(222,420),(206,392)]),pj)
    bl=spl([(268,338),(300,318),(350,314),(410,322),(462,326),(508,306),(532,312),(548,346),(566,430),(566,486,'c'),(262,486,'c'),(256,420),(258,366)]); bg_=grad([(0,'#5C9C8C'),(1,'#33705F')]); o+=p(bl,bg_)
    c=clip(bl); f=''
    for P in([(330,322),(322,400),(332,486)],[(408,330),(396,400),(404,486)],[(470,332),(486,400),(478,486)],[(520,320),(538,400),(536,486)]): f+=ln(spl(P,False),'#24564A',12,.28)
    for y in(0,34,68,102,136): f+=ln(spl([(250,372+y),(340,350+y),(440,356+y),(520,344+y),(580,372+y)],False),'#A9D3C5',5,.55)
    o+=f'<g clip-path="{c}"><g filter="url(#soft)">{f[:f.index("#A9D3C5")-len(f)] if 0 else ""}</g>{f}</g>'
    o+=p(spl([(262,346),(288,322),(318,316),(326,326),(310,368),(304,430),(308,484,'c'),(262,484,'c'),(256,430),(256,376)]),grad([(0,'#fff'),(1,'#DCE3EE')],0,0,1,0))
    ar=limb([(256,362,25),(306,376,22),(352,356,18)]); o+=p(ar,pj)+ln(ar,'#A87A1E',2,.45)
    o+=p(spl([(352,342),(376,332),(402,334),(412,344),(402,354),(378,364),(356,370)]),grad([(0,SK),(1,SD)]))+ln('M384 341l20 1M382 350l18 -1',SO,2.4,.6)
    return svg(o)

# ---------- sweep: whole figure in profile ----------
def sweep():
    o='<rect width="600" height="600" fill="#F4EFE4"/><rect y="500" width="600" height="100" fill="#D9BC95"/><path d="M0 500H600" stroke="#C2A27A" stroke-width="4"/>'
    o+=shadow(200,556,130,11)+shadow(470,560,96,10)
    jn=grad([(0,'#4C73A8'),(1,'#33557F')],0,0,1,.3); jd=grad([(0,'#3A5C8A'),(1,'#274468')])
    def shoe(x,y,f): return p(spl([(x-24,y-24),(x-2,y-30),(x+14,y-22),(x+38,y-10),(x+46,y+4),(x+40,y+10),(x-24,y+10),(x-28,y-4)]),f)+f'<rect x="{x-28}" y="{y+4}" width="76" height="9" rx="4.5" fill="#fff"/><path d="M{x+4} {y-22}l12 -4M{x+14} {y-16}l11 -5" stroke="#fff" stroke-width="3.4" stroke-linecap="round"/>'
    # far leg (back) and near leg (front)
    o+=p(limb([(186,352,36),(150,440,25),(118,528,17)]),jd)+f'<g transform="rotate(16 110 540)">{shoe(112,538,"#A93A32")}</g>'
    # broom
    a,b=(300,176),(430,470); o+=ln(f'M{a[0]} {a[1]}L{b[0]} {b[1]}','#9A6B3C',12)+ln(f'M{a[0]-2} {a[1]}L{b[0]-2} {b[1]}','#C99A62',5)
    an=-math.degrees(math.atan2(b[0]-a[0],b[1]-a[1]))
    br='<path d="M-40 14C-46 44 -58 72 -70 92L72 92C60 70 48 44 40 14Z" fill="%s"/>'%grad([(0,'#E3BC62'),(1,'#C4923A')])+''.join(f'<path d="M{x*.55} 16Q{x*.72} 56 {x} 92" stroke="#9C7026" stroke-width="2.6" fill="none"/>' for x in range(-62,66,12))+'<path d="M-46 34H46" stroke="#B4442F" stroke-width="5"/><rect x="-42" y="-8" width="84" height="26" rx="9" fill="#B4442F"/>'
    o+=f'<g transform="translate({b[0]} {b[1]}) rotate({an:.1f})">{br}</g>'
    # far arm
    H1,H2=(332,248),(366,325)
    o+=p(limb([(232,226,20),(290,282,15),(H2[0]-8,H2[1],10.5)]),SD)+p(limb([(226,214,25),(262,250,21)]),'#A83F37')
    o+=p(limb([(196,350,40),(222,440,28),(214,532,18)]),jn)+shoe(216,546,'#C4483E')
    # torso
    T=spl([(178,186),(214,178),(240,196),(250,240),(244,300),(240,362),(200,374),(156,364),(154,300),(156,236),(162,202)]); o+=p(limb([(198,150,17),(202,198,21)]),SD)
    o+=p(T,grad([(0,'#D9564B'),(1,'#B23E36')],.7,0,.2,1))+f'<g clip-path="{clip(T)}"><path d="M150 180L172 180L170 380L140 380Z" fill="#7F241F" opacity=".35" filter="url(#sm)"/></g>'+ln(spl([(158,350),(200,360),(240,348)],False),'#8E2E28',3,.5)
    o+=put(profile('smile'),212,116,.37,7)
    # near arm
    o+=p(limb([(206,268,17),(262,286,14),(H1[0]-8,H1[1]+4,10.5)]),grad([(0,SK),(1,SD)]))
    s=limb([(200,212,27),(200,262,24)]); o+=p(s,'#E0665A')+ln(s,'#8E2E28',2.4,.45)
    for x,y in(H1,H2):
        for k in range(4):
            t=(k-1.5)*10.5; cx,cy=x+t*.404,y+t*.915; d=limb([(cx-11,cy+3,6.4),(cx+2,cy-2,6.4),(cx+11,cy-1,5.6)]); o+=p(d,SK)+ln(d,SO,1.5,.6)
    # dirt
    import random; random.seed(4)
    o+=p(spl([(500,556),(514,536),(536,524),(556,530),(576,546),(586,558),(544,564)]),'#8B7762')
    for _ in range(70):
        x=min(580,max(498,random.gauss(536,20))); y=random.uniform(532,564); r=random.uniform(1.6,4.6); o+=f'<circle cx="{x:.0f}" cy="{y:.0f}" r="{r:.1f}" fill="{random.choice(["#5E4C3B","#75614D","#A08A72"])}"/>'
    for x,y,r,c in((520,536,-20,'#C9762E'),(552,526,35,'#B5552B'),(562,554,10,'#D49A3A'),(496,560,50,'#B5552B')): o+=f'<g transform="translate({x} {y}) rotate({r})"><path d="M-17 0Q0 -12 17 0Q0 12 -17 0Z" fill="{c}"/><path d="M-21 0H13" stroke="#7A3F1B" stroke-width="2"/></g>'
    return svg(o)

# ---------- dog: natural proportions, standing in profile, facing left ----------
def dog():
    A,B,C_='#D9A566','#B98045','#8E5C2E'; g=grad([(0,'#E0B074'),(.6,A),(1,'#C08A4E')]); far=grad([(0,'#A8723C'),(1,'#94622F')])
    o=shadow(320,548,230,12)
    paw=lambda x,y,f:p(spl([(x-34,y+4),(x-30,y-10),(x-12,y-18),(x+12,y-16),(x+18,y),(x+14,y+10),(x-28,y+11)]),f)+ln(f'M{x-24} {y+8}v-7M{x-13} {y+9}v-8',C_,2.4,.7)
    o+=p(limb([(278,360,34),(286,430,19),(284,520,14)]),far)+paw(280,534,'#A8723C')+p(limb([(430,320,48),(420,390,30),(446,450,16),(434,522,13)]),far)+paw(430,534,'#A8723C')
    tail=limb([(476,268,20),(520,262,19),(556,226,15),(572,180,6)]); o+=p(tail,g)
    body=spl([(236,176),(262,206),(300,232),(360,242),(420,240),(468,248),(496,280),(498,330),(470,372),(420,372),(360,390),(300,402),(244,396),(210,356),(192,306),(180,262),(186,210)])
    o+=p(body,g)+f'<g clip-path="{clip(body)}"><path d="{spl([(200,340),(260,410),(340,404),(420,380),(500,400),(300,460),(180,420)])}" fill="{C_}" opacity=".45" filter="url(#sm)"/><path d="{spl([(188,262),(214,262),(236,330),(240,396),(200,380),(170,300)])}" fill="#F0D9B4" opacity=".8" filter="url(#sm)"/><path d="{spl([(408,256),(392,310),(400,372)],False)}" fill="none" stroke="{C_}" stroke-width="10" opacity=".28" filter="url(#sm)"/></g>'
    o+=p(limb([(258,336,44),(250,400,27),(250,470,17),(246,524,15)]),g)+paw(242,538,'#E6BC84')
    o+=p(limb([(452,312,54),(438,376,37),(476,446,18),(466,526,15)]),g)+paw(462,538,'#E6BC84')
    o+=ln(spl([(404,300),(396,350),(414,392)],False),C_,4,.35)+ln(spl([(290,322),(294,360),(278,396)],False),C_,4,.35)
    for x,y in((300,262),(330,268),(362,268),(350,300),(320,300),(384,290),(440,276),(462,300),(336,340),(366,336)): o+=ln(f'M{x} {y}q12 4 20 12',C_,2.6,.32)
    # head
    H=spl([(70,214),(78,200),(104,194),(134,186),(150,160),(178,140),(214,140),(244,162),(252,200),(236,238),(204,262),(164,264),(128,266),(92,262),(76,250),(80,236)])
    o+=p(H,g)+f'<g clip-path="{clip(H)}"><path d="{spl([(60,226),(110,222),(150,236),(170,270),(60,280)])}" fill="#F3DFBF" opacity=".95" filter="url(#sm)"/><path d="{spl([(150,262),(210,262),(250,220),(270,280),(150,290)])}" fill="{C_}" opacity=".5" filter="url(#sm)"/></g>'
    o+=ln(spl([(82,240),(108,246),(140,242),(152,234)],False),'#5B3A20',4.4)
    o+=p(spl([(64,206),(72,195),(90,195),(96,206),(88,218),(72,220)]),'#2B211D')+ln('M74 200q6 -3 12 -1','#8C7F78',3)
    o+=p(spl([(146,190,'c'),(156,180),(170,181),(176,190,'c'),(166,196),(154,197)]),'#2A1810')+'<circle cx="160" cy="185.500" r="2.8" fill="#fff"/>'+ln(spl([(142,192),(156,178),(172,179),(180,190)],False),C_,3.4,.9)+ln(spl([(144,170),(158,163),(172,166)],False),C_,4,.5)
    E=spl([(196,148),(222,146),(246,170),(256,212),(248,252),(228,264),(208,238),(196,200),(188,168)]); o+=p(E,grad([(0,'#B77B40'),(1,'#8A5628')]))+ln(spl([(198,152),(192,172),(200,204),(212,242)],False),'#6E431D',4,.6)
    o+=p(spl([(186,252),(214,268),(250,250),(262,232),(272,244),(258,268),(216,288),(188,276)]),'#B5382F')+f'<circle cx="208" cy="294" r="10" fill="#E2B23C" stroke="#B48820" stroke-width="2.5"/>'
    return svg(o)

def apple():
    A=spl([(300,196),(346,168),(410,166),(466,202),(490,274),(480,360),(436,456),(376,520),(330,530),(300,520),(270,530),(224,520),(164,456),(120,360),(110,274),(134,202),(190,166),(254,168)])
    c=clip(A); o=shadow(304,534,150,14)+p(A,rad([(0,'#F0604C'),(.45,'#D22E2A'),(1,'#8F1420')],.36,.34,.72)); st=''
    for i in range(26):
        t=i/25*2-1; st+=ln(spl([(300+t*40,196),(300+t*188*(1-.04*t*t),330),(300+t*70,525)],False),'#F6B25E' if i%3 else '#7E0F19',3 if i%3 else 5,.17)
    o+=f'<g clip-path="{c}">{st}<ellipse cx="300" cy="196" rx="96" ry="34" fill="#E8C35A" opacity=".55" filter="url(#sm)"/><ellipse cx="194" cy="262" rx="26" ry="50" transform="rotate(24 194 262)" fill="#fff" opacity=".6" filter="url(#sm)"/><path d="{spl([(470,230),(500,340),(420,500),(320,540),(420,440),(452,330)])}" fill="#5E0A15" opacity=".4" filter="url(#sm)"/></g>'
    o+=p(spl([(232,184),(264,198),(300,206),(336,198),(368,184),(338,180),(300,190),(262,180)]),'#6D1016','opacity=".75"')
    o+=p(limb([(300,204,7),(303,160,7),(316,116,8),(330,92,11)]),grad([(0,'#8A6238'),(1,'#51351C')],0,0,1,0))
    L=spl([(312,150,'c'),(344,106),(400,84),(470,92,'c'),(444,136),(388,160)]); o+=p(L,grad([(0,'#7DB84B'),(1,'#3F7F2A')]))+ln(spl([(312,150),(380,124),(462,94)],False),'#CFE7A8',3.4)
    for x,y,x2,y2 in((346,137,362,112),(376,126,396,99),(408,114,430,94),(356,134,384,148),(390,121,418,136),(422,108,446,120)): o+=ln(f'M{x} {y}L{x2} {y2}','#CFE7A8',1.8,.7)
    return svg(o)

def shoe():
    U=[(82,430,'c'),(80,392),(98,362),(138,344),(196,330),(246,302),(286,262),(322,214),(352,204),(400,226),(450,214),(484,190),(506,196),(512,240),(514,330),(520,430,'c')]; u=spl(U); c=clip(u); o=shadow(302,500,232,13)
    o+=p(spl([(336,214),(350,164),(376,146),(412,152),(446,196),(452,222),(400,236)]),'#24507F')+p(spl([(380,214),(424,206),(476,196),(454,226),(404,236)]),'#1A2D45')
    o+=p(u,grad([(0,'#4C8AC9'),(1,'#2A5F9B')],.2,0,.5,1))
    o+=f'<g clip-path="{c}"><path d="{spl([(70,440),(70,350),(140,338),(196,366),(208,440)])}" fill="{grad([(0,"#FFFFFF"),(1,"#DADDE0")])}"/><path d="M464 170Q446 300 470 440H540V160Z" fill="#214A78"/><path d="M80 426H530" stroke="#12304F" stroke-width="30" opacity=".35" filter="url(#sm)"/><path d="M300 432C340 372 396 330 462 312L466 344C410 360 366 394 342 432Z" fill="#F3EFE6"/></g>'
    st='stroke-dasharray="7 6"'; o+=f'<g fill="none" stroke="#BBD5EE" stroke-width="2.4" {st}><path d="M212 428Q202 372 150 342"/><path d="M456 214Q440 310 462 428"/><path d="M356 222Q392 244 446 230"/></g>'
    o+=p(spl([(196,330),(246,302),(286,262),(322,214),(350,222),(330,268),(290,316),(236,352)]),'#214A78')
    for i,(x,y) in enumerate(((222,322),(252,300),(280,272),(304,242),(326,216))):
        X,Y=x+52+i*2,y+30-i; o+=f'<circle cx="{X}" cy="{Y}" r="6.500" fill="#C9D0D6" stroke="#8D979F" stroke-width="2"/>'+ln(spl([(x-8,y-4),(x+20,y+4),(X,Y)],False),'#C9CCCB',13)+ln(spl([(x-8,y-5),(x+20,y+3),(X,Y-1)],False),'#fff',9)
    o+=''.join(ln(q,cl,w) for cl,w in(('#C2C6C5',12),('#fff',8)) for q in(spl([(336,214),(300,186),(284,150),(306,134),(330,164),(338,212)],False),spl([(340,214),(368,176),(404,168),(410,192),(380,212),(342,216)],False),spl([(334,216),(300,222),(280,250)],False),spl([(342,218),(366,240),(368,270)],False)))+'<circle cx="338" cy="214" r="11" fill="#fff" stroke="#C2C6C5" stroke-width="2.500"/>'
    o+=f'<path d="M74 420H524C536 420 540 432 540 446C540 484 526 496 500 496H108C78 496 62 482 62 450C62 432 64 420 74 420Z" fill="{grad([(0,"#FFFFFF"),(1,"#D5D8DA")])}"/><path d="M63 468C66 488 80 496 108 496H500C524 496 536 488 539 468Z" fill="#6E4F38"/><path d="M66 440H538" stroke="#B5382F" stroke-width="5"/>'
    return svg(o)
for f in(dog,apple,shoe,sleep,drink,sweep): open(os.path.join(OUT,f.__name__+'.svg'),'w').write(f())
