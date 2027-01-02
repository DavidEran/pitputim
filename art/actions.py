from kid import *
from nouns import ball_art
from noto import icon

def grass(y=500): return rc(0,0,600,600,0,grad([(0,'#CFE7F2'),(1,'#F4F8F5')]))+p(f'M0 {y}Q300 {y-20} 600 {y}V600H0Z',grad([(0,'#9CC46F'),(1,'#7BAA54')]))

def run():
    b=Body((282,336),16,34); C=RED; H=b.at(b.n+58,8)
    o=grass(496)+shadow(300,548,120,9)+''.join(el(x,y,r,r*.8,'#fff','opacity=".8"') for x,y,r in((96,506,17),(72,512,12),(122,514,12)))
    o+=arm(b.at(104,20),58,-52,C,'fist',back=True)[0]+leg(b.at(-6,10),14,96,NAVY,'#3E6A9C',-6,shorts=True,back=True)
    o+=b.neck()+leg(b.at(-6,-8),122,184,NAVY,'#3E6A9C',98,shorts=True)+b.hips(NAVY)+b.shirt(C)
    o+=head(*H,.92,6,.75,'pony','open',swing=18)+arm(b.at(102,-20),152,52,C,'fist')[0]
    return svg(look('dark-hair',o))

def jump():
    """High above the trampoline: the legs hang, and the toes point down."""
    b=Body((300,266),0,39); C=BLUE; Y=grass(470)
    t=''.join(ln(f'M{x} 506V562','#6A7278',9) for x in(150,248,352,450))+el(300,500,186,38,'#3E6A9C')+el(300,496,160,29,'#2B2B2D')+el(300,496,60,9,'#000','opacity=".5"')
    up=ln('M216 456V414M384 456V414M300 462V434','#fff',7,.95); o=''
    for m in(-1,1):
        hip,knee,foot=b.at(-4,m*18),(300+m*43,336),(300+m*36,408); c=GREY[0 if m<0 else 1]
        o+=reach(b.at(104,m*34),(300+m*92,82),C,m,'open',hang=-90+m*28,flip=m)+grp(front_shoe(0,0,'#C4483E'),f'translate({foot[0]+m*2} {foot[1]+20}) rotate({-m*12}) scale(1.06 1.2)')+p(tube([(hip[0],hip[1]-4,24),(*hip,24),(hip[0]+(knee[0]-hip[0])*.6,hip[1]+(knee[1]-hip[1])*.55,20.5),(*knee,18),(knee[0]+(foot[0]-knee[0])*.45,knee[1]+(foot[1]-knee[1])*.5,15.5),(*foot,12.6)]),c)
    return svg(look('tan',Y+t+up+o+b.neck()+b.hips(GREY)+b.shirt(C)+head(*b.at(b.n+58),.94,0,0,'short','laugh')))




WALL='#F4EFE4'
def room(y=500): return rc(0,0,600,600,0,WALL)+rc(0,y,600,600-y,0,'#D9BC95')+rc(0,y-2,600,4,0,'#000','opacity=".12"')
def closeup(body,bg,s=2.1,y=95): return rc(0,0,600,600,0,bg)+grp(body,f'translate({300-112*s:g} {y}) scale({s})')

def brush_teeth():
    C=PURPLE; b=Body((112,232),0,41); H=b.at(b.n+60); m=(H[0],H[1]+36)
    brush=ln(f'M{m[0]-16} {m[1]+2}L{m[0]+100} {m[1]+9}','#3E93C4',7)+p(poly((m[0]-18,m[1]-9),(m[0]+12,m[1]-7),(m[0]+12,m[1]),(m[0]-18,m[1]-2)),'#EAF4F8','stroke="#A9C6D6" stroke-width="1.2"')
    foam=''.join(el(m[0]+x,m[1]+y,r,r,'#fff','stroke="#CFE0E8" stroke-width=".9"') for x,y,r in((-21,3,5),(-13,9,4.5),(-22,-4,3.6),(13,10,4.6),(4,12,3.8),(20,5,3.6),(-5,12,3.4)))
    a=(m[0]+70,m[1]+8); fist=el(a[0]+2,a[1]+3,13,12.5,SK)+''.join(p(limb([(a[0]-8+i*6.8,a[1]+9,3.7),(a[0]-8.5+i*6.8,a[1]-1,3.9),(a[0]-7+i*6.8,a[1]-8,3.4)]),SK)+ln(f'M{a[0]-4.6+i*6.8} {a[1]-8}v14',SO,1.1,.55) for i in range(4))
    R=reach(b.at(104,34),(a[0]+3,a[1]+16),C,1,'fist',50,54,hang=-90)
    return svg(look('tan',closeup(b.neck()+b.shirt(C)+head(*H,1,0,0,'pigtails','teeth')+arm(b.at(104,-34),100,96,C)[0]+R+brush+foam+fist,'#DDEEF1')))


def cry():
    C=BLUE; b=Body((112,232),0,41); H=b.at(b.n+58,2)
    drop=lambda x,y,r:p(f'M{x} {y-r*1.9}Q{x+r*1.25} {y-r*.2} {x+r} {y+r*.35}A{r} {r} 0 0 1 {x-r} {y+r*.35}Q{x-r*1.25} {y-r*.2} {x} {y-r*1.9}Z','#6FB7DE')
    return svg(look('dark-hair',closeup(b.neck()+b.shirt(C)+arm(b.at(104,-34),100,92,C)[0]+arm(b.at(104,34),80,88,C)[0]+head(*H,1,4,0,'long','cry','cry')+drop(74,122,5)+drop(150,120,5)+drop(66,142,4)+drop(158,142,4),'#E3EAF1')))




# ---------- on the floor ----------
def crossed(b, c, shoe_c):
    """Sits on the floor with crossed legs, seen from the front."""
    x, y = b.P; o = p(spl([(x - 58, y - 2), (x + 58, y - 2), (x + 66, y + 38), (x, y + 64), (x - 66, y + 38)]), c[2])
    for m in (1, -1): o += p(bone((x + m * 14, y - 2), 26, (x + m * 92, y + 30), 21), c[0 if m < 0 else 1])
    shoe = lambda m: grp(p(spl([(-20, -13), (-2, -15), (14, -9), (30, 0), (36, 9), (30, 14), (-20, 14), (-23, 2)]), shoe_c) + rc(-22, 9, 58, 8, 4, '#fff') + ln('M5 -9l8 -4M13 -4l8 -4', '#fff', 2.6), f'translate({x + m * 44} {y + 60}) rotate({m * 8}) scale({m} 1)')
    o += shoe(-1) + p(bone((x + 92, y + 32), 20, (x + 30, y + 56), 16.5) + tube([(x + 40, y + 52, 17), (x - 20, y + 60, 14)]), c[1])
    return o + shoe(1) + p(bone((x - 92, y + 32), 20, (x - 30, y + 58), 16.5) + tube([(x - 40, y + 54, 17), (x + 22, y + 62, 14)]), c[0]) + ln(f'M{x + 22} {y + 48}V{y + 76}', c[2], 2.6, .5)

def read():
    C=GREEN; b=Body((300,424),0,40); cover=grad([(0,'#D9564B'),(1,'#B23E36')])
    book=p(poly((300,330),(206,312),(200,402),(300,424),(400,402),(394,312)),'#8E2620')+p('M300 322Q252 300 212 308L206 390Q256 392 300 414Q344 392 394 390L388 308Q348 300 300 322Z','#FBF6E8')+p(poly((300,336),(202,320),(198,406),(300,428)),cover)+p(poly((300,336),(398,320),(402,406),(300,428)),grad([(0,'#C94B41'),(1,'#A0342C')]))+ln('M300 336V428','#7E1D17',5)+p(poly((322,350),(382,340),(384,390),(322,402)),'#F4C95D')+el(352,370,15,14,'#fff')
    return svg(look('fair',room(470)+shadow(300,508,190,14)+grp(crossed(b,NAVY,'#C4483E')+b.neck()+b.shirt(C)+head(*b.at(b.n+54),.95,0,0,'long','smile','down')+bare_arm(b.at(102,-34),(196,386),C,1,62,58)+bare_arm(b.at(102,34),(404,386),C,-1,62,58)+grip(206,376,-4,-1,.95)[0]+grip(394,376,4,1,.95)[0]+book+grip(206,376,-4,-1,.95)[1]+grip(394,376,4,1,.95)[1],'translate(-75 -78) scale(1.25)')))

def build():
    C=RED; b=Body((210,418),3,40); blk=lambda x,y,c:rc(x,y,60,60,7,grad([(0,c[0]),(1,c[1])]))+rc(x+11,y+11,38,38,5,'none',f'stroke="{c[2]}" stroke-width="4" opacity=".55"'); X=392; Y=452
    t=blk(X,Y,BLUE)+blk(X+2,Y-60,YELLOW)+blk(X-2,Y-120,GREEN)+blk(X+66,Y,PURPLE); top=blk(X-4,Y-186,RED)
    return svg(look('deep',room(440)+shadow(230,498,170,13)+shadow(440,510,110,11)+crossed(b,NAVY,'#3E6A9C')+t+b.neck()+b.shirt(C)+head(*b.at(b.n+58),.95,2,.45,'short','smile')+arm(b.at(104,-34),118,60,C)[0]+top+reach(b.at(104,34),(X-14,Y-158),C,1,l1=78,l2=76,hang=-8)))

# ---------- whole figures ----------
def stand():
    b=Body((300,318),0,40); C=GREEN; o=room()+shadow(300,540,90,10)
    for m in(-1,1): o+=p(tube([(300+m*19,312,24),(300+m*20,400,18),(300+m*20,500,14)]),NAVY[0 if m<0 else 1])+front_shoe(300+m*21,520,'#C4483E')
    return svg(look('fair',o+b.hips(NAVY)+arm(b.at(104,-34),100,94,C,flip=-1)[0]+arm(b.at(104,34),80,86,C)[0]+b.neck()+b.shirt(C)+head(*b.at(b.n+58),.95)))

def walk():
    b=Body((296,322),3,35); C=YELLOW; o=grass(490)+p('M0 520Q300 500 600 520V566Q300 548 0 566Z','#E4D3B0')+shadow(300,536,120,9)
    o+=arm(b.at(104,22),64,36,C,back=True)[0]+leg(b.at(-6,10),64,82,NAVY,'#C4483E',-10,back=True)+b.neck()+leg(b.at(-6,-8),108,128,NAVY,'#C4483E',42)+b.hips(NAVY)+b.shirt(C)
    return svg(look('deep',o+head(*b.at(b.n+58,4),.95,0,.7,'short','smile')+arm(b.at(103,-20),114,98,C,'rest')[0]))



def sweep():
    from props import dirt, broom
    b=Body((228,322),6,36); C=RED; o=room()+shadow(230,540,120,10)+shadow(440,552,100,9); A,B=(306,150),(410,470); at=lambda t:(A[0]+(B[0]-A[0])*t,A[1]+(B[1]-A[1])*t)
    o+=leg(b.at(-6,12),70,86,NAVY,'#C4483E',0,back=True)+bare_arm(b.at(104,20),(at(.42)[0]-10,at(.42)[1]+4),C,1,60,58,far=True)+b.neck()+leg(b.at(-6,-8),106,116,NAVY,'#C4483E',26)+b.hips(NAVY)+b.shirt(C)+head(*b.at(b.n+58,4),.95,4,.6,'short','smile')
    n,q=at(.2),at(.42); near,far=grip(*n,-18,-1,1),[x.replace(SK,SD) for x in grip(*q,-18,-1,.95)]
    return svg(look('brown',o+far[0]+bare_arm(b.at(103,-16),(n[0]-11,n[1]+6),C,1,62,58)+near[0]+broom(A,B)+far[1]+near[1]+dirt()))

def dress():
    b=Body((280,330),0,40); G=GREEN; W=('#FFFFFF','#E6EBF0','#B4BECA'); o=room()+shadow(280,548,90,10); H=b.at(b.n+50); y=H[1]
    for m in(-1,1): o+=p(tube([(280+m*19,324,24),(280+m*20,410,18),(280+m*20,506,14)]),NAVY[0 if m<0 else 1])+p(spl([(280+m*21-15,512),(280+m*21+15,512),(280+m*21+19,534),(280+m*21+10,544),(280+m*21-10,544),(280+m*21-19,534)]),'#fff','stroke="#CBD4DA" stroke-width="2"')
    o+=b.hips(NAVY)+b.neck()+b.shirt(W)+''.join(p(limb([(280+m*70,y-26,11),(280+m*88,y-74,10),(280+m*94,y-92,8.5)]),SK)+hand(280+m*95,y-98,-90+m*8,flip=m) for m in(-1,1))+head(*H,.95,0,0,'short','smile')
    sh=spl([(280,y+16),(306,y+12),(326,y+4),(338,y-20),(350,y-62,'c'),(394,y-54,'c'),(384,y+4),(356,y+56),(336,y+90),(330,y+118),(300,y+126),(280,y+120),(258,y+127),(230,y+118),(224,y+90),(204,y+56),(176,y+4),(166,y-54,'c'),(210,y-62,'c'),(222,y-20),(234,y+4),(254,y+12)])
    o+=p(sh,grad([(0,G[0]),(1,G[1])]))+inside(sh,''.join(ln(q,G[2],4,.4) for q in(f'M244 {y+30}Q256 {y+70} 246 {y+122}',f'M316 {y+30}Q304 {y+70} 314 {y+122}',f'M212 {y+20}Q230 {y+50} 236 {y+84}',f'M348 {y+20}Q330 {y+50} 324 {y+84}',f'M280 {y+36}V{y+90}')))+ln(spl([(234,y+4),(254,y+12),(280,y+16),(306,y+12),(326,y+4)],False),G[2],7)+ln(f'M210 {y-62}L166 {y-54}M350 {y-62}L394 {y-54}',G[2],5)
    return svg(look('brown',o+side_shoe((450,524),0,'#C4483E')+side_shoe((500,540),0,'#C4483E')))


def sleep():
    o=rc(0,0,600,600,0,'#CBD5EA')+rc(408,40,150,150,6,'#fff')+rc(418,50,130,130,0,grad([(0,'#1D2B57'),(1,'#3A4C85')]))+'<path d="M496 82a36 36 0 1 0 20 58a30 30 0 1 1 -20 -58z" fill="#FFE9A8"/>'+''.join(el(x,y,3,3,'#FFE9A8') for x,y in((440,74),(530,78),(438,158),(530,164)))
    w=grad([(0,'#B98352'),(1,'#93623A')]); o+=rc(60,120,330,300,26,w)+rc(40,110,30,480,12,w)+rc(380,110,30,480,12,w)
    o+=rc(70,250,310,350,20,'#EDF1F7')+p(spl([(92,236),(150,216),(226,212),(300,216),(358,236),(366,300),(352,364),(226,376),(98,364),(84,300)]),grad([(0,'#FFFFFF'),(1,'#D3DCEB')]))
    C=YELLOW; b=Body((225,512),0,50); o+=b.neck()+b.shirt(C)+head(*b.at(b.n+56,2),1.12,5,0,'short','smile','down')
    bl=spl([(54,452,'c'),(140,440),(225,446),(310,440),(396,452,'c'),(402,610,'c'),(48,610,'c')]); o+=p(bl,grad([(0,'#5C9C8C'),(1,'#33705F')]))+inside(bl,''.join(ln(spl([(40,y),(140,y-10),(225,y-2),(310,y-10),(410,y)],False),'#A9D3C5',7,.55) for y in(516,556,596)))+p(spl([(54,440,'c'),(140,426),(225,432),(310,426),(396,440,'c'),(398,478,'c'),(310,468),(225,474),(140,468),(52,478,'c')]),grad([(0,'#fff'),(1,'#DCE3EE')]))
    return svg(look('dark-hair',o))

# ---------- with an arrow or lines that show the movement ----------
def arrow(P,c='#F08A3C',w=11):
    """A curved arrow through the points of P."""
    (a,b),(x,y)=P[-2:]; t=math.atan2(y-b,x-a); tip=lambda q,r:(x+r*math.cos(t+q),y+r*math.sin(t+q))
    return ln(spl(P,False),c,w)+p(poly(tip(0,24),tip(2.1,19),tip(-2.1,19)),c,f'stroke="{c}" stroke-width="5" stroke-linejoin="round"')
def around(c,r,angles): return [(c[0]-r*math.cos(math.radians(a)),c[1]-r*math.sin(math.radians(a))) for a in angles]
def lines(*Q,c='#8FA9B8',w=6): return ''.join(ln(q,c,w,.85) for q in Q)

def chest(lid,mood,lean,sweep):
    """A toy box whose lid is open by `lid` degrees. The arrow turns with the lid."""
    C=GREEN; b=Body((214,352),lean,36); h=(486,398); wood=grad([(0,'#D9A566'),(1,'#B07A3F')]); e=around(h,206,[lid])[0]
    toys=grp(ball_art(),'translate(362 330) scale(.2)')+''.join(el(x,352,13,13,'#A06C3B') for x in(324,364))+el(344,376,34,32,'#B9824E')+el(344,386,15,11,'#E9CFA6')+el(344,381,5,4,'#2B211D')+''.join(el(x,369,3.4,3.8,'#2B211D') for x in(332,356)) if lid>40 else ''
    top=grp(p(spl([(-214,0,'c'),(-208,-24),(-104,-34),(-8,-26),(4,0,'c')]),grad([(0,'#C98F55'),(1,'#9A6432')]))+ln('M-210 -3H2','#7E5128',5),f'translate({h[0]} {h[1]}) rotate({lid})')
    front=rc(278,398,212,132,8,wood)+''.join(ln(f'M282 {y}H486','#8A5F33',3,.5) for y in(442,486))+''.join(rc(x,398,20,132,5,'#C4483E') for x in(278,470))+el(384,462,27,27,'#F4C95D')+p(poly(*[(384+(19 if i%2==0 else 8)*math.sin(i*.628),462-(19 if i%2==0 else 8)*math.cos(i*.628)) for i in range(10)]),'#fff')
    far,near=((-6,-4),(14,8)) if lid>40 else ((86,-16),(74,-10)); u=[around(h,214-d,[lid+3])[0] for d,_ in(far,near)]
    o=room()+shadow(218,540,90,10)+shadow(384,536,130,10)+arrow(around(h,150,sweep))
    o+=leg(b.at(-6,10),82,92,NAVY,'#C4483E',0,back=True)+b.neck()+leg(b.at(-6,-8),102,96,NAVY,'#C4483E',0)+b.hips(NAVY)
    o+=reach(b.at(104,22),(u[0][0],u[0][1]+far[1]),C,1 if lid>40 else -1,back=True,hang=-10 if lid>40 else 34,l1=66,l2=64)+b.shirt(C)+head(*b.at(b.n+58,5),.95,6,.65,'short',*mood)
    return svg(look('tan',o+top+toys+front+reach(b.at(102,-14),(u[1][0],u[1][1]+near[1]),C,1 if lid>40 else -1,l1=74,l2=70,hang=-14 if lid>40 else 38)))
def opening(): return chest(60,('open',),8,range(74,126,6))
def closing(): return chest(17,('smile',),14,range(104,46,-6))


def pull():
    C=RED; b=Body((436,366),18,36); H=b.at(b.n+56,8); X,Y=74,404
    o=room()+shadow(170,540,130,10)+shadow(440,540,110,9)+lines('M20 330H62','M8 372H52')
    bear=''.join(el(x,Y-108,15,15,'#A06C3B')+el(x,Y-108,8,8,'#E9CFA6') for x in(X+62,X+114))+el(X+88,Y-22,46,48,'#B9824E')+el(X+88,Y-80,40,37,'#C08A54')+el(X+88,Y-66,18,14,'#E9CFA6')+el(X+88,Y-72,6,4.6,'#2B211D')+''.join(el(x,Y-88,4,4.6,'#2B211D') for x in(X+74,X+102))
    cart=rc(X,Y-10,196,76,10,grad([(0,'#4C8AC9'),(1,'#2A5F9B')]))+rc(X-6,Y-16,208,16,8,'#6FA9DE')+''.join(el(x,Y+94,31,31,'#3A4048')+el(x,Y+94,15,15,'#E6EBF0')+el(x,Y+94,5,5,'#79838D') for x in(X+40,X+156))
    r=(336,352)
    o+=bear+cart+leg(b.at(-6,12),62,84,NAVY,'#3E6A9C',-6,back=True)+b.neck()+leg(b.at(-6,-8),112,130,NAVY,'#3E6A9C',40)+b.hips(NAVY)+reach(b.at(104,18),(r[0]+18,r[1]-8),C,-1,'fist',back=True,l1=64,l2=62)+b.shirt(C)
    rope=ln(f'M{X+200} {Y+30}Q{X+236} {Y+10} {r[0]} {r[1]}L{r[0]+20} {r[1]-12}','#8A5F33',9)+ln(f'M{X+200} {Y+29}Q{X+236} {Y+9} {r[0]} {r[1]-1}L{r[0]+20} {r[1]-13}','#D9B27C',4)
    return svg(look('brown',o+head(*H,.95,8,.65,'short','smile')+rope+reach(b.at(103,-16),(r[0]+4,r[1]+2),C,-1,'fist',l1=66,l2=64)))

def pour():
    C=YELLOW; b=Body((212,346),4,36); H=b.at(b.n+58,5); random.seed(3)
    o=grass(500)+shadow(210,540,90,9)+p(spl([(330,556),(382,534),(470,530),(552,542),(574,560),(500,576),(390,576)]),grad([(0,'#A9D3E6'),(1,'#5FA3C6')]))+ln('M400 552q36 -8 70 -3','#fff',4,.8)
    o+=leg(b.at(-6,10),80,90,BLUE,'#C4483E',0,back=True)+b.neck()+leg(b.at(-6,-8),100,94,BLUE,'#C4483E',0)+b.hips(BLUE)
    k=(372,236); bucket=grp(p('M-52 -46L52 -46L38 56Q0 66 -38 56Z',grad([(0,'#E0665A'),(1,'#B23E36')],0,0,1,0))+el(0,-46,52,13,'#8E2E28')+el(0,-43,45,10,'#6FB7DE')+ln('M-46 -14Q0 0 46 -14','#fff',5,.6),f'translate({k[0]} {k[1]}) rotate(104)')
    w=spl([(414,190,'c'),(452,196),(478,240),(486,330),(494,440),(506,546,'c'),(424,546,'c'),(430,440),(428,340),(424,300,'c')])
    water=p(w,grad([(0,'#7FC0E3'),(1,'#4F9CC4')]),'opacity=".92"')+inside(w,''.join(ln(q,'#fff',5,.6) for q in('M446 220Q462 300 462 540','M466 240Q476 340 484 540','M438 300Q446 420 444 540')))+''.join(el(x,y,r,r*1.25,'#6FB7DE') for x,y,r in((408,510,8),(396,478,6),(526,500,8),(536,526,6),(516,460,5),(412,440,5)))
    return svg(look('deep',o+reach(b.at(104,20),(352,196),C,-1,back=True,l1=70,l2=66)+b.shirt(C)+head(*H,.95,6,.6,'pigtails','smile')+water+bucket+reach(b.at(102,-14),(356,284),C,1,l1=72,l2=70,hang=-20)))


def soccer(x,y,r):
    pent=lambda cx,cy,q,a:poly(*[(cx+q*math.cos(a+i*1.2566),cy+q*math.sin(a+i*1.2566)) for i in range(5)])
    body=el(0,0,50,50,rad([(0,'#fff'),(.7,'#E9EDF0'),(1,'#B9C2C9')])); seams=''.join(ln(f'M{16*math.cos(t):.1f} {16*math.sin(t):.1f}L{34*math.cos(t):.1f} {34*math.sin(t):.1f}','#2B3138',2.6) for t in(-1.57+i*1.2566 for i in range(5)))
    out=''.join(p(pent(47*math.cos(t),47*math.sin(t),15,t+3.14),'#2B3138') for t in(-1.57+i*1.2566 for i in range(5)))
    c='M50 0A50 50 0 1 1 -50 0A50 50 0 1 1 50 0Z'
    return grp(body+inside(c,p(pent(0,0,17,-1.57),'#2B3138')+seams+out)+ln(c,'#8F9AA3',2.4),f'translate({x} {y}) scale({r/50}) rotate(14)')
def kick():
    C=RED; b=Body((226,340),-14,36); H=b.at(b.n+58,6)
    o=grass(505)+shadow(218,546,100,9)+shadow(536,522,44,7)
    o+=arm(b.at(104,20),20,-20,C,back=True)[0]+leg(b.at(-6,-4),98,96,NAVY,'#3E6A9C',0,shorts=True,back=True)+b.neck()+leg(b.at(-6,10),22,10,NAVY,'#3E6A9C',-36,shorts=True)+b.hips(NAVY)+b.shirt(C)
    return svg(look('fair',o+head(*H,.95,-4,.7,'pony','open',swing=12)+arm(b.at(103,-18),150,120,C,flip=-1)[0]+lines('M456 366H488','M462 424H490')+soccer(538,394,44)))



def ride(shorts=False):
    C=YELLOW; b=Body((262,300),26,36); H=b.at(b.n+54,8); W=((170,470),(452,470)); R=74; F='#C4483E'
    wheel=lambda x,y:f'<circle cx="{x}" cy="{y}" r="{R}" fill="none" stroke="#2B3138" stroke-width="12"/><circle cx="{x}" cy="{y}" r="{R-9}" fill="none" stroke="#C6CCD2" stroke-width="4"/>'+''.join(ln(f'M{x} {y}L{x+(R-10)*math.cos(i*.5236):.0f} {y+(R-10)*math.sin(i*.5236):.0f}','#AEB7BE',1.8) for i in range(12))+el(x,y,8,8,'#59636D')
    pedal=(300,468); seat=(246,330); bar=(412,300)
    frame=ln(f'M{W[0][0]} {W[0][1]}L{pedal[0]} {pedal[1]}L{seat[0]+6} {seat[1]+30}Z',F,10)+ln(f'M{pedal[0]} {pedal[1]}L{bar[0]+6} {bar[1]+58}L{seat[0]+8} {seat[1]+44}',F,11)+ln(f'M{W[1][0]} {W[1][1]}L{bar[0]} {bar[1]}',F,10)+ln(f'M{seat[0]+6} {seat[1]+30}L{seat[0]} {seat[1]}','#79838D',9)+p(spl([(212,322),(250,316),(286,324),(284,334),(246,340),(214,340)]),'#2B3138')+ln(f'M{bar[0]} {bar[1]}L{bar[0]-10} {bar[1]-18}L{bar[0]-40} {bar[1]-14}','#59636D',9)+el(*pedal,17,17,'none','stroke="#59636D" stroke-width="6"')
    foot=(pedal[0]+20,pedal[1]+26); a=aim(b.at(-6,-2),(foot[0]-14,foot[1]-22),-1,92,86); far=aim(b.at(-6,6),(pedal[0]-20,pedal[1]-48),-1,92,86)
    helmet=grp(p(spl([(-54,-20,'c'),(-52,-50),(-24,-82),(18,-86),(50,-62),(62,-24,'c'),(20,-34),(-20,-34)]),grad([(0,'#4C8AC9'),(1,'#2A5F9B')]))+''.join(ln(q,'#fff',6,.8) for q in('M-22 -74Q-26 -56 -24 -42','M14 -80Q14 -60 14 -42')),f'translate({H[0]:.0f} {H[1]:.0f}) rotate(8) scale(.95)')
    hd=(bar[0]-38,bar[1]-14)
    o=grass(520)+p('M0 548Q300 534 600 548V584Q300 572 0 584Z','#E4D3B0')+lines('M22 330H78','M8 380H60','M30 430H74')+shadow(310,552,220,9)
    o+=leg(b.at(-6,6),*far,NAVY,'#3E6A9C',0,shorts=shorts,back=True)+wheel(*W[0])+wheel(*W[1])+frame+ln(f'M{pedal[0]} {pedal[1]}L{foot[0]} {foot[1]}','#59636D',7)+reach(b.at(104,18),(hd[0]+8,hd[1]-6),C,1,'fist',back=True)+b.neck()+leg(b.at(-6,-2),*a,NAVY,'#3E6A9C',0,shorts=shorts)+b.hips(NAVY)+b.shirt(C)
    return svg(look('fair',o+head(*H,.95,6,.65,'short','smile')+helmet+reach(b.at(103,-12),hd,C,1,'fist',l1=60,l2=58)))


