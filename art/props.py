from lib import *

def broom(a,b):
    o=ln(f'M{a[0]} {a[1]}L{b[0]} {b[1]}','#9A6B3C',12)+ln(f'M{a[0]-2} {a[1]}L{b[0]-2} {b[1]}','#C99A62',5)
    an=-math.degrees(math.atan2(b[0]-a[0],b[1]-a[1]))
    br='<path d="M-40 14C-46 44 -58 72 -70 92L72 92C60 70 48 44 40 14Z" fill="%s"/>'%grad([(0,'#E3BC62'),(1,'#C4923A')])+''.join(f'<path d="M{x*.55} 16Q{x*.72} 56 {x} 92" stroke="#9C7026" stroke-width="2.6" fill="none"/>' for x in range(-62,66,12))+'<path d="M-46 34H46" stroke="#B4442F" stroke-width="5"/><rect x="-42" y="-8" width="84" height="26" rx="9" fill="#B4442F"/>'
    o+=f'<g transform="translate({b[0]} {b[1]}) rotate({an:.1f})">{br}</g>'
    return o

def dirt():
    o=''
    random.seed(4)
    o+=p(spl([(500,556),(514,536),(536,524),(556,530),(576,546),(586,558),(544,564)]),'#8B7762')
    for _ in range(70):
        x=min(580,max(498,random.gauss(536,20))); y=random.uniform(532,564); r=random.uniform(1.6,4.6); o+=f'<circle cx="{x:.0f}" cy="{y:.0f}" r="{r:.1f}" fill="{random.choice(["#5E4C3B","#75614D","#A08A72"])}"/>'
    for x,y,r,c in((520,536,-20,'#C9762E'),(552,526,35,'#B5552B'),(562,554,10,'#D49A3A'),(496,560,50,'#B5552B')): o+=f'<g transform="translate({x} {y}) rotate({r})"><path d="M-17 0Q0 -12 17 0Q0 12 -17 0Z" fill="{c}"/><path d="M-21 0H13" stroke="#7A3F1B" stroke-width="2"/></g>'
    return o
