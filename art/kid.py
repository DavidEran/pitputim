"""A child facing the viewer or turned a little, posed by joint angles (0 is right, 90 is down)."""
from lib import *

LOOKS = {  # what replaces the default skin, shadow, outline, hair, dark hair, light hair, cheek, lip, lip, mouth line, nail
    'brown': {},
    'dark-hair': {'#5A3A25': '#3A2A22', '#3F2717': '#241813', '#80573A': '#5C4536'},
    'tan': {'#F0C3A0': '#CE9468', '#DDA07A': '#B27850', '#B9775A': '#845336', '#5A3A25': '#2A2220', '#3F2717': '#161110', '#80573A': '#4A3E3A', '#E58F78': '#BC6A50', '#CF8673': '#A8604E', '#D9937F': '#B26C58', '#A65B4C': '#7A3E32', '#F9DDC8': '#E2B794'},
    'deep': {'#F0C3A0': '#97633F', '#DDA07A': '#7B4C2E', '#B9775A': '#4F2E1C', '#5A3A25': '#2A2321', '#3F2717': '#120E0D', '#80573A': '#463B37', '#E58F78': '#8A4630', '#CF8673': '#7C4436', '#D9937F': '#87503F', '#A65B4C': '#4F2420', '#F9DDC8': '#BF8C69'},
    'fair': {'#F0C3A0': '#F6D3B6', '#DDA07A': '#E5B08C', '#B9775A': '#C48A68', '#5A3A25': '#C08335', '#3F2717': '#94601F', '#80573A': '#E3B463'},
}
# The other form of a verb is drawn with another child: other hair, skin and hair color.
other = {'hair': None}
NEXT_LOOK = {'brown': 'tan', 'tan': 'fair', 'fair': 'dark-hair', 'dark-hair': 'deep', 'deep': 'brown'}
def look(name, body):
    """Gives the child in `body` other skin and hair colors."""
    recolor.update(LOOKS[NEXT_LOOK[name] if other['hair'] else name]); return body

BLUE, NAVY, RED, GREEN, YELLOW, PURPLE, TEAL, GREY = ('#6A9ACC','#3C6EA3','#2C5684'),('#4C73A8','#33557F','#274468'),('#E0665A','#B23E36','#8E2E28'),('#6DB37C','#3B8450','#255C36'),('#F4C95D','#DDA63A','#A87A1E'),('#A98BC9','#7E5FA6','#5B4180'),('#6DB0A6','#3E857A','#2A5F57'),('#A3ACB5','#79838D','#58616A')

def step(a,length,angle): t=math.radians(angle); return a[0]+length*math.cos(t),a[1]+length*math.sin(t)
def tube(C):
    """A limb with flat ends, for sleeves and trouser legs."""
    n=len(C); L=[];R=[]
    for i,(x,y,r) in enumerate(C):
        a,b=C[max(0,i-1)],C[min(n-1,i+1)]; t=math.atan2(b[1]-a[1],b[0]-a[0]); L.append((x+r*math.sin(t),y-r*math.cos(t))); R.append((x-r*math.sin(t),y+r*math.cos(t)))
    f=lambda P:[(*P[0],'c')]+P[1:-1]+[(*P[-1],'c')]
    return spl(f(L)+f(R[::-1]))
def bend(a,j,b,ra,rj,rb):
    m=lambda u,v,t:u+(v-u)*t
    return [(*a,ra),(m(a[0],j[0],.6),m(a[1],j[1],.6),m(ra,rj,.6)),(m(a[0],j[0],.94)*.9+b[0]*.1*.5+j[0]*.05,m(a[1],j[1],.94)*.9+b[1]*.1*.5+j[1]*.05,rj),(m(j[0],b[0],.4),m(j[1],b[1],.4),m(rj,rb,.35)),(*b,rb)]

def head(x,y,s=1,rot=0,yaw=0,hair='short',mouth='smile',eyes='open',swing=0,brow=''):
    hair=other['hair'] or hair; dx=yaw*13; g=grad([(0,HL),(.5,HR),(1,HD)]); o=''
    strand=lambda *q:ln(spl(list(q),False),HD,2,.4)
    if hair=='pigtails':
        for m in(-1,1):
            d=limb([(m*44,-26,11),(m*66,-22,17),(m*78,8,17),(m*80,38,11),(m*76,56,3)]); o+=grp(p(d,g)+strand((m*56,-26),(m*74,4),(m*78,46))+strand((m*50,-20),(m*66,8),(m*74,40))+el(m*49,-25,7,10,'#D0483E'),f'rotate({swing if m<0 else swing*.5} {m*46} -26)')
    # High bunches stay visible when the face is half covered.
    if hair=='bunches':
        for m in(-1,1):
            d=limb([(m*24,-58,9),(m*38,-84,15),(m*50,-106,12),(m*56,-122,3)]); o+=p(d,g)+strand((m*28,-64),(m*44,-92),(m*53,-114))+el(m*27,-62,9,7,'#D0483E')
    if hair=='long': d=spl([(0,-70),(44,-56),(60,-10),(62,44),(50,78),(20,70),(-20,70),(-50,78),(-62,44),(-60,-10),(-44,-56)]); o+=p(d,HD)+inside(d,''.join(strand((m*q,-30),(m*(q+4),30),(m*(q-2),76)) for m in(-1,1) for q in(48,54)))
    if hair=='pony':
        d=limb([(-38,-40,13),(-66,-46,19),(-94,-24,18),(-110,10,10),(-114,28,3)]); o+=grp(p(d,g)+strand((-46,-48),(-80,-42),(-108,14))+strand((-46,-36),(-76,-26),(-104,14))+el(-43,-42,8,11,'#D0483E'),f'rotate({swing} -40 -42)')
    for m in(-1,1):
        if m*yaw>.35: continue
        o+=el(m*48-dx*.35,6,8.5,13,SK)+ln(f'M{m*50-dx*.35-2:.1f} 0q{m*3} 6 {-m*2} 12',SO,2,.6)
    f=spl([(dx*.7,60),(23+dx*.5,52),(41,31),(47,2),(46,-26),(30,-54),(0,-62),(-30,-54),(-46,-26),(-47,2),(-41,31),(-23+dx*.5,52)]); o+=p(f,SK)
    o+=inside(f,p(spl([(-60,-70),(60,-70),(52,-24),(20,-32),(-20,-32),(-52,-24)]),SD,'opacity=".55" filter="url(#sm)"'))+''.join(el(m*28+dx,24,9,6,'#E58F78','opacity=".38"') for m in(-1,1))
    for m in(-1,1):
        ex=m*19+dx-(yaw*3 if m*yaw>0 else 0)
        if eyes=='open': o+=el(f'{ex:.1f}',3,4.6,5.8,'#2A1810')+el(f'{ex+1.5:.1f}',.8,1.6,1.9,'#fff')+ln(f'M{ex-7:.1f} -2.500Q{ex:.1f} -8 {ex+7:.1f} -2.500',HD,2.2)
        elif eyes=='down': o+=ln(f'M{ex-7:.1f} 2Q{ex:.1f} 8 {ex+7:.1f} 2',HD,2.8)+ln(f'M{ex-4:.1f} 6l-1.500 3M{ex:.1f} 6.500v3.500M{ex+4:.1f} 6l1.500 3',HD,1.4)
        elif eyes=='happy': o+=ln(f'M{ex-7:.1f} 4Q{ex:.1f} -5 {ex+7:.1f} 4',HD,3)
        elif eyes=='cry': o+=ln(f'M{ex-8:.1f} 1Q{ex:.1f} 9 {ex+8:.1f} 1',HD,3)
        elif eyes=='wide': o+=el(f'{ex:.1f}',2,9,10.5,'#fff',f'stroke="{HD}" stroke-width="2"')+el(f'{ex:.1f}',2.5,4.4,5.2,'#2A1810')+el(f'{ex+1.5:.1f}',.6,1.5,1.8,'#fff')
        elif eyes=='tired': o+=el(f'{ex:.1f}',5,4.4,4,'#2A1810')+ln(f'M{ex-8:.1f} 2.500Q{ex:.1f} .500 {ex+8:.1f} 2.500',HD,3.4)+ln(f'M{ex-6:.1f} 13Q{ex:.1f} 16 {ex+6:.1f} 13',SO,2,.5)
        u,v=ex-m*8,ex+m*8  # the inner and the outer end of the brow
        if brow=='angry': o+=ln(f'M{u:.1f} -7L{v:.1f} -16',HR,4.4)
        elif brow=='sad': o+=ln(f'M{u:.1f} -19Q{ex:.1f} -17 {v:.1f} -11',HR,3.4,.9)
        elif brow=='up': o+=ln(f'M{u:.1f} -21Q{ex:.1f} -27 {v:.1f} -20',HR,3.4,.9)
        elif eyes=='cry': o+=ln(f'M{ex-8:.1f} {-13-(m<0)*0+(m>0)*-6}Q{ex:.1f} -17 {ex+8:.1f} {-13+(m<0)*-6}',HR,3.4,.9)
        else: o+=ln(f'M{ex-8:.1f} {-14+(m<0)*1}Q{ex:.1f} -19 {ex+8:.1f} {-14+(m>0)*1}',HR,3.2,.9)
    n=dx*1.45; o+=ln(f'M{n-4:.1f} 17Q{n:.1f} 21.500 {n+4:.1f} 17',SO,2.4,.85); k=dx*1.12
    if mouth=='smile': o+=ln(f'M{k-13:.1f} 32Q{k:.1f} 43 {k+13:.1f} 32','#A65B4C',3)
    if mouth=='open':
        d=spl([(k-16,30,'c'),(k,33),(k+16,30,'c'),(k+11,43),(k,48),(k-11,43)]); o+=p(d,'#7A2A24')+inside(d,rc(k-18,26,36,10,0,'#fff')+el(k,48,9,6,'#DB7F72'))
    if mouth=='laugh':
        d=spl([(k-22,24,'c'),(k,28),(k+22,24,'c'),(k+16,43),(k,52),(k-16,43)]); o+=p(d,'#7A2A24')+inside(d,rc(k-24,18,48,15,0,'#fff')+el(k,52,13,9,'#DB7F72'))
    if mouth=='cry':
        d=spl([(k-17,46,'c'),(k-11,33),(k,29),(k+11,33),(k+17,46,'c'),(k,42)]); o+=p(d,'#7A2A24')+inside(d,rc(k-18,26,36,8,0,'#fff'))
        for m in(-1,1): o+=''.join(ln(f'M{m*22} 10Q{m*31} 24 {m*29} 42Q{m*28} 52 {m*31} 60',c,w) for c,w in(('#fff',9.5),('#6FB7DE',6.5)))
    if mouth=='sad': o+=ln(f'M{k-12:.1f} 43Q{k:.1f} 31 {k+12:.1f} 43','#A65B4C',3.4)
    if mouth=='flat': o+=ln(f'M{k-10:.1f} 38Q{k:.1f} 36 {k+10:.1f} 39','#A65B4C',3.4)
    if mouth in('o','yawn'): a,b=(7.5,9.5) if mouth=='o' else (12,15); o+=el(f'{k:.1f}',40,a,b,'#7A2A24')+(el(f'{k:.1f}',49,8,5,'#DB7F72') if mouth=='yawn' else '')
    if mouth=='grit':
        d=spl([(k-16,42,'c'),(k-12,33),(k,31),(k+12,33),(k+16,42,'c'),(k,40)]); o+=p(d,'#fff')+inside(d,''.join(ln(f'M{k+q} 28V46','#CBD4DA',1.1) for q in range(-12,15,6)))+ln(d,'#A65B4C',2.6)
    if mouth=='blow': o+=el(f'{k:.1f}',37,5.5,6,'#A65B4C')+el(f'{k:.1f}',37,2.6,3,'#7A2A24')
    if mouth=='straw': o+=el(k,36,5.5,5,'#A65B4C')
    if mouth=='teeth':
        d=spl([(k-19,28,'c'),(k,30),(k+19,28,'c'),(k+14,42),(k,46),(k-14,42)]); o+=p(d,'#fff')+inside(d,ln(f'M{k-20} 37H{k+20}','#B9C4CC',1.6)+''.join(ln(f'M{k+q} 27V47','#CBD4DA',1.1) for q in range(-15,18,6)))+ln(d,'#A65B4C',2.6)
    q=dx*.55
    if hair=='short': h=[(-48,8),(-55,-22),(-44,-56),(-10,-76),(30,-72),(52,-46),(55,-18),(48,8,'c'),(44,-14),(36+q,-32),(14+q,-30),(-6+q,-38),(-22+q,-28),(-38,-24),(-44,-10)]
    else: h=[(-49,12),(-55,-20),(-44,-56),(-10,-75),(28,-72),(51,-48),(55,-18),(49,12,'c'),(43,-12),(30+q,-32),(4+q,-48),(-20+q,-34),(-39,-20),(-44,-6)]
    d=spl(h); o+=p(d,g)+inside(d,''.join(strand((-2+i*2,-76),(-26+i*8,-52),(-46+i*13,-16)) for i in range(8)))
    return grp(o,f'translate({x:.1f} {y:.1f}) rotate({rot}) scale({s})')

def hand(x,y,ang,kind='open',flip=1):
    if kind=='point': o=p(limb([(8,-6,5.4),(22,-7,4.8),(35,-7,3.8)]),SK)+el(6,0,12.5,12,SK)+''.join(ln(f'M{12} {q}Q19 {q-1} 17 {q+4}',SO,1.7,.6) for q in(-1,4))
    elif kind=='fist': o=el(6,0,12.5,12,SK)+''.join(ln(f'M{12} {q}Q19 {q-1} 17 {q+4}',SO,1.7,.6) for q in(-8,-2.5,3))+ln('M2 -11Q10 -13 12 -6',SO,1.7,.6)
    else:
        o=''.join(p(limb([(8,q*.7,4.4),(18,q*1.25,4.1),(27-abs(q)*.35,q*1.75,3.4)]),SK) for q in(-7.5,-2.5,2.5,7.5))+p(limb([(2,-6,4.6),(9,-15,4),(14,-20,3.2)]),SK)+el(5,0,10.5,10.5,SK)
    return grp(o,f'translate({x:.1f} {y:.1f}) rotate({ang:.0f}) scale(1 {flip})')
def arm(s,a1,a2,cloth,kind='open',flip=1,l1=58,l2=54,hang=None,back=False,bare=False):
    e=step(s,l1,a1); w=step(e,l2,a2); sk=SD if back else SK; c=cloth[1] if back else cloth[0]
    m=step(s,l1*.72,a1); return p(limb(bend(s,e,w,14,11.5,8.5)),sk)+hand(*step(w,3,a2),a2 if hang is None else hang,kind,flip)+('' if bare else el(f'{s[0]:.1f}',f'{s[1]:.1f}',19,19,c)+p(tube([(*s,19),(*step(s,l1*.4,a1),18),(*m,17.5)]),c)+ln(p_edge(m,a1,17.5),cloth[2],2.4,.5)), w
def aim(s,target,side=1,l1=58,l2=54):
    """The two angles that bring the wrist to `target`; `side` picks which way the elbow bends."""
    dx,dy=target[0]-s[0],target[1]-s[1]; d=max(abs(l1-l2)+1,min(math.hypot(dx,dy),l1+l2-.5)); t=math.atan2(dy,dx)+side*math.acos((l1*l1+d*d-l2*l2)/(2*l1*d)); e=s[0]+l1*math.cos(t),s[1]+l1*math.sin(t)
    return math.degrees(t),math.degrees(math.atan2(s[1]+d*math.sin(math.atan2(dy,dx))-e[1],s[0]+d*math.cos(math.atan2(dy,dx))-e[0]))
def reach(s,target,cloth,side=1,kind='open',l1=58,l2=54,**k): a=aim(s,target,side,l1,l2); return arm(s,*a,cloth,kind,l1=l1,l2=l2,**k)[0]
def p_edge(m,a,r): t=math.radians(a); return f'M{m[0]+r*math.sin(t):.1f} {m[1]-r*math.cos(t):.1f}L{m[0]-r*math.sin(t):.1f} {m[1]+r*math.cos(t):.1f}'
def side_shoe(a,toe,c,flip=1):
    """toe: the direction the toes point."""
    return grp(p(spl([(-17,-12),(0,-15),(14,-8),(32,1),(38,11),(34,16),(-17,16),(-20,4)]),c)+rc(-20,12,58,7,3.5,'#fff')+ln('M7 -8l9 -4M15 -4l8 -4','#fff',2.6),f'translate({a[0]:.1f} {a[1]:.1f}) rotate({toe:.0f}) scale(1 {flip})')
def leg(h,a1,a2,cloth,shoe_c,toe,flip=1,l1=92,l2=86,shorts=False,back=False):
    k=step(h,l1,a1); a=step(k,l2,a2); c=cloth[1] if back else cloth[0]; sk=SD if back else SK; b=bend(h,k,a,23,15.5,10.5)
    if shorts: o=p(limb(b),sk)+p(tube([(*h,25),(*step(h,l1*.4,a1),24),(*step(h,l1*.74,a1),23)]),c)+p(tube([(*step(a,-14,a2),12),(*a,12)]),'#fff')
    else: o=p(tube([(x,y,r+2) for x,y,r in b]),c)
    return o+side_shoe(step(a,6,a2),toe,shoe_c,flip)
def front_shoe(x,y,c): return p(spl([(x-15,y-8),(x-8,y-15),(x+8,y-15),(x+15,y-8),(x+19,y+8),(x+15,y+15),(x-15,y+15),(x-19,y+8)]),c)+rc(x-20,y+10,40,8,4,'#fff')+ln(f'M{x-7} {y-9}H{x+7}M{x-8} {y-3}H{x+8}','#fff',2.6)
class Body:
    """A torso from the hips up. `at(h, x)` is a point h above the hips and x to the right, along the lean."""
    def __init__(b,P,lean=0,w=40,length=122): b.P,b.t,b.w,b.n=P,math.radians(lean),w,length
    def at(b,h,x=0): return b.P[0]+h*math.sin(b.t)+x*math.cos(b.t),b.P[1]-h*math.cos(b.t)+x*math.sin(b.t)
    def neck(b): return p(limb([(*b.at(b.n-6),15),(*b.at(b.n+16),14)]),SD)
    def shirt(b,c):
        n,w,a=b.n,b.w,b.at
        d=spl([(*a(n,-15),'c'),a(n-6,-w*.8),a(n-22,-w-2),a(n*.5,-w*.88),(*a(-10,-w*.94),'c'),(*a(-10,w*.94),'c'),a(n*.5,w*.88),a(n-22,w+2),a(n-6,w*.8),(*a(n,15),'c'),a(n-9,0)])
        return p(d,c[0])+inside(d,blur(poly(a(-20,-w-8),a(n*.7,-w-8),a(n*.6,-w*.55),a(-20,-w*.5)),c[2],.28))+ln(spl([a(n+1,-16),a(n-9,0),a(n+1,16)],False),c[2],4,.7)
    def hips(b,c): w=b.w; return p(spl([(*b.at(8,-w*.84),'c'),(*b.at(8,w*.84),'c'),b.at(-16,w*.78),b.at(-26,0),b.at(-16,-w*.78)]),c[0])
