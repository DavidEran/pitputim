"""Drawing helpers: smooth outlines, tapered limbs, gradients."""
import math, random
def spl(P,closed=True,k=.5):
    """smooth path through points (centripetal-ish Catmull-Rom); a point (x,y,'c') is a corner"""
    n=len(P); d=f'M{P[0][0]:.1f} {P[0][1]:.1f}'
    g=lambda i:P[i%n] if closed else P[max(0,min(n-1,i))]
    for i in range(n if closed else n-1):
        a,b,c,e=g(i-1),g(i),g(i+1),g(i+2); L=math.dist(b[:2],c[:2])
        def tan(p,q,r):
            if len(q)>2: return 0,0
            l=math.dist(p[:2],r[:2]) or 1; return (r[0]-p[0])/l,(r[1]-p[1])/l
        t1,t2=tan(a,b,c),tan(b,c,e); h=L*k*.72
        d+=f'C{b[0]+t1[0]*h:.1f} {b[1]+t1[1]*h:.1f} {c[0]-t2[0]*h:.1f} {c[1]-t2[1]*h:.1f} {c[0]:.1f} {c[1]:.1f}'
    return d+('Z' if closed else '')
def limb(C):
    """tapered limb through circles (x,y,r)"""
    S=[]
    for i in range(len(C)-1):
        a,b,c,e=C[max(0,i-1)],C[i],C[i+1],C[min(len(C)-1,i+2)]
        for s in range(8):
            t=s/8; S.append([.5*(2*b[j]+(c[j]-a[j])*t+(2*a[j]-5*b[j]+4*c[j]-e[j])*t*t+(3*b[j]-a[j]-3*c[j]+e[j])*t**3) for j in range(3)])
    S.append(list(C[-1])); L=[];R=[]
    for i,(x,y,r) in enumerate(S):
        p,q=S[max(0,i-1)],S[min(len(S)-1,i+1)]; a=math.atan2(q[1]-p[1],q[0]-p[0]); L.append((x+r*math.sin(a),y-r*math.cos(a))); R.append((x-r*math.sin(a),y+r*math.cos(a)))
    def cap(i,A):
        x,y,r=S[i]; p,q=S[max(0,i-1)],S[min(len(S)-1,i+1)]; a=math.atan2(q[1]-p[1],q[0]-p[0]); return [(x+r*math.cos(a+math.radians(f)),y+r*math.sin(a+math.radians(f))) for f in A]
    pts=L+cap(len(S)-1,range(-75,76,15))+R[::-1]+cap(0,range(105,256,15))
    return 'M'+'L'.join(f'{x:.1f} {y:.1f}' for x,y in pts)+'Z'
gid=0
recolor={}  # colors svg() swaps, once, in the whole picture (see people.look)
def grad(stops,x1=0,y1=0,x2=0,y2=1):
    global gid,defs; gid+=1
    defs+=f'<linearGradient id="g{gid}" x1="{x1}" y1="{y1}" x2="{x2}" y2="{y2}">'+''.join(f'<stop offset="{o}" stop-color="{c}"/>' for o,c in stops)+'</linearGradient>'; return f'url(#g{gid})'
def rad(stops,cx=.4,cy=.35,r=.75):
    global gid,defs; gid+=1
    defs+=f'<radialGradient id="g{gid}" cx="{cx}" cy="{cy}" r="{r}">'+''.join(f'<stop offset="{o}" stop-color="{c}"/>' for o,c in stops)+'</radialGradient>'; return f'url(#g{gid})'
def clip(d):
    global gid,defs; gid+=1; defs+=f'<clipPath id="g{gid}"><path d="{d}"/></clipPath>'; return f'url(#g{gid})'
def p(d,f,extra=''): return f'<path d="{d}" fill="{f}" {extra}/>'
def ln(d,c,w,o=1): return f'<path d="{d}" fill="none" stroke="{c}" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round" opacity="{o}"/>'
def shadow(x,y,rx,ry=14): return f'<ellipse cx="{x}" cy="{y}" rx="{rx}" ry="{ry}" fill="#3b2f25" opacity=".16" filter="url(#soft)"/>'
NECK,HAIR,END='<!--neck-->','<!--hair-->','<!--end-->'
def settle(s):
    """Long hair falls behind the shoulders: it goes below the last neck that was drawn before it."""
    while HAIR in s:
        a,rest=s.split(HAIR,1); h,b=rest.split(END,1); i=a.rfind(NECK); s=a+h+b if i<0 else a[:i]+h+a[i:]+b
    return s.replace(NECK,'')
def svg(body,bg='#FCFAF5'):
    global defs,gid
    body=settle(body)
    s=f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 600"><defs><filter id="soft" x="-30%" y="-80%" width="160%" height="260%"><feGaussianBlur stdDeviation="7"/></filter><filter id="sm" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="9"/></filter>{defs}</defs><rect width="600" height="600" fill="{bg}"/>{body}</svg>'; defs=''; gid=0
    for a,b in recolor.items(): s=s.replace(a,b)
    recolor.clear(); return s
defs=''
SK,SD,SO='#F0C3A0','#DDA07A','#B9775A'; HR,HD,HL='#5A3A25','#3F2717','#80573A'

def el(cx,cy,rx,ry,f,extra=''): return f'<ellipse cx="{cx}" cy="{cy}" rx="{rx}" ry="{ry}" fill="{f}" {extra}/>'
def rc(x,y,w,h,r,f,extra=''): return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{r}" fill="{f}" {extra}/>'
def poly(*pts): return 'M'+'L'.join(f'{x:.1f} {y:.1f}' for x,y in pts)+'Z'
def blur(d,f,o): return p(d,f,f'opacity="{o}" filter="url(#sm)"')
def inside(d,body): return f'<g clip-path="{clip(d)}">{body}</g>'
def grp(body,t): return f'<g transform="{t}">{body}</g>'
def crown(Q, seed=1, leaves=46):
    """The top of a tree, from round bushes (x, y, r)."""
    random.seed(seed); o = ''.join(el(x, y + 5, r, r * .92, '#3F7A34') for x, y, r in Q) + ''.join(el(x, y, r * .97, r * .88, '#5A9C45') for x, y, r in Q) + ''.join(el(x - r * .2, y - r * .26, r * .6, r * .5, '#74B558', 'opacity=".55"') for x, y, r in Q)
    for _ in range(leaves):
        x, y, r = random.choice(Q); a = random.uniform(0, 6.28); d = r * .8 * math.sqrt(random.random()); u, v = x + d * math.cos(a), y + d * math.sin(a) * .88; o += el(f'{u:.0f}', f'{v:.0f}', 10, 5.5, random.choice(['#8CC463', '#9ACF70', '#4A8A3B']), f'opacity=".75" transform="rotate({random.randint(-60, 60)} {u:.0f} {v:.0f})"')
    return o
