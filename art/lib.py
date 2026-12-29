"""Drawing helpers: smooth outlines, tapered limbs, gradients, and a child's profile."""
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
def svg(body,bg='#FCFAF5'):
    global defs,gid
    s=f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 600"><defs><filter id="soft" x="-30%" y="-80%" width="160%" height="260%"><feGaussianBlur stdDeviation="7"/></filter><filter id="sm" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="9"/></filter>{defs}</defs><rect width="600" height="600" fill="{bg}"/>{body}</svg>'; defs=''; gid=0
    for a,b in recolor.items(): s=s.replace(a,b)
    recolor.clear(); return s
defs=''
SK,SD,SO='#F0C3A0','#DDA07A','#B9775A'; HR,HD,HL='#5A3A25','#3F2717','#80573A'

def profile(mode,girl=False):
    """natural child's profile facing right, 300 high, crown at y=0, chin at y=298"""
    face=[(150,30),(196,62),(217,100),(222,132),(215,158),(222,176),(241,199),(240,209),(224,214),(223,221),(233,230),(232,236),(224,239),(230,247),(227,256),(219,262),(222,277),(212,293),(188,299),(150,284),(132,262),(128,330),(140,360),(60,370),(48,300),(30,200),(60,60)]
    if mode=='drink': face[10:14]=[(231,227),(227,233),(222,236),(233,245)]
    if mode in('open','laugh','cry','teeth'): face[10:20]=[(233,228),(231,236),(223,241),(217,256),(222,267),(229,272),(226,281),(219,287),(221,299),(210,313),(186,318),(152,302)]
    wide=20 if mode in('open','laugh','cry','teeth') else 0
    f=spl(face); sk=grad([(0,SK),(.65,SK),(1,SD)],1,0,.2,1); c=clip(f)
    out=p(f,sk)+f'<g clip-path="{c}"><ellipse cx="180" cy="222" rx="30" ry="22" fill="#E58F78" opacity=".45" filter="url(#sm)"/><path d="{spl([(128,272+wide),(150,296+wide),(188,312+wide),(215,310+wide),(205,340+wide),(140,390),(60,390),(100,310)])}" fill="{SO}" opacity=".4" filter="url(#sm)"/><ellipse cx="150" cy="60" rx="80" ry="34" fill="{SO}" opacity=".35" filter="url(#sm)"/></g>'
    if mode=='laugh': out+=ln(spl([(181,176),(195,164),(210,174)],False),HD,5)+ln('M178 178l-8 4M179 183l-6 7',SO,2.4,.6)
    elif mode=='cry':
        out+=ln(spl([(182,170),(196,177),(211,168)],False),HD,5)+ln('M186 160Q198 154 210 158',SO,2.4,.6)
        for d in('M190 180Q182 214 188 250Q190 276 180 306','M207 178Q212 196 208 214Q202 236 206 250'): out+=ln(d,'#fff',13,.9)+ln(d,'#6FB7DE',8,.95)
    elif mode=='sleep':
        out+=ln(spl([(184,170),(195,177),(209,174)],False),HD,4.5)+ln('M188 174l-3 7M195 177l0 7M203 176l3 6',HD,2.6)
    else:
        ex=0
        out+=p(spl([(184,168,'c'),(196,158),(209,161),(210,171),(207,178),(195,177)]),'#fff')+f'<ellipse cx="204" cy="169" rx="6" ry="8.6" fill="#4A2C17"/><ellipse cx="205.5" cy="169" rx="3" ry="4.8" fill="#120904"/><circle cx="206" cy="165.5" r="1.8" fill="#fff"/>'
        out+=ln(spl([(182,168),(194,157),(210,160)],False),HD,4)+ln('M210 160l6 -3',HD,2.6)+ln(spl([(186,152),(198,148),(210,151)],False),SO,2,.6)
    out+=ln(spl({'cry':[(180,146),(196,132),(214,124)],'laugh':[(180,136),(197,124),(215,130)]}.get(mode,[(182,140),(198,132),(215,137)]),False),HR,5.5,.9)
    out+=ln(spl([(229,207),(223,203),(221,208)],False),SO,3,.8)
    if mode in('open','laugh','cry','teeth'):
        m={'laugh':[(230,235,'c'),(208,238),(180,228,'c'),(190,258),(224,272,'c'),(216,254)],'cry':[(230,235,'c'),(206,238),(184,262,'c'),(200,270),(224,272,'c'),(216,254)]}.get(mode,[(230,235,'c'),(212,240),(196,246,'c'),(206,264),(224,270,'c'),(216,254)])
        d=spl(m); out+=p(d,'#6E1F1C')+f'<g clip-path="{clip(d)}"><path d="M240 230L176 226L178 240L222 247L240 246Z" fill="#fff"/><ellipse cx="208" cy="272" rx="22" ry="10" fill="#D9796C"/></g>'+ln(d,'#B5675A',3)
        if mode=='teeth': out+=''.join(f'<circle cx="{x}" cy="{y}" r="{q}" fill="#fff" stroke="#CFE0E8" stroke-width="1.5"/>' for x,y,q in((222,250,9),(210,256,8),(226,264,7),(200,250,6),(216,268,6)))
    out+={'open':'','laugh':'','cry':'','teeth':'','drink':'','sleep':ln(spl([(226,238),(214,238),(207,235)],False),'#A65B4C',3),'smile':ln(spl([(226,238),(212,238),(202,230)],False),'#A65B4C',3.4)}[mode]
    if mode in('smile','sleep'): out+=p(spl([(224,224),(231,230),(230,236),(222,238),(210,237),(218,231)]),'#CF8673','opacity=".8"')+p(spl([(222,239),(229,246),(226,252),(218,248),(212,239)]),'#D9937F','opacity=".8"')
    # ear
    out+=p(spl([(104,170),(120,160),(134,172),(131,196),(118,222),(106,214)]),grad([(0,SK),(1,SD)]))+ln(spl([(111,178),(121,170),(127,180),(120,197),(114,205)],False),SO,3.4,.75)
    # hair
    hair=[(208,86),(180,96),(156,104),(144,126),(141,158),(133,164),(122,154),(107,160),(99,182),(95,212),(80,240),(52,246),(26,216),(4,150),(10,84),(44,28),(98,2),(152,4),(194,30),(214,66)] if girl else [(208,86),(180,96),(156,104),(144,126),(141,158),(133,164),(122,154),(107,160),(99,182),(97,214),(88,248),(66,276),(38,262),(16,214),(2,150),(8,84),(44,28),(98,2),(152,4),(194,30),(214,66)]
    hg=grad([(0,HL),(.45,HR),(1,HD)],.6,0,.2,1); hc=clip(spl(hair)); out+=p(spl(hair),hg)
    st=''
    for i in range(15):
        t=i/14; x0,y0=92+t*30,20+t*4
        st+=ln(spl([(100+6*t,16),(20+150*t-20*(1-t),60+30*t*(1-t)),(6+190*t**1.1,150-66*t)],False),HD if i%2 else HL,3,.35)
    for i in range(8): t=i/7; st+=ln(spl([(20+12*t,110+8*t),(16+30*t,190),(44+44*t,268-24*t)],False),HD if i%2 else HL,3,.35)
    return out+f'<g clip-path="{hc}">{st}</g>'
def put(g,x,y,s,r=0,ox=128,oy=200): return f'<g transform="translate({x} {y}) rotate({r}) scale({s}) translate({-ox} {-oy})">{g}</g>'
def el(cx,cy,rx,ry,f,extra=''): return f'<ellipse cx="{cx}" cy="{cy}" rx="{rx}" ry="{ry}" fill="{f}" {extra}/>'
def rc(x,y,w,h,r,f,extra=''): return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{r}" fill="{f}" {extra}/>'
def poly(*pts): return 'M'+'L'.join(f'{x:.1f} {y:.1f}' for x,y in pts)+'Z'
def blur(d,f,o): return p(d,f,f'opacity="{o}" filter="url(#sm)"')
def inside(d,body): return f'<g clip-path="{clip(d)}">{body}</g>'
def grp(body,t): return f'<g transform="{t}">{body}</g>'
