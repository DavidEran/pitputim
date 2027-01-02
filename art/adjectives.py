from lib import *
from nouns import shirt_shape


def teddy(x, y, s, faded=False, ground=True):
    """A teddy bear standing on (x, y), 400 high at s=1."""
    A,D='#B9824E','#7E5128'; f=lambda:grad([(0,'#CB9560'),(1,'#A06C3B')]); L='#E9CFA6'
    o=''.join(el(m*66,-46,50,44,f())+el(m*70,-38,28,26,L) for m in(-1,1))
    o+=''.join(p(limb([(m*74,-214,28),(m*116,-160,29),(m*126,-116,27)]),f()) for m in(-1,1))
    o+=el(0,-138,94,108,f())+el(0,-126,60,72,L)+ln('M0 -196V-60',D,2.6,.35)
    o+=''.join(el(m*66,-362,31,31,f())+el(m*66,-360,17,17,L) for m in(-1,1))+el(0,-300,90,80,f())+el(0,-272,40,31,L)
    o+=el(0,-288,14,10,'#2B211D')+ln('M0 -278V-264M0 -264Q-14 -252 -24 -262M0 -264Q14 -252 24 -262','#5B3A20',4)+''.join(el(m*36,-312,8.5,9.5,'#2B211D')+el(m*36+3,-315,2.8,2.8,'#fff') for m in(-1,1))
    o+=p('M0 -222L-46 -246V-198ZM0 -222L46 -246V-198Z','#C4483E','stroke="#C4483E" stroke-width="8" stroke-linejoin="round"')+el(0,-222,12,13,'#96302A')
    return f'<g opacity="{.25 if faded else 1}">'+grp((el(0,-2,120,9,'#3b2f25','opacity=".16" filter="url(#soft)"') if ground else '')+o,f'translate({x} {y}) scale({s})')+'</g>'
def big(): return svg(teddy(216,560,1.3)+teddy(496,560,.42,True))
def small(): return svg(teddy(216,560,1.3,True)+teddy(496,560,.42))


def box(is_open):
    A,B,C='#D2A46C','#B98850','#9C6E3C'; o=shadow(310,506,230,14)
    f=poly((104,290),(334,344),(334,520),(104,452)); r=poly((334,344),(506,276),(506,436),(334,520))
    if is_open:
        o+=p(poly((104,290),(280,232),(506,276),(334,344)),'#5E4022')+p(poly((104,290),(280,232),(280,330),(150,302)),'#7A5630')+p(poly((280,232),(506,276),(420,310),(280,300)),'#6B4A28')
        o+=p(poly((104,290),(280,232),(232,142),(52,204)),grad([(0,'#C2935B'),(1,'#A87A45')]))+p(poly((280,232),(506,276),(560,184),(334,142)),grad([(0,'#CDA06A'),(1,'#AE8049')]))
    o+=p(f,grad([(0,A),(1,B)]))+p(r,grad([(0,B),(1,C)]))
    if is_open:
        o+=p(poly((104,290),(334,344),(292,432),(58,372)),grad([(0,'#E3BC88'),(1,'#CFA26A')]))+p(poly((334,344),(506,276),(566,350),(396,424)),grad([(0,'#CFA068'),(1,'#B98850')]))+ln('M104 290L334 344L506 276','#8A5F33',3,.7)
    else:
        o+=p(poly((104,290),(280,232),(506,276),(334,344)),'#E3BC88')+p(poly((205,254),(232,246),(456,296),(428,307)),'#F0E2BF')+p(poly((428,307),(456,296),(456,336),(428,347)),'#E2D2AA')+ln('M218 250L442 301','#B99C6C',2.4,.7)
    return svg(o)
def open_(): return box(True)
def closed(): return box(False)


def jar(cookies):
    o=shadow(300,528,140,13); d='M190 150H410V176Q458 196 458 246V476Q458 526 408 526H192Q142 526 142 476V246Q142 196 190 176Z'; o+=p(d,'#D3E8F0','fill-opacity=".6"'); random.seed(5); c=''
    if cookies:
        for y in range(500,176,-46):
            for x in range(170+(y//46%2)*30,450,62):
                x_,y_,a=x+random.uniform(-7,7),y+random.uniform(-6,6),random.uniform(-25,25); chips=''.join(el(f'{34*random.uniform(-.7,.7):.0f}',f'{27*random.uniform(-.65,.65):.0f}',5,4,'#4A2C17') for _ in range(6))
                c+=grp(el(0,4,39,31,'#8E5B2A')+el(0,0,39,31,'#D79C55')+el(-3,-3,32,24,'#E3B071')+chips,f'translate({x_:.0f} {y_:.0f}) rotate({a:.0f})')
    o+=inside(d,c)+inside(d,blur('M142 200H182V526H142Z','#6FA6BF',.45)+blur('M458 200H424V526H458Z','#6FA6BF',.45)+rc(176,236,20,220,10,'#fff','opacity=".75"')+rc(204,250,9,120,4,'#fff','opacity=".6"'))+ln(d,'#7FB0C5',6)
    if not cookies: o+=el(300,498,128,17,'#BBD9E5','opacity=".9"')+el(300,494,112,11,'#E3F1F6')
    return svg(o+el(300,150,112,20,'#C9E1EB' if cookies else '#E9F5F9','stroke="#7FB0C5" stroke-width="7"'))
def full(): return jar(True)
def empty(): return jar(False)


def white_shirt(marks):
    o=ln('M300 96V70Q300 44 322 46Q340 52 330 70','#8F979D',7)+ln('M300 92L196 146M300 92L404 146','#B98352',13)
    d,s=shirt_shape(grad([(0,'#FFFFFF'),(1,'#E9EDF2')]),'#A9B4C2'); o+=s+ln(spl([(236,122),(262,156),(300,170),(338,156),(364,122)],False),'#C9D2DC',8)+ln(d,'#C9D2DC',3)
    return svg(o+marks(d),'#CFE3EC')
def clean():
    star=lambda x,y,r:p(f'M{x} {y-r}Q{x+r*.14} {y-r*.14} {x+r} {y}Q{x+r*.14} {y+r*.14} {x} {y+r}Q{x-r*.14} {y+r*.14} {x-r} {y}Q{x-r*.14} {y-r*.14} {x} {y-r}Z','#fff','stroke="#F4BE2E" stroke-width="4" stroke-linejoin="round"')
    return white_shirt(lambda d:star(484,120,42)+star(98,428,36)+star(520,430,26)+star(110,110,24))
def dirty():
    def marks(d):
        random.seed(12); o=''
        for x,y,r,c in((246,250,50,'#7A5230'),(362,392,60,'#6B4526'),(214,430,34,'#8A6038'),(372,230,26,'#8A6038'),(120,256,28,'#7A5230'),(300,330,20,'#6B4526')):
            pts=[(x+(r*random.uniform(.68,1.2))*math.cos(a*.628),y+(r*random.uniform(.68,1.15))*math.sin(a*.628)) for a in range(10)]; o+=p(spl(pts),c,'opacity=".88"')+p(spl([(x+(u-x)*.6,y+(v-y)*.6) for u,v in pts]),'#4E3018','opacity=".35"')
            o+=''.join(el(f'{x+random.uniform(-1.8,1.8)*r:.0f}',f'{y+random.uniform(-1.8,1.8)*r:.0f}',f'{random.uniform(3,7):.0f}',f'{random.uniform(3,6):.0f}',c,'opacity=".8"') for _ in range(7))
        return inside(d,o)
    return white_shirt(marks)


def towel(is_wet):
    o=rc(0,0,600,600,0,grad([(0,'#CFE7F2'),(1,'#F1F7F6')]))+p('M0 520Q300 500 600 520V600H0Z',grad([(0,'#9CC46F'),(1,'#7BAA54')]))
    if is_wet: d=spl([(168,108,'c'),(300,116),(432,108,'c'),(430,260),(424,440,'c'),(380,456),(340,440),(300,458),(260,440),(218,456),(176,440,'c'),(170,260)]); a,b,s,k=('#4E86A8','#34647F','#2A536B','#1F4257')
    else:
        d=spl([(158,104,'c'),(300,108),(442,104,'c'),(462,250),(486,410,'c'),(420,426),(360,404),(290,424),(224,404),(178,414,'c'),(170,250)]); a,b,s,k=('#8CC4E4','#6FAED2','#FFFFFF','#4C87AC')
        o+=el(96,92,46,46,'#F9CE4B')+''.join(ln(f'M{96+62*math.cos(t*.785):.0f} {92+62*math.sin(t*.785):.0f}L{96+82*math.cos(t*.785):.0f} {92+82*math.sin(t*.785):.0f}','#F4BE2E',8) for t in range(8))
    if is_wet: o+=p(spl([(140,556),(220,534),(320,532),(430,540),(476,558),(400,578),(260,582),(160,574)]),grad([(0,'#A9D3E6'),(1,'#6FA9C6')]))+ln('M220 552q50 -10 100 -4M330 564q40 4 80 -4','#fff',4,.8)
    o+=ln('M0 92Q300 124 600 92','#8E8272',6)+p(d,grad([(0,a),(1,b)]))+inside(d,rc(100,330,420,20,0,s,'opacity=".75"')+rc(100,364,420,9,0,s,'opacity=".75"')+blur(poly((230,100),(260,100),(270,470),(222,470)),k,.4)+blur(poly((370,100),(392,100),(410,470),(360,470)),k,.4))
    if is_wet:
        o+=inside(d,blur(poly((150,400),(450,400),(450,470),(150,470)),'#173242',.6))
        drop=lambda x,y,r:p(f'M{x} {y-r*1.9}Q{x+r*1.25} {y-r*.2} {x+r} {y+r*.35}A{r} {r} 0 0 1 {x-r} {y+r*.35}Q{x-r*1.25} {y-r*.2} {x} {y-r*1.9}Z','#4F9CC4','stroke="#fff" stroke-width="2.5"')+el(x-r*.35,y+r*.2,r*.22,r*.35,'#fff')
        o+=''.join(drop(*q) for q in((196,488,12),(238,512,10),(284,486,13),(330,516,10),(368,484,12),(410,506,11),(304,540,8),(218,424,8),(350,410,8),(394,436,8)))
    for x in(194,300,406): o+=rc(x-8,82 if x!=300 else 88,16,48,5,'#E3BC62','stroke="#B98C34" stroke-width="2.5"')
    return svg(o)
def wet(): return towel(True)
def dry(): return towel(False)


# ---------- pairs that show both, with the other one faded ----------
def pencil(y, x1, x2, faded):
    a,b,d,h='#4C8AC9','#6FA9DE','#2A5F9B',34
    o=shadow((x1+x2)/2,y+h+16,(x2-x1)/2+10,8)+rc(x1,y-h,40,h*2,14,'#F0A7A0')+rc(x1+32,y-h,26,h*2,0,'#C6CCD2')+ln(f'M{x1+40} {y-h}V{y+h}M{x1+50} {y-h}V{y+h}','#8F9AA3',2.4)
    o+=rc(x1+56,y-h,x2-x1-126,h*2/3,0,b)+rc(x1+56,y-h/3,x2-x1-126,h*2/3,0,a)+rc(x1+56,y+h/3,x2-x1-126,h*2/3,0,d)
    o+=p(f'M{x2-70} {y-h}Q{x2-60} {y-h*.66} {x2-70} {y-h/3}Q{x2-58} {y} {x2-70} {y+h/3}Q{x2-60} {y+h*.66} {x2-70} {y+h}L{x2} {y}Z','#F0D2A6')+p(poly((x2-20,y-h*.286),(x2,y),(x2-20,y+h*.286)),d)
    return f'<g opacity="{.25 if faded else 1}">{o}</g>'
def lengths(long_faded): return svg(pencil(210,40,560,long_faded)+pencil(400,40,222,not long_faded))
def long(): return lengths(False)
def short(): return lengths(True)


def heights(high_faded):
    from kid import BLUE, GREEN, PURPLE, RED, YELLOW
    def tower(x,n,faded):
        w,K=112,(BLUE,YELLOW,GREEN,RED,PURPLE); o=shadow(x+w/2,532,78,9)
        for i in range(n):
            c=K[i%5]; y=528-86*(i+1); o+=rc(x+(i%2)*4-2,y,w,86,9,grad([(0,c[0]),(1,c[1])]))+rc(x+(i%2)*4+16,y+17,w-36,52,6,'none',f'stroke="{c[2]}" stroke-width="5" opacity=".5"')
        return f'<g opacity="{.25 if faded else 1}">{o}</g>'
    return svg(rc(0,0,600,600,0,'#F4EFE4')+rc(0,500,600,100,0,'#D9BC95')+tower(116,6,high_faded)+tower(372,2,not high_faded))
def high(): return heights(False)
def low(): return heights(True)


def weather(is_hot):
    """The same child in the sun and in the snow."""
    from kid import BLUE, Body, RED, YELLOW, arm, bare_arm, grip, head, look
    b=Body((112,232),0,41); H=b.at(b.n+58); random.seed(7)
    if is_hot:
        C=YELLOW; bg=rc(0,0,600,600,0,grad([(0,'#FFE08A'),(1,'#FFF4D6')]))+el(500,96,66,66,'#FDB52B')+''.join(ln(f'M{500+84*math.cos(t*.524):.0f} {96+84*math.sin(t*.524):.0f}L{500+116*math.cos(t*.524):.0f} {96+116*math.sin(t*.524):.0f}','#F79A1E',12) for t in range(12))
        drop=lambda x,y,r:p(f'M{x} {y-r*1.9}Q{x+r*1.25} {y-r*.2} {x+r} {y+r*.35}A{r} {r} 0 0 1 {x-r} {y+r*.35}Q{x-r*1.25} {y-r*.2} {x} {y-r*1.9}Z','#5DB0DC','stroke="#fff" stroke-width="1.2"')
        red=''.join(el(H[0]+m*28,H[1]+24,14,10,'#EE6A4E','opacity=".5"') for m in(-1,1)); fan=grp(p(spl([(-34,-44),(0,-58),(34,-44),(38,-8),(20,16),(-20,16),(-38,-8)]),RED[0])+rc(-4,14,8,34,3,'#B98352')+ln('M-22 -36L-12 10M0 -46V12M22 -36L12 10','#fff',2.4,.7),'translate(192 92) rotate(16) scale(.8)'); back,front=grip(183,123,16,1,.84)
        body=b.neck()+b.shirt(C)+head(*H,1,4,0,'short','open')+red+arm(b.at(104,-34),100,94,C)[0]+''.join(drop(*q) for q in((82,28,4.6),(140,24,4.2),(70,70,4.4),(160,66,4),(96,14,3.6)))+bare_arm(b.at(104,34),(192,134),C,1,54,48)+back+fan+front+ln('M224 50q8 8 6 20M150 96q-6 -8 -4 -18','#8FA9B8',3)
    else:
        C=BLUE; flake=lambda x,y,r:grp(''.join(ln(f'M0 0L{r*math.cos(a):.1f} {r*math.sin(a):.1f}M{r*.6*math.cos(a):.1f} {r*.6*math.sin(a):.1f}L{r*.85*math.cos(a+.4):.1f} {r*.85*math.sin(a+.4):.1f}M{r*.6*math.cos(a):.1f} {r*.6*math.sin(a):.1f}L{r*.85*math.cos(a-.4):.1f} {r*.85*math.sin(a-.4):.1f}','#fff',max(2.4,r*.13)) for a in(i*1.0472 for i in range(6))),f'translate({x} {y})')
        bg=rc(0,0,600,600,0,grad([(0,'#7FA6C9'),(1,'#C9DDEB')]))+''.join(flake(*q) for q in((70,90,34),(170,40,20),(520,80,36),(430,40,20),(60,260,22),(545,240,26),(90,420,26),(540,400,22),(30,540,18),(566,540,20)))
        cap=p(spl([(-57,-18,'c'),(-56,-48),(-34,-78),(0,-88),(34,-78),(56,-48),(57,-18,'c'),(0,-26)]),grad([(0,RED[0]),(1,RED[1])]))+''.join(ln(f'M{x} -28Q{x*.8:.0f} -62 {x*.3:.0f} -84',RED[2],2.6,.45) for x in(-40,-20,0,20,40))+rc(-62,-34,124,24,11,'#fff','stroke="#D5DDE4" stroke-width="2"')+el(0,-92,15,15,'#fff','stroke="#D5DDE4" stroke-width="2"')
        scarf=p(spl([(78,104),(112,116),(146,104),(152,122),(134,136),(112,139),(90,136),(72,122)]),RED[0])+p(poly((74,124),(94,130),(88,164),(66,160)),RED[1])+ln('M72 138l18 4M70 150l18 4','#fff',4,.8)
        teeth=rc(H[0]-14,H[1]+30,28,11,5,'#fff','stroke="#A65B4C" stroke-width="2.4"')+ln(f'M{H[0]-7} {H[1]+31}v9M{H[0]} {H[1]+31}v9M{H[0]+7} {H[1]+31}v9M{H[0]-13} {H[1]+35.5}h26','#A65B4C',1.4,.7)
        def sleeve(P,c,m):
            (x,y)=P[2]; return p(limb([(*P[0],19),(*P[1],17),(x,y,14)]),c)+p(limb([(x+m*14,y,11),(x+m*30,y-3,11)]),RED[0])+p(limb([(x+m*16,y-8,5),(x+m*22,y-17,5)]),RED[0])+rc(x-6,y-16,13,32,6,'#fff')
        arms=ln('M112 128V244',C[2],4,.7)+sleeve(((148,130),(166,186),(104,204)),C[1],-1)+sleeve(((76,130),(58,182),(124,176)),C[0],1)
        shake=ln('M30 58q-8 10 0 20q8 10 0 20M194 58q8 10 0 20q-8 10 0 20','#fff',4.4); body=shake+b.neck()+b.shirt(C)+head(*H,1,-3,0,'short','')+el(H[0],H[1]+18,7,5,'#E2604E','opacity=".55"')+grp(cap,f'translate({H[0]} {H[1]}) rotate(-3)')+teeth+arms+scarf
    return svg(look('tan',bg+grp(body,'translate(64.8 95) scale(2.1)' if is_hot else 'translate(76 118) scale(2)')))
def hot(): return weather(True)
def cold(): return weather(False)


def seesaw(heavy_faded):
    f=lambda d,faded:f'<g opacity="{.25 if faded else 1}">{d}</g>'; t=-13; end=lambda q:(300+q*math.cos(math.radians(t)),392+q*math.sin(math.radians(t)))
    a,b=end(-182),end(182); base=p(poly((300,398),(244,540),(356,540)),grad([(0,'#E0665A'),(1,'#B23E36')]))
    plank=grp(rc(-262,-13,524,26,12,grad([(0,'#D9A566'),(1,'#A97438')])),f'translate(300 392) rotate({t})')+el(300,392,13,13,'#F4C95D','stroke="#A87A1E" stroke-width="3"')
    R=spl([(-92,-6),(-84,-70),(-40,-122),(24,-128),(76,-94),(96,-36),(88,-2),(0,2)]); rock=grp(p(R,grad([(0,'#B4BBC1'),(1,'#747E87')]))+inside(R,p(spl([(-70,-70),(-36,-112),(18,-116),(-10,-76),(-40,-50)]),'#D6DBDF','opacity=".8"')+p(spl([(30,-40),(90,-80),(110,0),(20,10)]),'#59636D','opacity=".45"'))+ln('M-6 -70L18 -48L10 -20M46 -84L58 -60','#59636D',5,.7),f'translate({a[0]:.0f} {a[1]-12:.0f}) rotate({t})')
    q=spl([(-86,-16,'c'),(-40,-52),(28,-62),(92,-40,'c'),(40,-8),(-30,2)]); feather=grp(p(q,grad([(0,'#8CC4E4'),(1,'#4C87AC')]))+inside(q,''.join(ln(f'M{x} {-20-(x+86)*.14:.0f}l22 -34M{x} {-20-(x+86)*.14:.0f}l30 24','#fff',3,.55) for x in range(-70,90,17)))+ln('M-112 -4Q-20 -32 92 -40','#fff',6)+ln('M-112 -4Q-20 -32 92 -40','#33617E',2.4),f'translate({b[0]:.0f} {b[1]-10:.0f}) rotate({t})')
    return svg(rc(0,0,600,600,0,'#EAF2F6')+rc(0,520,600,80,0,'#A9CB84')+shadow(300,548,120,9)+base+plank+f(rock,heavy_faded)+f(feather,not heavy_faded))
def heavy(): return seesaw(False)
def light(): return seesaw(True)


def hare(x, y, s):
    A,D,L='#B98D66','#8A6240','#F1E3D0'; g=lambda:grad([(0,'#CBA27C'),(1,'#A87A53')])
    o=p(limb([(88,-86,22),(128,-60,13),(176,-50,9)]),D)+p(limb([(-70,-78,26),(-116,-44,15),(-160,-20,10)]),D)
    o+=el(-112,-112,20,18,L)+p(spl([(-110,-104),(-74,-146),(-8,-150),(60,-146),(108,-140),(116,-100),(70,-70),(0,-66),(-66,-62),(-104,-74)]),g())+p(spl([(-20,-74),(60,-84),(100,-104),(84,-74),(20,-60)]),L,'opacity=".9"')
    o+=p(limb([(-62,-98,36),(-90,-50,20),(-146,-52,11),(-178,-68,9)]),g())+p(limb([(90,-98,22),(146,-86,13),(200,-94,9)]),g())
    o+=p(limb([(118,-176,12),(84,-214,17),(38,-232,9)]),D)+p(limb([(128,-178,12),(104,-226,18),(66,-256,9)]),g())+p(limb([(124,-184,5),(103,-222,8),(76,-246,4)]),'#E8B9A8')
    h=spl([(88,-150),(108,-186),(148,-190),(182,-164),(196,-140),(180,-120),(136,-112),(100,-120)]); o+=p(h,g())+p(spl([(140,-122),(170,-138),(196,-138),(182,-120),(150,-113)]),L)+el(150,-158,7,8.4,'#2B211D')+el(152.5,-161,2.6,2.6,'#fff')+el(194,-142,7,5.6,'#7A3E32')+ln('M190 -134Q182 -124 170 -128',D,3)
    return grp(o,f'translate({x} {y}) scale({s})')
def turtle(x, y, s):
    # Lighter than the grass, or its head gets lost there.
    G,D='#C5D96B','#8FA83C'
    o=''.join(p(limb([(q,-40,20),(q+6,-6,17)]),c) for q,c in((-66,D),(58,D)))+p(limb([(82,-54,20),(122,-78,19),(146,-92,17)]),G)+el(156,-98,30,25,G)+el(166,-104,5.4,6.4,'#2B211D')+el(168,-106,2,2,'#fff')+ln('M172 -86Q164 -78 154 -82',D,3.4)+p(limb([(-92,-36,10),(-124,-24,3)]),G)
    S=spl([(-104,-40,'c'),(-96,-96),(-44,-142),(16,-144),(72,-104),(92,-40,'c'),(0,-30)]); o+=p(S,grad([(0,'#C08A54'),(1,'#7E5128')]))+inside(S,''.join(ln(q,'#5E3B1C',6,.55) for q in('M-40 -150L-54 -96L-20 -34','M-54 -96L-110 -80','M24 -150L32 -96L10 -34','M32 -96L100 -80','M-54 -96L32 -96')))+rc(-110,-48,208,17,8,'#E3BC88')
    o+=''.join(p(limb([(q,-34,21),(q+5,0,18)]),G)+''.join(ln(f'M{q-4+i*9} 12v-7',D,2.6,.6) for i in range(3)) for q in(-44,40))
    return grp(o,f'translate({x} {y}) scale({s})')
def track(hare_faded):
    f=lambda d,faded:f'<g opacity="{.38 if faded else 1}">{d}</g>'
    o=rc(0,0,600,600,0,grad([(0,'#CFE7F2'),(1,'#F4F8F5')]))+p('M0 250Q300 236 600 250V600H0Z',grad([(0,'#9CC46F'),(1,'#7BAA54')]))+p('M0 272Q300 262 600 272V330Q300 320 0 330Z','#E4D3B0')+p('M0 500Q300 490 600 500V566Q300 556 0 566Z','#E4D3B0')
    return svg(o+f(''.join(ln(q,'#fff',9,.95) for q in('M24 146H132','M10 196H112','M36 244H120'))+shadow(340,300,170,9)+hare(336,302,1.02),hare_faded)+f(shadow(214,536,150,10)+turtle(206,528,1.12),not hare_faded))
def fast(): return track(False)
def slow(): return track(True)
