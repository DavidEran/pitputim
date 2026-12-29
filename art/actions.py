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
def closeup(body,bg,s=2.1,y=95): return rc(0,0,600,600,0,bg)+grp(body,f'translate({300-112*s} {y}) scale({s})')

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
