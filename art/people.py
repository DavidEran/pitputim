"""A child in profile, facing right, posed by where the hands and feet are."""
from lib import *
import lib

UPPER_ARM, FOREARM, THIGH, SHIN = 74, 74, 106, 100

LOOKS = {  # what replaces the default skin, shadow, outline, hair, dark hair, light hair, cheek, lip, lip, mouth line, nail
    'brown': {},
    'dark-hair': {'#5A3A25': '#3A2A22', '#3F2717': '#241813', '#80573A': '#5C4536'},
    'tan': {'#F0C3A0': '#CE9468', '#DDA07A': '#B27850', '#B9775A': '#845336', '#5A3A25': '#2A2220', '#3F2717': '#161110', '#80573A': '#4A3E3A', '#E58F78': '#BC6A50', '#CF8673': '#A8604E', '#D9937F': '#B26C58', '#A65B4C': '#7A3E32', '#F9DDC8': '#E2B794'},
    'deep': {'#F0C3A0': '#97633F', '#DDA07A': '#7B4C2E', '#B9775A': '#4F2E1C', '#5A3A25': '#2A2321', '#3F2717': '#120E0D', '#80573A': '#463B37', '#E58F78': '#8A4630', '#CF8673': '#7C4436', '#D9937F': '#87503F', '#A65B4C': '#4F2420', '#F9DDC8': '#BF8C69'},
    'fair': {'#F0C3A0': '#F6D3B6', '#DDA07A': '#E5B08C', '#B9775A': '#C48A68', '#5A3A25': '#C08335', '#3F2717': '#94601F', '#80573A': '#E3B463'},
}
def look(name, body):
    lib.recolor.update(LOOKS[name]); return body

BLUE, NAVY, RED, GREEN, YELLOW, PURPLE, TEAL, GREY = ('#6A9ACC','#3C6EA3','#2C5684'),('#4C73A8','#33557F','#274468'),('#E0665A','#B23E36','#8E2E28'),('#6DB37C','#3B8450','#255C36'),('#F4C95D','#DDA63A','#A87A1E'),('#A98BC9','#7E5FA6','#5B4180'),('#6DB0A6','#3E857A','#2A5F57'),('#A3ACB5','#79838D','#58616A')

def ik(a, b, l1, l2, side):
    dx,dy=b[0]-a[0],b[1]-a[1]; d=math.hypot(dx,dy) or 1; k=min(1,(l1+l2-.2)/d); b=(a[0]+dx*k,a[1]+dy*k); d*=k
    ang=math.atan2(dy,dx)+side*math.acos(max(-1,min(1,(l1*l1+d*d-l2*l2)/(2*l1*d)))); return (a[0]+l1*math.cos(ang),a[1]+l1*math.sin(ang)),b
def bent(a,j,b,ra,rj,rb):
    m=lambda u,v,t:u+(v-u)*t
    return limb([(*a,ra),(m(a[0],j[0],.55),m(a[1],j[1],.55),m(ra,rj,.6)),(*j,rj),(m(j[0],b[0],.45),m(j[1],b[1],.45),m(rj,rb,.35)),(*b,rb)])
def shoe(x,y,rot,c):
    return grp(p(spl([(-22,-10),(0,-16),(16,-8),(40,4),(48,18),(42,24),(-22,24),(-26,10)]),c)+rc(-26,18,76,9,4.5,'#fff')+ln('M6 -8l12 -4M16 -2l11 -5','#fff',3.4),f'translate({x:.1f} {y:.1f}) rotate({rot})')
def leg(hip,ankle,cloth,shoe_c,rot=0,side=-1,bare=False):
    k,a=ik(hip,ankle,THIGH,SHIN,side); g=grad([(0,cloth[0]),(1,cloth[1])],0,0,1,.3)
    if bare:  # shorts
        m=(hip[0]+(k[0]-hip[0])*.86,hip[1]+(k[1]-hip[1])*.86); return p(bent(hip,k,a,30,19,13),grad([(0,SK),(1,SD)]))+p(limb([(*hip,35),(*m,27)]),g)+shoe(*a,rot,shoe_c)
    return p(bent(hip,k,a,35,24,16),g)+shoe(*a,rot,shoe_c)
def hand(x,y,ang,kind):
    if kind=='fist':
        o=''
        for k in range(4):
            t=(k-1.5)*9.5; d=limb([(-9,t+2,6),(2,t-1,6.2),(10,t,5.4)]); o+=p(d,SK)+ln(d,SO,1.4,.6)
        return grp(el(-4,0,12,18,SK)+o,f'translate({x:.1f} {y:.1f}) rotate({ang:.0f})')
    o=p(spl([(4,-8),(10,-19),(19,-20),(20,-12),(14,-4)]),SK)+p(spl([(-6,-9),(10,-11),(26,-10),(37,-4),(35,5),(22,9),(8,10),(-6,8)]),grad([(0,SK),(1,SD)]))+ln('M20 -4L35 -3M20 2L34 2',SO,1.6,.55); return grp(o,f'translate({x:.1f} {y:.1f}) rotate({ang:.0f})')
def arm(s,h,cloth,side=1,kind='open',ang=None,long=False,far=False):
    e,w=ik(s,h,UPPER_ARM,FOREARM,side); a=math.degrees(math.atan2(w[1]-e[1],w[0]-e[0])); skin=SD if far else grad([(0,SK),(1,SD)]); c=cloth[1] if far else cloth[0]
    o=p(bent(s,e,w,16,14,10.5),skin)+hand(w[0]+6*math.cos(math.radians(a)),w[1]+6*math.sin(math.radians(a)),a if ang is None else ang,kind)
    sl=bent(s,e,(w[0]-(w[0]-e[0])*.08,w[1]-(w[1]-e[1])*.08),25,20,15) if long else limb([(*s,25),(s[0]+(e[0]-s[0])*.75,s[1]+(e[1]-s[1])*.75,22)])
    return o+p(sl,c)+ln(sl,cloth[2],2.2,.45)
def torso(S,H,cloth):
    ux,uy=H[0]-S[0],H[1]-S[1]; L=math.hypot(ux,uy); vx,vy=uy/L,-ux/L; at=lambda u,v:(S[0]+ux*u+vx*v,S[1]+uy*u+vy*v)
    d=spl([at(-.2,-16),at(-.24,8),at(-.08,32),at(.25,43),at(.62,40),at(1.0,38),at(1.16,6),at(1.08,-40),(at(.65,-41)),at(.3,-43),at(.02,-36)])
    return p(d,grad([(0,cloth[0]),(1,cloth[1])],.7,0,.2,1))+inside(d,blur(poly(at(-.2,-50),at(-.1,-26),at(.6,-26),at(1.2,-24),at(1.2,-60)),cloth[2],.4))+ln(spl([at(1.0,-36),at(1.08,4),at(1.0,34)],False),cloth[2],3,.45)
def tail(swing):  # a ponytail, in the head's coordinates
    d=limb([(20,104,20),(-18,112,30),(-46,160,31),(-54,228,25),(-44,290,12),(-36,316,4)]); g=grad([(0,HR),(1,HD)])
    return grp(p(d,g)+inside(d,''.join(ln(spl([(6,104+i*6),(-30-i*7+14,140+i*4),(-52+i*8,220),(-44+i*3,290)],False),HL if i%2 else HD,3,.35) for i in range(4))),f'rotate({swing} 14 104)')+el(12,106,13,17,'#D0483E')
def person(S,H,nf,ff,nh,fh,shirt,trousers,shoes='#C4483E',mode='smile',girl=False,rot=0,lean=(0,0),swing=0,nfr=0,ffr=0,nk=-1,fk=-1,ne=1,fe=1,ngrip='open',fgrip='open',nang=None,fang=None,long=False,shorts=False,behind='',between='',size=.43):
    """S shoulder, H hip, nf/ff near and far ankle, nh/fh near and far wrist. `between` is drawn over the body and under the near arm."""
    A=(S[0]+12+lean[0],S[1]-94-(size-.43)*90+lean[1]); far=(trousers[1],trousers[2],trousers[2])
    o=leg(H,ff,far,'#9A3A32' if shoes=='#C4483E' else shoes,ffr,fk,shorts) if ff else ''
    o+=behind+(arm(S,fh,shirt,fe,fgrip,fang,long,True) if fh else '')
    if nf: o+=leg(H,nf,trousers,shoes,nfr,nk,shorts)
    o+=put(tail(swing),*A,size,rot) if girl else ''
    o+=p(limb([(A[0]-12,A[1]+44,19),(S[0]-1,S[1]-12,22)]),SD)+put(profile(mode,girl),*A,size,rot)+torso(S,H,shirt)  # the shirt covers the base of the neck
    return o+between+(arm(S,nh,shirt,ne,ngrip,nang,long) if nh else '')
