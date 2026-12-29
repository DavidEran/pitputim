from lib import *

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
