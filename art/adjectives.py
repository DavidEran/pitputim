from lib import *
from nouns import shirt_shape


def teddy(x, y, s, faded=False):
    """A teddy bear standing on (x, y), 400 high at s=1."""
    A,D='#B9824E','#7E5128'; f=lambda:grad([(0,'#CB9560'),(1,'#A06C3B')]); L='#E9CFA6'
    o=''.join(el(m*66,-46,50,44,f())+el(m*70,-38,28,26,L) for m in(-1,1))
    o+=''.join(p(limb([(m*74,-214,28),(m*116,-160,29),(m*126,-116,27)]),f()) for m in(-1,1))
    o+=el(0,-138,94,108,f())+el(0,-126,60,72,L)+ln('M0 -196V-60',D,2.6,.35)
    o+=''.join(el(m*66,-362,31,31,f())+el(m*66,-360,17,17,L) for m in(-1,1))+el(0,-300,90,80,f())+el(0,-272,40,31,L)
    o+=el(0,-288,14,10,'#2B211D')+ln('M0 -278V-264M0 -264Q-14 -252 -24 -262M0 -264Q14 -252 24 -262','#5B3A20',4)+''.join(el(m*36,-312,8.5,9.5,'#2B211D')+el(m*36+3,-315,2.8,2.8,'#fff') for m in(-1,1))
    o+=p('M0 -222L-46 -246V-198ZM0 -222L46 -246V-198Z','#C4483E','stroke="#C4483E" stroke-width="8" stroke-linejoin="round"')+el(0,-222,12,13,'#96302A')
    return f'<g opacity="{.25 if faded else 1}">'+grp(el(0,-2,120,9,'#3b2f25','opacity=".16" filter="url(#soft)"')+o,f'translate({x} {y}) scale({s})')+'</g>'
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
