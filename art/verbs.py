from lib import *
from people import *
from nouns import ball_art


def room(wall='#F4EFE4', floor='#D9BC95', y=500): return rc(0,0,600,600,0,wall)+rc(0,y,600,600-y,0,floor)+rc(0,y-2,600,4,0,'#000','opacity=".12"')
def outdoors(y=500): return rc(0,0,600,600,0,grad([(0,'#CFE7F2'),(1,'#F4F8F5')]))+p(f'M0 {y}Q300 {y-22} 600 {y}V600H0Z',grad([(0,'#9CC46F'),(1,'#7BAA54')]))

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

# ---------- whole figures ----------
def stand():
    return svg(look('fair',room()+shadow(300,566,110,11)+person((300,204),(296,336),(302,560),(284,556),(306,350),(330,344),GREEN,NAVY)))

def walk():
    return svg(look('deep',outdoors()+shadow(292,556,150,11)+person((296,200),(290,338),(372,512),(200,506),(232,330),(384,304),YELLOW,NAVY,nfr=-16,ffr=34)))

def run():
    wind=''.join(ln(f'M{x} {y}h{w}','#fff',7,.85) for x,y,w in((40,190,90),(20,262,110),(60,330,70)))
    return svg(look('dark-hair',outdoors()+wind+shadow(290,560,130,9)+person((330,196),(284,322),(382,432),(124,400),(280,304),(424,226),RED,NAVY,shoes='#3E6A9C',girl=True,swing=58,rot=2,lean=(10,4),nfr=-8,ffr=72,ngrip='fist',fgrip='fist',shorts=True)))

def jump():
    puffs=ln('M196 536q-14 -10 -30 -4M404 536q14 -10 30 -4M222 516q-6 -14 -20 -16M378 516q6 -14 20 -16','#fff',7,.9)
    return svg(look('tan',outdoors()+shadow(296,556,110,9)+puffs+person((300,190),(286,324),(282,440),(240,436),(178,214),(424,108),BLUE,GREY,nfr=30,ffr=36,ne=-1,fe=1)))

def sit():
    w=grad([(0,'#C98F55'),(1,'#A06C3B')]); c=rc(300,470,16,78,3,'#875A30')+rc(150,236,20,312,6,w)+rc(150,460,176,20,6,w)
    return svg(look('dark-hair',room()+shadow(260,556,170,12)+c+person((236,294),(226,430),(338,528),(322,526),(312,404),(330,400),PURPLE,TEAL,girl=True)))

def climb():
    t=p(spl([(444,600,'c'),(462,460),(456,300),(470,120),(462,0,'c'),(600,0,'c'),(600,600,'c')]),grad([(0,'#9A6E45'),(1,'#68452A')],0,0,1,0))+''.join(ln(q,'#4E3220',4,.5) for q in('M500 60Q490 200 498 330','M540 180Q548 320 536 470','M486 380Q492 470 484 570'))
    leaf=spl([(300,0,'c'),(318,40),(372,64),(430,50),(480,84),(540,72),(600,100,'c'),(600,-20,'c'),(300,-20,'c')]); random.seed(4)
    t+=p(leaf,'#4C8E3E')+inside(leaf,''.join(el(f'{random.uniform(300,600):.0f}',f'{random.uniform(0,90):.0f}',13,7,random.choice(['#8CC463','#5E9C45','#2F682C']),f'opacity=".7" transform="rotate({random.randint(0,90)} 450 40)"') for _ in range(50)))
    X=lambda y:336+(566-y)*.28; w='#C98F55'; far=ln(f'M{X(566)+40} 556L{X(90)+40} 80','#A06C3B',11); rungs=''.join(ln(f'M{X(y)} {y}L{X(y)+40} {y-10}','#B98352',12) for y in range(130,560,62)); near=ln(f'M{X(566)} 566L{X(90)} 90',w,13)
    return svg(look('tan',outdoors(530)+t+shadow(330,568,120,9)+person((286,238),(262,372),(346,414),(322,540),(X(214)-6,214),(X(160)+30,160),YELLOW,BLUE,girl=True,rot=-12,swing=12,nfr=-4,ffr=-4,ngrip='fist',fgrip='fist',nang=-20,fang=-20,behind=far+rungs,between=near)))

def throw():
    m=''.join(ln(q,'#fff',6,.95) for q in('M404 168Q428 146 452 134','M396 136Q418 116 440 106','M416 200Q440 176 462 164'))
    return svg(look('brown',outdoors()+shadow(226,556,140,11)+m+grp(ball_art(),'translate(448 34) scale(.23)')+person((226,206),(214,342),(296,512),(146,506),(350,150),(110,252),RED,GREY,shoes='#3E6A9C',nfr=-8,ffr=34,fe=-1,rot=-6)))

def read():
    pillow=p(spl([(96,520),(84,430),(110,350),(150,340),(176,400),(184,520)]),grad([(0,'#F0B35E'),(1,'#D08C34')]))
    b=lambda f,dx,dy:p(poly((300+dx,318+dy),(392+dx,344+dy),(376+dx,428+dy),(286+dx,400+dy)),f)
    book=p(poly((392,344),(446,300),(432,384),(376,428)),'#8E2620')+p(poly((390,340),(440,300),(428,378),(376,422)),'#FBF6E8')+b('#FBF6E8',4,-7)+b(grad([(0,'#D9564B'),(1,'#B23E36')]),0,0)+p(poly((316,342),(374,359),(364,404),(306,386)),'#F4C95D')+p(poly((330,358),(352,350),(360,374),(340,386)),'#fff')
    return svg(look('fair',room()+shadow(270,552,200,12)+pillow+person((206,354),(192,484),(366,522),(346,520),(322,400),(404,382),TEAL,NAVY,girl=True,rot=16,lean=(8,6),ngrip='fist',fgrip='fist',between=book)))

def build():
    blk=lambda x,y,c:rc(x,y,62,62,7,grad([(0,c[0]),(1,c[1])]))+rc(x+11,y+11,40,40,5,'none',f'stroke="{c[2]}" stroke-width="4" opacity=".55"'); X=392
    t=blk(X-34,490,BLUE)+blk(X+34,490,GREEN)+blk(X,428,RED)+blk(X+2,366,YELLOW)+blk(X-3,304,PURPLE)+blk(X+1,242,BLUE)+blk(506,490,RED)
    return svg(look('deep',room()+shadow(230,552,130,11)+shadow(430,554,130,10)+person((208,306),(192,436),(150,532),(292,526),(352,262),(360,300),GREEN,NAVY,nfr=150,ffr=0,rot=-2,between=t)))

# ---------- at the table, larger ----------
def table_front(top='#DDB27C'):
    return p(poly((96,268),(470,268),(500,346),(66,346)),grad([(0,'#E6BB85'),(1,'#D3A069')]))+rc(66,344,434,22,0,'#A87440')+rc(66,364,434,130,0,'#C08B55')
def scene(name,body,bg='#F4EFE4'): return svg(look(name,rc(0,0,600,600,0,bg)+grp(body,'translate(-38 14) scale(1.36)')))

def eat():
    bowl=p('M250 296Q256 338 300 340H336Q380 338 386 296Z',grad([(0,'#5E9ACB'),(1,'#2F6A9A')]))+el(318,296,68,15,'#3A78AA')+el(318,296,60,11,'#F3D9A0')+''.join(el(x,y,7,4.5,c) for x,y,c in((290,294,'#E58A3C'),(312,300,'#7DB45A'),(334,293,'#E58A3C'),(350,299,'#7DB45A'),(304,290,'#C4483E')))
    spoon=grp(ln('M214 134L292 158','#9AA3AB',6)+el(212,132,17,8.5,'#B9C0C7','transform="rotate(14 212 132)"')+el(212,129,14,6,'#F3D9A0','transform="rotate(14 212 129)"'),'translate(-4 11)')
    return scene('tan',person((150,214),(138,350),None,None,(258,163),(226,296),RED,NAVY,mode='open',girl=True,ngrip='fist',nang=-70,between=table_front()+bowl+spoon))

def draw():
    paper=poly((262,280),(420,280),(436,336),(250,336)); art=el(394,292,10,5,'#F4BE2E')+ln('M394 283v-3M408 292h5M383 288l-4 -2M405 287l4 -2','#F4BE2E',2.4)+ln('M320 328V306L344 294L370 306V328Z','#C4483E',3.6)+ln('M338 328V314H350V328','#3C6EA3',3)+ln('M262 330Q290 324 312 330M376 330Q400 325 428 331','#5E9C45',3.6)
    cr=''.join(grp(rc(-19,-3.5,32,7,2,c)+p('M13 -3.5L21 0L13 3.5Z',c),f'translate({x} {y}) rotate({a})') for x,y,a,c in((200,322,12,'#5E9C45'),(178,308,-20,'#C4483E'),(206,304,30,'#F4BE2E')))
    pencil=ln('M296 322L314 270','#3C6EA3',7)+p('M299 324L292 320L293 332Z','#2C5684')
    return scene('dark-hair',person((150,214),(138,350),None,None,(300,282),(246,304),YELLOW,NAVY,girl=True,rot=16,lean=(8,4),ngrip='fist',nang=20,between=table_front()+p(paper,'#fff','stroke="#D8D2C4" stroke-width="2"')+art+cr+pencil))

def cut():
    P='#6DB0A6'; paper=poly((300,176),(410,166),(424,296),(312,304)); dash=ln('M308 240L418 232','#fff',4)+ln('M366 236L416 232','#2A5F57',2.6)
    sc=grp(el(-34,-15,19,13,'none','stroke="#C4483E" stroke-width="9" transform="rotate(24 -34 -15)"')+el(-34,15,19,13,'none','stroke="#C4483E" stroke-width="9" transform="rotate(-24 -34 15)"')+p('M-16 -8L70 10L64 14L-18 2Z','#D3D8DC','stroke="#8A939C" stroke-width="1.6"')+p('M-16 8L68 -16L62 -20L-18 -2Z','#EEF1F3','stroke="#8A939C" stroke-width="1.6"')+el(4,0,4,4,'#6A7278'),'translate(292 242) rotate(-4)')
    bits=''.join(p(poly((x,y),(x+20,y-5),(x+16,y+9)),c) for x,y,c in((220,322,P),(250,330,'#F4C95D'),(388,322,P)))
    return scene('brown',person((150,214),(138,350),None,None,(236,250),(296,290),PURPLE,NAVY,girl=True,rot=10,lean=(4,2),ngrip='fist',nang=-6,behind='',between=table_front()+bits+p(paper,P)+ln('M300 241L362 236','#F4EFE4',5)+dash.split('/>')[1]+'/>'+sc))

# ---------- close up ----------
def close(name,body,bg='#FCFAF5',s=1.95,x=-34,y=-66): return svg(look(name,rc(0,0,600,600,0,bg)+grp(body,f'translate({x} {y}) scale({s})')))

def brush_teeth():
    M=(188,190); b=ln(f'M{M[0]-6} {M[1]}L{M[0]+128} {M[1]+18}','#3E93C4',9)+ln(f'M{M[0]+40} {M[1]+5}L{M[0]+128} {M[1]+17}','#fff',3,.6)+p(poly((M[0]-10,M[1]-16),(M[0]+26,M[1]-11),(M[0]+25,M[1]+1),(M[0]-11,M[1]-4)),'#fff','stroke="#B9D4E2" stroke-width="2"')+p(spl([(M[0]-12,M[1]-18),(M[0]+6,M[1]-24),(M[0]+26,M[1]-14),(M[0]+10,M[1]-10)]),'#A9E0DC')
    return close('tan',person((132,254),(124,390),None,None,(278,210),None,YELLOW,NAVY,mode='teeth',girl=True,size=.46,ngrip='fist',nang=-84,between=b),'#E3F0F2')

def laugh():
    ha=''.join(ln(q,'#F4BE2E',6) for q in('M238 74L262 58','M250 104L280 98','M246 134L274 142'))
    return close('fair',ha+person((134,258),(126,394),None,None,(136,402),None,RED,NAVY,mode='laugh',size=.5,rot=-14,lean=(-4,-4)))

def cry():
    drop=lambda x,y,r:p(f'M{x} {y-r*1.9}Q{x+r*1.25} {y-r*.2} {x+r} {y+r*.35}A{r} {r} 0 0 1 {x-r} {y+r*.35}Q{x-r*1.25} {y-r*.2} {x} {y-r*1.9}Z','#6FB7DE','stroke="#fff" stroke-width="1.5"')
    return close('dark-hair',person((134,258),(126,394),None,None,(140,400),None,BLUE,NAVY,mode='cry',girl=True,size=.5,rot=10,lean=(8,0))+drop(222,206,6)+drop(236,232,5)+drop(210,236,5))

def shower():
    tiles=''.join(ln(f'M{x} 0V600','#fff',4,.7) for x in range(0,601,75))+''.join(ln(f'M0 {y}H600','#fff',4,.7) for y in range(0,601,75)); head=ln('M600 60H470Q430 60 430 92','#9AA3AB',16)+p('M372 118Q376 88 430 88Q484 88 488 118Z',grad([(0,'#D3D8DC'),(1,'#8A939C')])); random.seed(6)
    water=''.join(ln(f'M{x} {y}l{(x-430)*.12-10:.0f} 34','#5AA7D0',5,.8) for y in range(136,420,58) for x in range(384-(y-136)//5,486,24)); bubbles=lambda pts:''.join(el(x,y,r,r,'#fff','stroke="#BBD9E5" stroke-width="2"')+el(x-r*.3,y-r*.3,r*.25,r*.25,'#D6EAF2') for x,y,r in pts)
    skin=(SK,SD,SO); body=grp(person((132,254),(124,390),None,None,(112,122),None,skin,NAVY,mode='sleep',size=.5,rot=-8,ne=-1,nang=-60,lean=(4,-2)),'translate(-10 -40) scale(1.7)')
    foam=bubbles([(150,96,26),(186,76,30),(226,70,28),(262,84,24),(128,130,20),(170,112,18),(208,100,20),(246,104,16)])
    tub=rc(-20,400,660,220,40,grad([(0,'#FFFFFF'),(1,'#D5DDE4')]))+rc(-30,392,690,30,15,'#fff','stroke="#C9D3DB" stroke-width="3"'); random.seed(9); suds=bubbles([(random.uniform(10,590),random.uniform(372,398),random.uniform(13,26)) for _ in range(40)])
    return svg(look('dark-hair',rc(0,0,600,600,0,'#BFDDE6')+tiles+head+body+foam+water+tub+suds))

def dress():
    G=GREEN; o=room()+shadow(300,566,110,11); chair=rc(446,300,16,250,4,'#A06C3B')+rc(446,420,130,16,4,'#C98F55')+rc(560,420,14,130,4,'#875A30')+p(spl([(470,392),(560,388),(580,420),(560,424),(466,424)]),'#4C73A8')
    S=(286,226); fab=spl([(238,70),(270,30),(322,16),(366,40),(386,86),(362,96),(330,98),(306,112),(300,150),(290,196),(262,214),(232,196),(224,140)])
    up=lambda a,b,c:p(limb([(*a,20),(*b,15),(*c,11)]),SK)+hand(c[0],c[1]-4,-90,'open')
    far=up((330,90),(352,40),(362,8+22))+p(limb([(318,110,34),(344,64,27),(356,48,24)]),G[1])
    body=person(S,(280,362),(286,584),(268,580),None,None,('#FFFFFF','#DDE3EA','#A9B4C2'),NAVY,shoes='#fff')
    near=up((262,110),(246,60),(236,34))+p(limb([(272,130,38),(252,84,29),(242,60,25)]),G[0])
    return svg(look('brown',o+chair+grp(far+body+p(fab,grad([(0,G[0]),(1,G[1])]))+ln(spl([(386,86),(350,98),(312,108),(302,150)],False),G[2],5,.6)+inside(fab,''.join(ln(q,G[2],4,.4) for q in('M250 80Q280 110 276 180','M300 40Q300 80 286 110','M340 40Q336 70 320 92')))+near,'translate(30 58) scale(.87)')))
