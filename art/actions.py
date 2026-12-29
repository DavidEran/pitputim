from kid import *
from nouns import ball_art

def grass(y=500): return rc(0,0,600,600,0,grad([(0,'#CFE7F2'),(1,'#F4F8F5')]))+p(f'M0 {y}Q300 {y-20} 600 {y}V600H0Z',grad([(0,'#9CC46F'),(1,'#7BAA54')]))

def run():
    b=Body((282,336),16,34); C=RED; H=b.at(b.n+58,8)
    o=grass(496)+shadow(300,548,120,9)+''.join(el(x,y,r,r*.8,'#fff','opacity=".8"') for x,y,r in((96,506,17),(72,512,12),(122,514,12)))
    o+=arm(b.at(104,20),58,-52,C,'fist',back=True)[0]+leg(b.at(-6,10),14,96,NAVY,'#3E6A9C',-6,shorts=True,back=True)
    o+=b.neck()+leg(b.at(-6,-8),122,184,NAVY,'#3E6A9C',98,shorts=True)+b.hips(NAVY)+b.shirt(C)
    o+=head(*H,.92,6,.75,'pony','open',swing=18)+arm(b.at(102,-20),152,52,C,'fist')[0]
    return svg(look('dark-hair',o))

def jump():
    b=Body((300,268),0,40); C=BLUE; Y=grass(470)
    t=''.join(ln(f'M{x} 506V562','#6A7278',9) for x in(150,248,352,450))+el(300,500,186,38,'#3E6A9C')+el(300,496,160,29,'#2B2B2D')+el(300,496,60,9,'#000','opacity=".5"')
    up=ln('M196 452V404M404 452V404M300 456V424','#fff',7,.95)
    o=arm(b.at(106,-34),222,250,C,flip=-1)[0]+arm(b.at(106,34),-42,-70,C)[0]+leg(b.at(-6,-18),128,74,GREY,'#C4483E',128,-1)+leg(b.at(-6,18),52,106,GREY,'#C4483E',52)
    return svg(look('tan',Y+t+up+o+b.neck()+b.hips(GREY)+b.shirt(C)+head(*b.at(b.n+58),.92,0,0,'short','open')))

def throw():
    b=Body((226,352),8,36); C=GREEN; Y=grass(520)+shadow(236,560,130,9)
    arc=''.join(el(x,y,6,6,'#fff') for x,y in((402,168),(424,146),(449,128)))
    o=arm(b.at(104,-24),146,118,C,back=True,flip=-1)[0]+leg(b.at(-6,-14),118,128,NAVY,'#C4483E',48,back=True)+leg(b.at(-6,14),62,88,NAVY,'#C4483E',-2)
    o+=b.neck()+b.hips(NAVY)+b.shirt(C)+head(*b.at(b.n+58,4),.92,2,.7,'short','smile')+arm(b.at(104,24),-24,-36,C)[0]
    return svg(look('brown',Y+arc+grp(ball_art(),'translate(424 20) scale(.27)')+o))

def draw():
    s=1.42; b=Body((300,390),0,41); C=YELLOW
    body=b.neck()+b.shirt(C)+head(*b.at(b.n+56,2),.92,3,.12,'long','smile','down')
    paper=poly((192,392),(408,392),(446,494),(154,494)); art=ln('M250 470V430L290 404L332 430V470Z','#C4483E',5)+ln('M280 470V444H302V470','#3C6EA3',4.5)+el(210,418,12,9,'#F4BE2E')+ln('M192 418h-6M210 402v-5M228 418h6M197 406l-4 -4M223 406l4 -4','#F4BE2E',3.4)+ln('M170 482Q220 472 262 480M330 480Q360 474 392 478','#5E9C45',5)
    crayons=''.join(grp(rc(-24,-5,40,10,2,c)+p('M16 -5L27 0L16 5Z',c),f'translate({x} {y}) rotate({a})') for x,y,a,c in((150,410,24,'#5E9C45'),(140,444,-60,'#C4483E'),(458,410,-30,'#7E5FA6')))
    table=rc(-60,372,760,300,0,grad([(0,'#E6BB85'),(1,'#CF9A60')]))+rc(-60,370,760,5,0,'#B98352')
    R=arm(b.at(104,36),58,128,C,'fist',l1=62,l2=60); w=R[1]; L=arm(b.at(104,-36),122,58,C,l1=62,l2=60,flip=-1)
    pen=ln(f'M{w[0]-2:.0f} {w[1]-22:.0f}L{w[0]-26:.0f} {w[1]+44:.0f}','#3C6EA3',9)+p(poly((w[0]-31,w[1]+42),(w[0]-21,w[1]+46),(w[0]-30,w[1]+57)),'#2C5684')
    return svg(look('dark-hair',rc(0,0,600,600,0,'#F4EFE4')+grp(body+table+p(paper,'#fff','stroke="#D8D2C4" stroke-width="2"')+art+crayons+L[0]+pen+R[0],f'translate({300-300*s} {-120}) scale({s})')))


WALL='#F4EFE4'
def room(y=500): return rc(0,0,600,600,0,WALL)+rc(0,y,600,600-y,0,'#D9BC95')+rc(0,y-2,600,4,0,'#000','opacity=".12"')
def desk(body,front,s=1.42,y=372,ty=-120):
    """A child behind a table: `body` is behind it, `front` lies on it or is held over it."""
    t=rc(-60,y,760,320,0,grad([(0,'#E6BB85'),(1,'#CF9A60')]))+rc(-60,y-2,760,5,0,'#B98352')
    return rc(0,0,600,600,0,WALL)+grp(body+t+front,f'translate({300-300*s} {ty}) scale({s})')
def closeup(body,bg,s=2.1,y=95): return rc(0,0,600,600,0,bg)+grp(body,f'translate({300-112*s:g} {y}) scale({s})')

def brush_teeth():
    C=PURPLE; b=Body((112,232),0,41); H=b.at(b.n+60); m=(H[0],H[1]+36)
    brush=ln(f'M{m[0]-16} {m[1]+2}L{m[0]+100} {m[1]+9}','#3E93C4',7)+p(poly((m[0]-18,m[1]-9),(m[0]+12,m[1]-7),(m[0]+12,m[1]),(m[0]-18,m[1]-2)),'#EAF4F8','stroke="#A9C6D6" stroke-width="1.2"')
    foam=''.join(el(m[0]+x,m[1]+y,r,r,'#fff','stroke="#CFE0E8" stroke-width=".9"') for x,y,r in((-21,3,5),(-13,9,4.5),(-22,-4,3.6),(13,10,4.6),(4,12,3.8),(20,5,3.6),(-5,12,3.4)))
    a=(m[0]+70,m[1]+8); fist=el(a[0]+2,a[1]+3,13,12.5,SK)+''.join(p(limb([(a[0]-8+i*6.8,a[1]+9,3.7),(a[0]-8.5+i*6.8,a[1]-1,3.9),(a[0]-7+i*6.8,a[1]-8,3.4)]),SK)+ln(f'M{a[0]-4.6+i*6.8} {a[1]-8}v14',SO,1.1,.55) for i in range(4))
    R=reach(b.at(104,34),(a[0]+3,a[1]+16),C,1,'fist',50,54,hang=-90)
    return svg(look('tan',closeup(b.neck()+b.shirt(C)+head(*H,1,0,0,'pigtails','teeth')+arm(b.at(104,-34),100,96,C)[0]+R+brush+foam+fist,'#DDEEF1')))

def laugh():
    C=RED; b=Body((112,232),0,41); H=b.at(b.n+58,-3); ha=''.join(ln(q,'#F4BE2E',4) for q in('M24 6L10 -4M16 32L-2 30M200 6L214 -4M208 32L226 30'.split('M')[1:] and ['M24 2L8 -10','M14 28L-6 24','M200 2L216 -10','M210 28L230 24']))
    return svg(look('fair',closeup(ha+b.neck()+b.shirt(C)+head(*H,1,-7,0,'short','laugh','happy')+reach(b.at(104,-34),(92,196),C,1,l1=56,l2=52)+reach(b.at(104,34),(132,202),C,-1,l1=56,l2=52,flip=-1),'#FCF3DC')))

def cry():
    C=BLUE; b=Body((112,232),0,41); H=b.at(b.n+58,2)
    drop=lambda x,y,r:p(f'M{x} {y-r*1.9}Q{x+r*1.25} {y-r*.2} {x+r} {y+r*.35}A{r} {r} 0 0 1 {x-r} {y+r*.35}Q{x-r*1.25} {y-r*.2} {x} {y-r*1.9}Z','#6FB7DE')
    return svg(look('dark-hair',closeup(b.neck()+b.shirt(C)+arm(b.at(104,-34),100,92,C)[0]+arm(b.at(104,34),80,88,C)[0]+head(*H,1,4,0,'long','cry','cry')+drop(74,122,5)+drop(150,120,5)+drop(66,142,4)+drop(158,142,4),'#E3EAF1')))

def eat():
    C=TEAL; b=Body((300,390),0,41); H=b.at(b.n+58); m=(H[0],H[1]+36)
    bowl=p('M232 404Q238 462 286 464H314Q362 462 368 404Z',grad([(0,'#E0665A'),(1,'#B23E36')]))+el(300,404,68,17,'#C4483E')+el(300,404,59,12.5,'#F3D9A0')+''.join(el(x,y,7,4.5,c) for x,y,c in((276,402,'#E58A3C'),(298,408,'#7DB45A'),(322,401,'#E58A3C'),(338,407,'#7DB45A'),(304,398,'#C4483E'),(262,407,'#C4483E')))
    w=(m[0]+62,m[1]+30); spoon=ln(f'M{m[0]+10} {m[1]+5}L{w[0]+16} {w[1]-1}','#8F979D',5)+el(m[0]+1,m[1]+4,13,7.5,'#C6CCD2','transform="rotate(12 %s %s)" stroke="#8F979D" stroke-width="1.5"'%(m[0],m[1]+4))+el(m[0],m[1]+1.5,10,5,'#F3D9A0')+el(m[0]+2,m[1]+.5,4,2.6,'#E58A3C')
    return svg(look('deep',desk(b.neck()+b.shirt(C)+head(*H,.95,0,0,'pigtails','open'),bowl+reach(b.at(104,-36),(226,408),C,1,l1=62,l2=60)+spoon+reach(b.at(104,36),(w[0]+6,w[1]+8),C,1,'fist',56,58,hang=-120))))

def drink():
    C=BLUE; b=Body((300,390),0,41); H=b.at(b.n+58); m=(H[0],H[1]+34); gx,gy=300,321
    g=lambda t,u,q:poly((gx-26,gy+t),(gx+26,gy+t),(gx+20,gy+u),(gx-20,gy+u)); glass=ln(f'M{m[0]} {m[1]}L{gx+2} {gy+50}','#fff',8)+ln(f'M{m[0]} {m[1]}L{gx+2} {gy+50}','#D0483E',8)+''.join(p(poly((m[0]-4,y),(m[0]+4,y-4),(m[0]+4,y),(m[0]-4,y+4)),'#fff') for y in range(int(m[1])+8,gy-4,11))
    glass+=p(g(-2,62,0),'#DDEFF7','fill-opacity=".7"')+p(poly((gx-24.5,gy+14),(gx+24.5,gy+14),(gx+19,gy+59),(gx-19,gy+59)),grad([(0,'#FFB836'),(1,'#F08A10')]))+el(gx,gy+14,24.5,5,'#FFD27A')+ln(g(-2,62,0),'#7FB0C5',3)+el(gx,gy-2,26,5.5,'none','stroke="#7FB0C5" stroke-width="3"')+ln(f'M{gx-17} {gy+6}L{gx-13} {gy+52}','#fff',4,.8)
    f=lambda m_:''.join(p(limb([(gx+m_*30,gy+24+i*8.4,4.6),(gx+m_*18,gy+23+i*8.4,4.6),(gx+m_*9,gy+24+i*8.4,4)]),SK)+ln(f'M{gx+m_*24} {gy+28.200+i*8.4}L{gx+m_*9} {gy+28.200+i*8.4}',SO,1.3,.5) for i in range(4))
    return svg(look('brown',rc(0,0,600,600,0,'#EAF2EC')+grp(b.neck()+b.shirt(C)+head(*H,.95,0,0,'short','straw')+reach(b.at(104,-36),(gx-32,gy+38),C,1,'fist',62,56)+reach(b.at(104,36),(gx+32,gy+38),C,-1,'fist',62,56)+glass+f(-1)+f(1),'translate(-330 -240) scale(2.1)')))

def cut():
    C=PURPLE; b=Body((300,390),0,41); P='#6DB0A6'; x,y=338,424
    sheet=p(poly((176,372),(296,380),(290,478),(166,468)),P)+ln('M293 424L236 420','#CF9A60',5)+ln('M236 420L172 416','#2A5F57',2.6)
    sc=grp(el(34,-14,17,11,'none','stroke="#C4483E" stroke-width="8" transform="rotate(-24 34 -14)"')+el(34,14,17,11,'none','stroke="#C4483E" stroke-width="8" transform="rotate(24 34 14)"')+p('M16 -8L-66 10L-60 14L18 2Z','#D3D8DC','stroke="#8A939C" stroke-width="1.6"')+p('M16 8L-64 -16L-58 -20L18 -2Z','#F4F6F7','stroke="#8A939C" stroke-width="1.6"')+el(-3,0,4,4,'#6A7278'),f'translate({x-26} {y}) rotate(4)')
    bits=''.join(p(poly((u,v),(u+18,v-5),(u+14,v+8)),c) for u,v,c in((400,420,P),(420,452,'#F4C95D'),(372,476,P)))
    return svg(look('brown',desk(b.neck()+b.shirt(C)+head(*b.at(b.n+56,-2),.92,-3,-.1,'long','smile','down'),bits+sheet+reach(b.at(104,-36),(204,404),C,1,l1=62,l2=60,hang=60,flip=-1)+sc+reach(b.at(104,36),(x+22,y-4),C,-1,'fist',62,60,hang=178))))

# ---------- on the floor ----------
def crossed(b,c,shoe_c):
    x,y=b.P; o=el(x,y+30,70,26,c[2])
    for m in(1,-1): o+=p(tube([(x+m*14,y-2,26),(x+m*60,y+12,24),(x+m*96,y+34,20)]),c[0 if m<0 else 1])+el(x+m*94,y+36,21,21,c[0 if m<0 else 1])+p(tube([(x+m*98,y+44,17),(x+m*40,y+58,15),(x-m*12,y+62,13)]),c[0 if m<0 else 1])+side_shoe((x-m*22,y+58),180 if m>0 else 0,shoe_c,-1 if m>0 else 1)
    return o
def read():
    C=GREEN; b=Body((300,424),0,40); cover=grad([(0,'#D9564B'),(1,'#B23E36')])
    book=p(poly((300,330),(206,312),(200,402),(300,424),(400,402),(394,312)),'#8E2620')+p('M300 322Q252 300 212 308L206 390Q256 392 300 414Q344 392 394 390L388 308Q348 300 300 322Z','#FBF6E8')+p(poly((300,336),(202,320),(198,406),(300,428)),cover)+p(poly((300,336),(398,320),(402,406),(300,428)),grad([(0,'#C94B41'),(1,'#A0342C')]))+ln('M300 336V428','#7E1D17',5)+p(poly((322,350),(382,340),(384,390),(322,402)),'#F4C95D')+el(352,370,15,14,'#fff')
    return svg(look('fair',room(470)+shadow(300,508,190,14)+grp(crossed(b,NAVY,'#C4483E')+b.neck()+b.shirt(C)+head(*b.at(b.n+54),.95,0,0,'long','smile','down')+reach(b.at(102,-34),(216,384),C,-1,'fist')+reach(b.at(102,34),(384,384),C,1,'fist')+book+hand(196,380,8,'fist')+hand(404,380,172,'fist',-1),'translate(-75 -78) scale(1.25)')))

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
    return svg(look('deep',o+head(*b.at(b.n+58,4),.95,0,.7,'short','smile')+arm(b.at(103,-20),118,96,C,flip=-1)[0]))

def sit():
    b=Body((236,384),0,36); C=PURPLE; w=grad([(0,'#C98F55'),(1,'#A06C3B')]); o=shadow(290,540,170,12)
    o+=rc(316,412,16,124,3,'#A06C3B')+rc(156,410,184,20,6,w)
    o+=leg(b.at(0,12),8,90,TEAL,'#C4483E',0,back=True)+reach(b.at(104,22),(326,374),C,1,back=True)+b.neck()+leg(b.at(0,0),14,92,TEAL,'#C4483E',0)+b.shirt(C)+head(*b.at(b.n+58,4),.95,0,.55,'pigtails','smile')+reach(b.at(103,-20),(296,376),C,1)
    return svg(look('dark-hair',room()+grp(o+rc(150,214,20,322,6,w),'translate(34 0)')))

def climb():
    X=lambda y:352+(566-y)*.24; b=Body((318,356),6,36); C=YELLOW
    t=p(spl([(462,600,'c'),(476,460),(470,300),(482,120),(474,0,'c'),(600,0,'c'),(600,600,'c')]),grad([(0,'#9A6E45'),(1,'#68452A')],0,0,1,0))+''.join(ln(q,'#4E3220',4,.5) for q in('M512 60Q502 200 510 330','M550 180Q558 320 546 470','M500 380Q506 470 498 570'))
    leaf=spl([(330,0,'c'),(340,36),(392,60),(440,48),(490,82),(546,70),(600,96,'c'),(600,-20,'c'),(330,-20,'c')]); random.seed(4)
    t+=p(leaf,'#4C8E3E')+inside(leaf,''.join(el(f'{random.uniform(330,600):.0f}',f'{random.uniform(0,86):.0f}',13,7,random.choice(['#8CC463','#5E9C45','#2F682C']),f'opacity=".7" transform="rotate({random.randint(0,90)} 450 40)"') for _ in range(46)))
    Rg=[540-i*58 for i in range(8)]; lad=ln(f'M{X(566)+46} 556L{X(90)+46} 80','#A06C3B',11)+''.join(ln(f'M{X(y)} {y}L{X(y)+46} {y-8}','#B98352',12) for y in Rg)+ln(f'M{X(566)} 566L{X(90)} 90','#C98F55',13)
    lg=lambda h,t_,c,sd,back:(lambda a:leg(h,*a,c,'#C4483E',-4,back=back))(aim(h,t_,sd,92,86))
    o=lg(b.at(-6,12),(X(366)-14,340),BLUE,-1,True)+lad+reach(b.at(104,22),(X(192)+20,184),C,1,'fist',back=True,l1=64,l2=62)+b.neck()+lg(b.at(-6,-6),(X(482)-22,512-52),BLUE,-1,False)+b.hips(BLUE)+b.shirt(C)
    return svg(look('tan',grass(530)+t+shadow(360,566,110,8)+o+head(*b.at(b.n+58,4),.95,-6,.75,'pony','smile')+reach(b.at(103,-18),(X(250)-4,248),C,1,'fist',l1=64,l2=62)))

def sweep():
    from props import dirt, broom
    b=Body((228,322),6,36); C=RED; o=room()+shadow(230,540,120,10)+shadow(440,552,100,9); A,B=(306,150),(410,470); at=lambda t:(A[0]+(B[0]-A[0])*t,A[1]+(B[1]-A[1])*t)
    o+=leg(b.at(-6,12),70,86,NAVY,'#C4483E',0,back=True)+reach(b.at(104,22),(at(.42)[0]-8,at(.42)[1]),C,1,'fist',back=True)+b.neck()+leg(b.at(-6,-8),106,116,NAVY,'#C4483E',26)+b.hips(NAVY)+b.shirt(C)+head(*b.at(b.n+58,4),.95,4,.6,'short','smile')
    return svg(look('brown',o+broom(A,B)+dirt()+reach(b.at(103,-18),(at(.2)[0]-10,at(.2)[1]+4),C,1,'fist')))

def dress():
    b=Body((280,330),0,40); G=GREEN; W=('#FFFFFF','#E6EBF0','#B4BECA'); o=room()+shadow(280,548,90,10); H=b.at(b.n+50); y=H[1]
    for m in(-1,1): o+=p(tube([(280+m*19,324,24),(280+m*20,410,18),(280+m*20,506,14)]),NAVY[0 if m<0 else 1])+p(spl([(280+m*21-15,512),(280+m*21+15,512),(280+m*21+19,534),(280+m*21+10,544),(280+m*21-10,544),(280+m*21-19,534)]),'#fff','stroke="#CBD4DA" stroke-width="2"')
    o+=b.hips(NAVY)+b.neck()+b.shirt(W)+''.join(p(limb([(280+m*70,y-26,11),(280+m*88,y-74,10),(280+m*94,y-92,8.5)]),SK)+hand(280+m*95,y-98,-90+m*8,flip=m) for m in(-1,1))+head(*H,.95,0,0,'short','smile')
    sh=spl([(280,y+16),(306,y+12),(326,y+4),(338,y-20),(350,y-62,'c'),(394,y-54,'c'),(384,y+4),(356,y+56),(336,y+90),(330,y+118),(300,y+126),(280,y+120),(258,y+127),(230,y+118),(224,y+90),(204,y+56),(176,y+4),(166,y-54,'c'),(210,y-62,'c'),(222,y-20),(234,y+4),(254,y+12)])
    o+=p(sh,grad([(0,G[0]),(1,G[1])]))+inside(sh,''.join(ln(q,G[2],4,.4) for q in(f'M244 {y+30}Q256 {y+70} 246 {y+122}',f'M316 {y+30}Q304 {y+70} 314 {y+122}',f'M212 {y+20}Q230 {y+50} 236 {y+84}',f'M348 {y+20}Q330 {y+50} 324 {y+84}',f'M280 {y+36}V{y+90}')))+ln(spl([(234,y+4),(254,y+12),(280,y+16),(306,y+12),(326,y+4)],False),G[2],7)+ln(f'M210 {y-62}L166 {y-54}M350 {y-62}L394 {y-54}',G[2],5)
    return svg(look('brown',o+side_shoe((450,524),0,'#C4483E')+side_shoe((500,540),0,'#C4483E')))

def shower():
    tiles=''.join(ln(f'M{x} 0V600','#fff',4,.7) for x in range(0,601,75))+''.join(ln(f'M0 {y}H600','#fff',4,.7) for y in range(0,601,75)); random.seed(6)
    sh=ln('M600 40H480Q440 40 436 62','#9AA3AB',15)+grp(p('M-58 14Q-54 -16 0 -16Q54 -16 58 14Z',grad([(0,'#D3D8DC'),(1,'#8A939C')])),'translate(424 82) rotate(16)')
    water=''.join(ln(f'M{470-i*26-(y-110)*.24:.0f} {y+i*-6}l-9 32','#4F9CC4',5,.8) for y in range(122,400,54) for i in range(5)); bub=lambda P:''.join(el(f'{x:.0f}',f'{y:.0f}',f'{r:.0f}',f'{r:.0f}','#fff','stroke="#BBD9E5" stroke-width="2"')+el(f'{x-r*.3:.0f}',f'{y-r*.3:.0f}',f'{r*.25:.0f}',f'{r*.25:.0f}','#D6EAF2') for x,y,r in P)
    b=Body((250,470),0,42); K=(SK,SK,SO); s=grp(b.neck()+b.shirt(K)+head(*b.at(b.n+58),1,0,0,'short','open','happy')+reach(b.at(104,-36),(196,228),K,1,bare=True,hang=-60)+reach(b.at(104,36),(304,228),K,-1,bare=True,hang=-120,flip=-1),'translate(-100 -130) scale(1.4)')
    foam=bub([(x,y+84,r) for x,y,r in((190,126,20),(206,98,24),(240,80,27),(276,84,25),(304,106,22),(312,132,16),(226,114,17),(258,106,19),(286,118,16))]); random.seed(9)
    tub=rc(-20,430,660,220,40,grad([(0,'#FFFFFF'),(1,'#D5DDE4')]))+rc(-30,420,690,30,15,'#fff','stroke="#C9D3DB" stroke-width="3"'); suds=bub([(random.uniform(-10,610),random.uniform(372,424),random.uniform(17,32)) for _ in range(54)])
    return svg(look('dark-hair',rc(0,0,600,600,0,'#BFDDE6')+tiles+sh+s+foam+water+tub+suds))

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

def push():
    C=PURPLE; b=Body((190,372),32,36); H=b.at(b.n+56,8); X=372; w=grad([(0,'#D2A46C'),(1,'#B98850')])
    o=room()+shadow(440,536,130,10)+shadow(150,540,110,9)+lines('M30 300H86','M18 350H70','M34 400H82')
    box=rc(X,322,196,208,8,w)+rc(X,322,196,34,8,'#E3BC88')+rc(X+80,322,36,208,0,'#F0E2BF','opacity=".85"')+ln(f'M{X} 356H{X+196}','#8A5F33',3,.5)
    o+=reach(b.at(104,20),(X-12,372),C,1,back=True,hang=-80,l1=62,l2=60)+leg(b.at(-6,12),66,96,TEAL,'#C4483E',2,back=True)+b.neck()+leg(b.at(-6,-8),128,138,TEAL,'#C4483E',42)+b.hips(TEAL)+b.shirt(C)
    return svg(look('dark-hair',o+box+head(*H,.95,16,.7,'pony','smile',swing=-14)+reach(b.at(103,-14),(X-12,412),C,1,hang=-80,l1=66,l2=64)))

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
    return svg(look('deep',o+reach(b.at(104,20),(352,196),C,-1,back=True,l1=70,l2=66)+b.shirt(C)+head(*H,.95,6,.6,'bunches','smile')+water+bucket+reach(b.at(102,-14),(356,284),C,1,l1=72,l2=70,hang=-20)))

def catch_():
    C=BLUE; b=Body((262,350),-4,40); Y=grass(510); H=b.at(b.n+58,3)
    o=Y+shadow(262,546,110,9)+leg(b.at(-6,16),70,98,GREY,'#C4483E',4)+leg(b.at(-6,-16),112,84,GREY,'#C4483E',176,-1)+b.neck()+b.hips(GREY)+b.shirt(C)+head(*H,.95,4,.6,'short','open')
    a,c=(424,196),66; g=(a[0]-34,a[1]+38),(a[0]+30,a[1]+44)
    return svg(look('tan',o+lines('M484 118Q520 88 566 74','M508 158Q544 134 584 126','M452 96Q474 62 510 40')+reach(b.at(104,34),(a[0]+16,a[1]+64),C,1,l1=80,l2=78,hang=-70)+grp(ball_art(),f'translate({a[0]-300*.3} {a[1]-300*.3}) scale(.3)')+reach(b.at(104,-30),(a[0]-62,a[1]+34),C,1,l1=86,l2=84,hang=-48)))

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

def fall():
    C=GREEN; b=Body((214,358),58,36); H=b.at(b.n+54,-10)
    stone=p(spl([(84,540),(96,508),(130,496),(160,512),(172,540)]),grad([(0,'#A9B0B6'),(1,'#79838D')]))+ln('M106 518q14 -12 30 -10','#fff',4,.5)
    o=grass(500)+shadow(330,552,150,10)+stone+lines('M150 244Q176 206 222 186','M96 330Q104 288 130 258')
    o+=leg(b.at(-6,10),128,150,NAVY,'#C4483E',108,back=True)+arm(b.at(102,22),36,20,C,back=True)[0]+b.neck()+leg(b.at(-6,-8),158,118,NAVY,'#C4483E',72)+b.hips(NAVY)+b.shirt(C)
    return svg(look('brown',o+head(*H,.95,22,.7,'short','open')+arm(b.at(102,-12),52,34,C)[0]))

def hug():
    C=TEAL; b=Body((112,288),0,41,178); H=b.at(b.n+56,-12)
    f=lambda:grad([(0,'#CB9560'),(1,'#A06C3B')]); L='#E9CFA6'
    bear=''.join(el(x,164,11,11,f())+el(x,165,6,6,L) for x in(118,164))+el(141,240,38,44,f())+el(141,186,32,28,f())+el(141,197,14.5,11,L)+el(141,191.5,5,3.8,'#2B211D')+ln('M141 195v4M141 199q-5 4 -9 1M141 199q5 4 9 1','#5B3A20',1.6)+''.join(el(x,182,3,3.4,'#2B211D')+el(x+1,181,1,1,'#fff') for x in(129,153))+''.join(p(limb([(141+m*30,226,10),(141+m*44,246,11),(141+m*40,262,10)]),f()) for m in(1,))
    hearts=''.join(grp(p('M0 9C-14 -2 -10 -13 -4 -13C-1 -13 0 -10 0 -9C0 -10 1 -13 4 -13C10 -13 14 -2 0 9Z','#E0665A'),f'translate({x} {y}) scale({s}) rotate({r})') for x,y,s,r in((36,30,1,-12),(200,46,1.2,12),(212,16,.8,6)))
    return svg(look('dark-hair',closeup(hearts+b.neck()+b.shirt(C)+reach(b.at(160,34),(186,214),C,-1,l1=60,l2=56)+head(*H,1,9,.25,'long','smile','happy')+bear+reach(b.at(160,-34),(146,232),C,1,l1=62,l2=60,hang=-14)+hand(168,226,186,flip=-1),'#FBEDE6',1.8,70)))

def ride():
    C=YELLOW; b=Body((262,300),26,36); H=b.at(b.n+54,8); W=((170,470),(452,470)); R=74; F='#C4483E'
    wheel=lambda x,y:f'<circle cx="{x}" cy="{y}" r="{R}" fill="none" stroke="#2B3138" stroke-width="12"/><circle cx="{x}" cy="{y}" r="{R-9}" fill="none" stroke="#C6CCD2" stroke-width="4"/>'+''.join(ln(f'M{x} {y}L{x+(R-10)*math.cos(i*.5236):.0f} {y+(R-10)*math.sin(i*.5236):.0f}','#AEB7BE',1.8) for i in range(12))+el(x,y,8,8,'#59636D')
    pedal=(300,468); seat=(246,330); bar=(412,300)
    frame=ln(f'M{W[0][0]} {W[0][1]}L{pedal[0]} {pedal[1]}L{seat[0]+6} {seat[1]+30}Z',F,10)+ln(f'M{pedal[0]} {pedal[1]}L{bar[0]+6} {bar[1]+58}L{seat[0]+8} {seat[1]+44}',F,11)+ln(f'M{W[1][0]} {W[1][1]}L{bar[0]} {bar[1]}',F,10)+ln(f'M{seat[0]+6} {seat[1]+30}L{seat[0]} {seat[1]}','#79838D',9)+p(spl([(212,322),(250,316),(286,324),(284,334),(246,340),(214,340)]),'#2B3138')+ln(f'M{bar[0]} {bar[1]}L{bar[0]-10} {bar[1]-18}L{bar[0]-40} {bar[1]-14}','#59636D',9)+el(*pedal,17,17,'none','stroke="#59636D" stroke-width="6"')
    foot=(pedal[0]+20,pedal[1]+26); a=aim(b.at(-6,-2),(foot[0]-14,foot[1]-22),-1,92,86); far=aim(b.at(-6,6),(pedal[0]-20,pedal[1]-48),-1,92,86)
    helmet=grp(p(spl([(-54,-20,'c'),(-52,-50),(-24,-82),(18,-86),(50,-62),(62,-24,'c'),(20,-34),(-20,-34)]),grad([(0,'#4C8AC9'),(1,'#2A5F9B')]))+''.join(ln(q,'#fff',6,.8) for q in('M-22 -74Q-26 -56 -24 -42','M14 -80Q14 -60 14 -42')),f'translate({H[0]:.0f} {H[1]:.0f}) rotate(8) scale(.95)')
    hd=(bar[0]-38,bar[1]-14)
    o=grass(520)+p('M0 548Q300 534 600 548V584Q300 572 0 584Z','#E4D3B0')+lines('M22 330H78','M8 380H60','M30 430H74')+shadow(310,552,220,9)
    o+=leg(b.at(-6,6),*far,NAVY,'#3E6A9C',0,back=True)+wheel(*W[0])+wheel(*W[1])+frame+ln(f'M{pedal[0]} {pedal[1]}L{foot[0]} {foot[1]}','#59636D',7)+reach(b.at(104,18),(hd[0]+8,hd[1]-6),C,1,'fist',back=True)+b.neck()+leg(b.at(-6,-2),*a,NAVY,'#3E6A9C',0)+b.hips(NAVY)+b.shirt(C)
    return svg(look('fair',o+head(*H,.95,6,.65,'short','smile')+helmet+reach(b.at(103,-12),hd,C,1,'fist',l1=60,l2=58)))

def comb():
    C=PURPLE; b=Body((112,232),0,41); H=b.at(b.n+60); c=(H[0]+56,H[1]-46)
    cm=grp(rc(-7,-38,12,96,5,'#E0665A')+''.join(rc(-30,-35+i*7.2,25,3.4,1.7,'#E0665A') for i in range(9))+rc(-5,-34,3,88,1.5,'#fff','opacity=".45"'),f'translate({c[0]} {c[1]}) rotate(-24)')
    h=(c[0]+22,c[1]+48); m=rc(-36,46,56,100,12,'#B98352')+rc(-30,52,44,88,8,grad([(0,'#EAF5FA'),(1,'#BFD9E6')]))+ln('M-22 76L2 60M-22 96L8 76','#fff',4,.8)
    return svg(look('tan',closeup(m+b.neck()+b.shirt(C)+head(*H,1,-5,0,'long','smile')+arm(b.at(104,-34),100,96,C)[0]+cm+reach(b.at(104,34),(h[0]+4,h[1]+12),C,1,'fist',56,54,hang=-104),'#F6EDE3')))

def wash_hands():
    C=BLUE; b=Body((300,390),0,41); H=b.at(b.n+58); x,y=300,424; random.seed(2)
    tap=ln(f'M{x+92} 372V330Q{x+92} 300 {x+60} 300H{x+22}Q{x} 300 {x} 326','#79838D',19)+ln(f'M{x+90} 372V330Q{x+90} 302 {x+60} 301H{x+22}Q{x+2} 302 {x+2} 326','#D3D8DC',8)+rc(x+74,366,36,14,5,'#8A939C')+rc(x+38,280,12,20,3,'#8A939C')+rc(x+22,272,44,12,6,'#C4483E')
    water=p(poly((x-8,328),(x+8,328),(x+10,456),(x-10,456)),grad([(0,'#A9DAF0'),(1,'#6FB7DE')]),'opacity=".9"')+ln(f'M{x-2} 334V450','#fff',3,.8)
    sink=rc(168,440,264,150,24,grad([(0,'#fff'),(1,'#D5DDE4')]))+el(x,446,138,30,'#E9EFF3','stroke="#C2CDD6" stroke-width="3"')+el(x,452,116,21,'#BFD3DE')
    hands=p(limb([(x-50,y-12,12),(x-18,y-4,15),(x+16,y,10)]),SK)+p(limb([(x+52,y-8,12),(x+20,y+5,15),(x-14,y+10,10)]),SK)+''.join(ln(f'M{x+6-i*2} {y-9+i*7}L{x-20-i} {y-6+i*7}',SO,1.6,.5) for i in range(3))
    foam=''.join(el(f'{x+u:.0f}',f'{y+v:.0f}',r,r,'#fff','stroke="#BBD9E5" stroke-width="1.6"') for u,v,r in((-30,-14,10),(-14,-20,9),(4,-18,8),(26,-14,10),(-34,2,8),(34,4,9),(-10,14,9),(12,16,8),(-24,14,7),(28,18,7),(-52,-26,6),(56,-30,6),(-44,-40,4.5)))
    A=reach(b.at(104,-36),(x-54,y-14),C,1,'fist',l1=66,l2=64)+reach(b.at(104,36),(x+56,y-10),C,-1,'fist',l1=66,l2=64)
    tiles=''.join(ln(f'M{t} -60V640','#fff',3.4,.8) for t in range(60,560,60))+''.join(ln(f'M0 {t}H600','#fff',3.4,.8) for t in range(60,560,60))
    return svg(look('deep',rc(0,0,600,600,0,'#CDE4EA')+grp(tiles+b.neck()+b.shirt(C)+head(*H,.95,0,0,'short','smile','down')+sink+A+tap+water+hands+foam,'translate(-132 -140) scale(1.44)')))
