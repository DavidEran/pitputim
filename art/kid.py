"""A child facing the viewer or turned a little, posed by joint angles (0 is right, 90 is down)."""
from lib import *

LOOKS = {  # what replaces the default skin, shadow, outline, hair, dark hair, light hair, cheek, lip, lip, mouth line, nail
    'brown': {},
    'dark-hair': {'#5A3A25': '#3A2A22', '#3F2717': '#241813', '#80573A': '#5C4536'},
    'tan': {'#F0C3A0': '#CE9468', '#DDA07A': '#B27850', '#B9775A': '#845336', '#5A3A25': '#2A2220', '#3F2717': '#161110', '#80573A': '#4A3E3A', '#E58F78': '#BC6A50', '#CF8673': '#A8604E', '#D9937F': '#B26C58', '#A65B4C': '#7A3E32', '#F9DDC8': '#E2B794'},
    'deep': {'#F0C3A0': '#97633F', '#DDA07A': '#7B4C2E', '#B9775A': '#4F2E1C', '#5A3A25': '#2A2321', '#3F2717': '#120E0D', '#80573A': '#463B37', '#E58F78': '#8A4630', '#CF8673': '#7C4436', '#D9937F': '#87503F', '#A65B4C': '#4F2420', '#F9DDC8': '#BF8C69'},
    'old': {'#5A3A25': '#B4BAC0', '#3F2717': '#868E95', '#80573A': '#DADEE1'},
    'fair': {'#F0C3A0': '#F6D3B6', '#DDA07A': '#E5B08C', '#B9775A': '#C48A68', '#5A3A25': '#C08335', '#3F2717': '#94601F', '#80573A': '#E3B463'},
}
# The other form of a verb is drawn with another child: other hair, skin and hair color.
other = {'hair': None}
# The hair of everybody in the picture, so that draw.py can tell a boy from a girl.
drawn = []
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
def bone(a,ra,b,rb):
    """A tapered bone between two circles, with round ends. Two of them that share a circle make a joint that doesn't swell."""
    d=math.dist(a[:2],b[:2])
    if d<=abs(ra-rb): x,y,r=(*a[:2],ra) if ra>rb else (*b[:2],rb); return 'M'+'L'.join(f'{x+r*math.cos(t*.3142):.1f} {y+r*math.sin(t*.3142):.1f}' for t in range(20))+'Z'
    t=math.atan2(b[1]-a[1],b[0]-a[0]); f=math.acos((ra-rb)/d); n=10
    A=[(a[0]+ra*math.cos(t+f+(2*math.pi-2*f)*i/n),a[1]+ra*math.sin(t+f+(2*math.pi-2*f)*i/n)) for i in range(n+1)]; B=[(b[0]+rb*math.cos(t-f+2*f*i/n),b[1]+rb*math.sin(t-f+2*f*i/n)) for i in range(n+1)]
    return 'M'+'L'.join(f'{x:.1f} {y:.1f}' for x,y in A+B)+'Z'
def bones(a,j,b,ra,rj,rb): return bone(a,ra,j,rj)+bone(j,rj,b,rb)
def bend(a,j,b,ra,rj,rb):
    m=lambda u,v,t:u+(v-u)*t
    return [(*a,ra),(m(a[0],j[0],.6),m(a[1],j[1],.6),m(ra,rj,.6)),(m(a[0],j[0],.94)*.9+b[0]*.1*.5+j[0]*.05,m(a[1],j[1],.94)*.9+b[1]*.1*.5+j[1]*.05,rj),(m(j[0],b[0],.4),m(j[1],b[1],.4),m(rj,rb,.35)),(*b,rb)]

def head(x,y,s=1,rot=0,yaw=0,hair='short',mouth='smile',eyes='open',swing=0,brow=''):
    hair=other['hair'] or hair; drawn.append(hair); dx=yaw*13; g=grad([(0,HL),(.5,HR),(1,HD)]); o=behind=''; T=f'translate({x:.1f} {y:.1f}) rotate({rot}) scale({s})'
    strand=lambda *q:ln(spl(list(q),False),HD,2,.4)
    if hair=='pigtails':
        for m in(-1,1):
            d=limb([(m*44,-26,11),(m*66,-22,17),(m*78,8,17),(m*80,38,11),(m*76,56,3)]); o+=grp(p(d,g)+strand((m*56,-26),(m*74,4),(m*78,46))+strand((m*50,-20),(m*66,8),(m*74,40))+el(m*49,-25,7,10,'#D0483E'),f'rotate({swing if m<0 else swing*.5} {m*46} -26)')
    # High bunches stay visible when the face is half covered.
    if hair=='bunches':
        for m in(-1,1):
            d=limb([(m*24,-58,9),(m*38,-84,15),(m*50,-106,12),(m*56,-122,3)]); o+=p(d,g)+strand((m*28,-64),(m*44,-92),(m*53,-114))+el(m*27,-62,9,7,'#D0483E')
    if hair=='long': d=spl([(0,-70),(44,-56),(60,-10),(62,44),(50,78),(20,70),(-20,70),(-50,78),(-62,44),(-60,-10),(-44,-56)]); behind=p(d,HD)+inside(d,''.join(strand((m*q,-30),(m*(q+4),30),(m*(q-2),76)) for m in(-1,1) for q in(48,54)))
    if hair=='pony':
        d=limb([(-38,-40,13),(-66,-46,19),(-94,-24,18),(-110,10,10),(-114,28,3)]); o+=grp(p(d,g)+strand((-46,-48),(-80,-42),(-108,14))+strand((-46,-36),(-76,-26),(-104,14))+el(-43,-42,8,11,'#D0483E'),f'rotate({swing} -40 -42)')
    if hair=='bun': o+=el(2,-86,29,25,g)+strand((-20,-84),(0,-102),(22,-92))+strand((-16,-76),(4,-88),(24,-78))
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
    if hair=='curl': return grp(o+ln('M-10 -60Q-16 -84 4 -84Q22 -82 16 -66Q10 -56 2 -66',HR,7)+ln('M14 -60Q30 -66 32 -76',HR,5),T)
    if hair=='bald': return grp(o+''.join(p(spl([(m*44,16,'c'),(m*57,8),(m*62,-14),(m*55,-38),(m*44,-46,'c'),(m*42,-24),(m*46,-6)]),g) for m in(-1,1)),T)
    q=dx*.55
    if hair=='short': h=[(-48,8),(-55,-22),(-44,-56),(-10,-76),(30,-72),(52,-46),(55,-18),(48,8,'c'),(44,-14),(36+q,-32),(14+q,-30),(-6+q,-38),(-22+q,-28),(-38,-24),(-44,-10)]
    else: h=[(-49,12),(-55,-20),(-44,-56),(-10,-75),(28,-72),(51,-48),(55,-18),(49,12,'c'),(43,-12),(30+q,-32),(4+q,-48),(-20+q,-34),(-39,-20),(-44,-6)]
    d=spl(h); o+=p(d,g)+inside(d,''.join(strand((-2+i*2,-76),(-26+i*8,-52),(-46+i*13,-16)) for i in range(8)))
    return (HAIR+grp(behind,T)+END if behind else '')+grp(o,T)

def hand(x,y,ang,kind='open',flip=1):
    if kind=='none': return ''  # it is drawn with what it holds
    if kind=='rest':
        o=el(6,0,10.5,9.6,SK)+p(bone((9,.5),9.2,(20,2),7.6)+bone((20,2),7.6,(28,4.5),5.2),SK)+p(bone((3,-5),5,(12,-9.5),4.2)+bone((12,-9.5),4.2,(18.5,-8.5),3.4),SK)+ln('M15 -4.5Q23 -3.500 29 .500M15 1.500Q23 2 30.500 5M15 6.500Q22 7.500 28 9',SO,1.1,.42)+ln('M8 -4.500Q13 -5.500 17.500 -5.200',SO,1.1,.42)
        return grp(o,f'translate({x:.1f} {y:.1f}) rotate({ang:.0f}) scale(1 {flip})')
    if kind=='point': o=p(limb([(8,-6,5.4),(22,-7,4.8),(35,-7,3.8)]),SK)+el(6,0,12.5,12,SK)+''.join(ln(f'M{12} {q}Q19 {q-1} 17 {q+4}',SO,1.7,.6) for q in(-1,4))
    elif kind=='fist': o=el(6,0,12.5,12,SK)+''.join(ln(f'M{12} {q}Q19 {q-1} 17 {q+4}',SO,1.7,.6) for q in(-8,-2.5,3))+ln('M2 -11Q10 -13 12 -6',SO,1.7,.6)
    else:
        o=''.join(p(limb([(8,q*.7,4.4),(18,q*1.25,4.1),(27-abs(q)*.35,q*1.75,3.4)]),SK) for q in(-7.5,-2.5,2.5,7.5))+p(limb([(2,-6,4.6),(9,-15,4),(14,-20,3.2)]),SK)+el(5,0,10.5,10.5,SK)
    return grp(o,f'translate({x:.1f} {y:.1f}) rotate({ang:.0f}) scale(1 {flip})')
def arm(s,a1,a2,cloth,kind=None,flip=1,l1=58,l2=54,hang=None,back=False,bare=False):
    e=step(s,l1,a1); w=step(e,l2,a2); sk=SD if back else SK; c=cloth[1] if back else cloth[0]
    # An arm that hangs down has a hand at rest.
    kind=kind or ('rest' if 40<(a2 if hang is None else hang)%360<140 else 'open')
    m=step(s,l1*.72,a1); return p(bones(s,e,w,14,10.6,8.4),sk)+hand(*step(w,3,a2),a2 if hang is None else hang,kind,flip)+('' if bare else el(f'{s[0]:.1f}',f'{s[1]:.1f}',19,19,c)+p(tube([(*s,19),(*step(s,l1*.4,a1),18),(*m,17.5)]),c)+ln(p_edge(m,a1,17.5),cloth[2],2.4,.5)), w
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
    k=step(h,l1,a1); a=step(k,l2,a2); c=cloth[1] if back else cloth[0]; sk=SD if back else SK
    if shorts: o=p(bones(h,k,a,22,15,10.5),sk)+p(bone(h,25,step(h,l1*.2,a1),24.6)+tube([(*h,25),(*step(h,l1*.4,a1),24),(*step(h,l1*.68,a1),23)]),c)+p(tube([(*step(a,-14,a2),12),(*a,12)]),'#fff')
    elif abs((a1-a2+180)%360-180)<62: o=p(tube([(x,y,r+2) for x,y,r in bend(h,k,a,23,15.5,10.5)]),c)
    else: o=p(bone(h,24.5,k,18),c)+p(bone(k,18,step(k,l2*.5,a2),15.4),c)+p(tube([(*step(k,l2*.3,a2),16.6),(*a,12.6)]),c)
    return o+side_shoe(step(a,6,a2),toe,shoe_c,flip)
def front_shoe(x,y,c): return p(spl([(x-15,y-8),(x-8,y-15),(x+8,y-15),(x+15,y-8),(x+19,y+8),(x+15,y+15),(x-15,y+15),(x-19,y+8)]),c)+rc(x-20,y+10,40,8,4,'#fff')+ln(f'M{x-7} {y-9}H{x+7}M{x-8} {y-3}H{x+8}','#fff',2.6)
class Body:
    """A torso from the hips up. `at(h, x)` is a point h above the hips and x to the right, along the lean."""
    def __init__(b,P,lean=0,w=40,length=122): b.P,b.t,b.w,b.n=P,math.radians(lean),w,length
    def at(b,h,x=0): return b.P[0]+h*math.sin(b.t)+x*math.cos(b.t),b.P[1]-h*math.cos(b.t)+x*math.sin(b.t)
    def neck(b): return NECK+p(limb([(*b.at(b.n-6),15),(*b.at(b.n+16),14)]),SD)
    def shirt(b,c):
        n,w,a=b.n,b.w,b.at
        d=spl([(*a(n,-15),'c'),a(n-6,-w*.8),a(n-22,-w-2),a(n*.5,-w*.88),(*a(-10,-w*.94),'c'),(*a(-10,w*.94),'c'),a(n*.5,w*.88),a(n-22,w+2),a(n-6,w*.8),(*a(n,15),'c'),a(n-9,0)])
        return p(d,c[0])+inside(d,blur(poly(a(-20,-w-8),a(n*.7,-w-8),a(n*.6,-w*.55),a(-20,-w*.5)),c[2],.28))+ln(spl([a(n+1,-16),a(n-9,0),a(n+1,16)],False),c[2],4,.7)
    def hips(b,c): w=b.w; return p(spl([(*b.at(8,-w*.84),'c'),(*b.at(8,w*.84),'c'),b.at(-16,w*.78),b.at(-26,0),b.at(-16,-w*.78)]),c[0])

# ---------- Seen from the side, and hands that hold something ----------
def profile(x, y, s=1, rot=0, hair='short', mouth='smile', eyes='open', swing=0, brow=''):
    """A head from the side, facing right. For what goes in or out of the mouth."""
    hair = other['hair'] or hair; drawn.append(hair); g = grad([(0, HL), (.5, HR), (1, HD)]); o = ''
    strand = lambda *q: ln(spl(list(q), False), HD, 2, .4)
    if hair == 'pony':
        d = limb([(-44, -36, 14), (-72, -38, 19), (-96, -12, 18), (-106, 24, 10), (-106, 42, 3)])
        o += grp(p(d, g) + strand((-52, -44), (-84, -32), (-104, 20)) + strand((-52, -32), (-80, -16), (-100, 22)) + el(-48, -38, 8, 11, '#D0483E'), f'rotate({swing} -46 -38)')
    if hair == 'long':
        d = spl([(-6, -66), (-44, -54), (-63, -14), (-68, 30), (-66, 66, 'c'), (-42, 73), (-16, 68, 'c'), (-10, 42), (-2, 10)]); o += p(d, g) + inside(d, ''.join(strand((-30 + i * 6, -40), (-54 + i * 10, 20), (-58 + i * 10, 70)) for i in range(5)))
    lips = {'smile': [(50, 27), (46, 31, 'c'), (49, 36)], 'blow': [(51, 24), (60, 27), (59, 30.5, 'c'), (59.5, 34.5), (50, 38)], 'sip': [(52, 26), (55, 29), (50, 31, 'c'), (54, 34), (49, 38)], 'open': [(51, 25), (49, 27.5, 'c'), (30, 33, 'c'), (44, 47, 'c'), (47, 48)]}[mouth]
    chin = [(44, 52), (39, 61), (26, 66)] if mouth == 'open' else [(44, 43), (43, 51), (33, 60)]
    f = spl([(6, -62), (30, -56), (43, -36), (46, -19), (44.5, -8), (49, 2), (57, 11), (55, 17.5), (47.5, 20)] + lips + chin + [(6, 59), (-16, 50), (-36, 36), (-47, 6), (-46, -26), (-30, -54)])
    o += p(f, SK) + inside(f, p(spl([(-60, -70), (60, -70), (50, -30), (20, -36), (-20, -26), (-40, 20), (-60, 20)]), SD, 'opacity=".5" filter="url(#sm)"') + el(20, 23, 10, 7, '#E58F78', 'opacity=".4"'))
    if mouth == 'open':
        d = spl([(50, 27, 'c'), (40, 29), (29, 32, 'c'), (35, 43), (45, 48, 'c'), (48, 40)]); o += p(d, '#7A2A24') + inside(d, p(poly((54, 24), (28, 29), (30, 34), (54, 32)), '#fff') + el(44, 48, 9, 6, '#DB7F72'))
    if mouth == 'smile': o += ln('M47 31Q40 35 33 30', '#A65B4C', 3)
    if mouth == 'sip': o += ln('M50 31L44 31.500', '#A65B4C', 2.6)
    if mouth == 'blow': o += p('M52.500 26.500Q60 26 60 30.500Q60 35.500 52.500 35.500Q55.500 31 52.500 26.500Z', '#C9705F') + el(59.3, 30.8, 1.5, 2.2, '#7A2A24') + el(24, 27, 13, 11, '#E58F78', 'opacity=".3"') + ln('M39 17Q47 30 38 43', SO, 2.2, .5)
    ex = 27
    if eyes == 'open': o += el(ex, 0, 4.2, 6, '#2A1810') + el(ex + 1.4, -2.2, 1.5, 1.9, '#fff') + ln(f'M{ex - 7} -4Q{ex + 1} -10 {ex + 8} -5.500', HD, 2.3)
    elif eyes == 'down': o += ln(f'M{ex - 7} 0Q{ex + 1} 6 {ex + 8} -1', HD, 2.8) + ln(f'M{ex + 1} 4.500l1.500 3M{ex + 5} 3l2.500 2.500', HD, 1.5)
    elif eyes == 'happy': o += ln(f'M{ex - 7} 3Q{ex} -6 {ex + 7} 2', HD, 3)
    o += ln(f'M{ex - 8} {-17 if brow != "up" else -22}Q{ex} {-23 if brow != "up" else -29} {ex + 9} {-18 if brow != "up" else -22}', HR, 3.2, .9)
    o += ln('M52.500 18Q49.500 16 50 13', SO, 2, .55)
    if hair == 'long':
        d = spl([(-20, -40), (4, -34), (3, -14), (-6, 10), (-8, 38), (-16, 64, 'c'), (-40, 70), (-60, 44), (-58, 0), (-44, -40)]); o += p(d, grad([(0, HR), (1, HD)])) + ''.join(strand((-8 - i * 11, -26), (-14 - i * 10, 20), (-20 - i * 9, 62)) for i in range(4))
    cap = spl([(44, -30, 'c'), (40, -54), (16, -74), (-20, -76), (-50, -56), (-61, -20), (-56, 16), (-44, 38, 'c'), (-32, 30), (-27, 8), (-22, -8), (-12, -14), (-6, -28), (14, -38), (30, -36)]) if hair == 'short' else spl([(44, -28, 'c'), (40, -54), (16, -74), (-20, -75), (-50, -56), (-60, -20), (-52, 12), (-40, 24, 'c'), (-30, 6), (-18, -6), (-6, -20), (10, -34), (28, -40)])
    o += p(cap, g) + inside(cap, ''.join(strand((6 - i * 4, -78), (24 - i * 14, -58), (40 - i * 17, -22 + i * 5)) for i in range(7)))
    if hair != 'long': o += el(-16, 7, 9, 13.5, SK) + ln('M-18 -1Q-10 3 -14 9Q-16 13 -19 14', SO, 2, .6)
    if hair == 'pigtails':
        d = limb([(-22, 2, 9), (-30, 22, 15), (-34, 48, 14), (-30, 72, 9), (-26, 84, 3)]); o += grp(p(d, g) + strand((-26, 8), (-34, 40), (-29, 74)) + strand((-20, 8), (-26, 40), (-27, 72)) + el(-21, 1, 9, 7, '#D0483E'), f'rotate({swing} -22 0)')
    if hair == 'bunches':
        d = limb([(-22, -62, 9), (-40, -84, 15), (-54, -104, 12), (-60, -120, 3)]); o += p(d, g) + el(-24, -64, 9, 7, '#D0483E')
    return grp(o, f'translate({x:.1f} {y:.1f}) rotate({rot}) scale({s})')

def grip(x, y, ang=0, flip=1, s=1, n=4, thumb=True):
    """A hand closed around a rod that runs up and down through (x, y). The arm comes from the right, or from the left with flip -1. Gives what is behind the rod, and the fingers in front of it."""
    T = f'translate({x:.1f} {y:.1f}) rotate({ang}) scale({flip * s} {s})'
    back = el(7, 0, 13.5, 14.5, SK) + (p(limb([(4, -10, 5.2), (-4, -17, 4.8), (-10, -18, 4)]), SK) if thumb else '')
    front = ''.join(p(limb([(13, -9.8 + i * 6.7, 4.3), (1, -10.4 + i * 6.7, 4.5), (-9, -9.6 + i * 6.7, 4)]), SK) for i in range(n)) + ''.join(ln(f'M9 {-6.6 + i * 6.7:.1f}L-8 {-6.6 + i * 6.7:.1f}', SO, 1.3, .5) for i in range(n - 1)) + ln('M-12.500 -11Q-13.500 -8 -12 -6', SO, 1.1, .35)
    return grp(back, T), grp(front, T)

def bare_arm(s, to, C, side=1, l1=58, l2=54, far=False, over=False, w=8.5, seam=False):
    """An arm without a hand, for a hand that is drawn with what it holds. `over`: the forearm lies in front of the sleeve. `seam`: the sleeve lies on a shirt of the same color, and needs an edge."""
    a1, a2 = aim(s, to, side, l1, l2); e = step(s, l1, a1); q = step(e, l2, a2); c = C[1] if far else C[0]; sk = SD if far else SK; m = step(s, l1 * .72, a1)
    # Where the forearm covers the sleeve, only the outer half of its hem is seen.
    u = math.radians(a1); n = (math.sin(u), -math.cos(u)); k = -1 if math.cos(math.radians(a2)) * n[0] + math.sin(math.radians(a2)) * n[1] > 0 else 1
    edge = f'M{m[0]:.1f} {m[1]:.1f}L{m[0] + k * 17.5 * n[0]:.1f} {m[1] + k * 17.5 * n[1]:.1f}' if over and not seam else p_edge(m, a1, 17.5)
    if seam: z = step(s, l1 * .18, a1); edge += f'M{z[0] + k * 18.5 * n[0]:.1f} {z[1] + k * 18.5 * n[1]:.1f}L{m[0] + k * 17.5 * n[0]:.1f} {m[1] + k * 17.5 * n[1]:.1f}'
    o = p(bones(s, e, q, 14, 10.6, w), sk) + el(f'{s[0]:.1f}', f'{s[1]:.1f}', 19, 19, c) + p(tube([(*s, 19), (*step(s, l1 * .4, a1), 18), (*m, 17.5)]), c) + ln(edge, C[2], 2.4, .5)
    return o + (p(bone(e, 10.6, q, w), sk) if over else '')
