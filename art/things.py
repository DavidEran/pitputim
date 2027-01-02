"""Nouns. Most are one picture from Noto, in the table. What it lacks, or shows in an old-fashioned way, is drawn here."""
from kid import *
from noto import *
from nouns import ball_art, pants, shirt_shape, trash_bin
import nouns
from adjectives import teddy as bear

A = dict  # Only to keep the table short.
air = A(ground=False)
sea = A(back='sea', ground=False)
NOTO = {
    # animals
    'horse': ('horse', A()), 'sheep': ('ewe', A(back='grass', y=306)), 'goat': ('goat', A()), 'pig': ('pig', A()), 'rooster': ('rooster', A()), 'chick': ('baby-chick', A(size=360)), 'duck': ('duck', A()),
    'rabbit': ('rabbit', A(back='grass', y=316)), 'mouse': ('mouse', A(size=390)), 'monkey': ('monkey', A()), 'tiger': ('tiger', A(size=470)), 'elephant': ('elephant', A(size=460)), 'giraffe': ('giraffe', A(size=490)), 'zebra': ('zebra', A(size=460)),
    'snake': ('snake', A()), 'turtle': ('turtle', A()), 'butterfly': ('butterfly', A(back='sky', ground=False)), 'bee': ('honeybee', A(back='sky', ground=False, size=390)), 'ant': ('ant', A(size=400)),
    'ladybug': ('lady-beetle', A(size=380, ground=False)), 'spider': ('spider', A(size=420, ground=False)), 'snail': ('snail', A()), 'worm': ('worm', A(size=430)), 'owl': ('owl', A()), 'penguin': ('penguin', A(back='pale', size=450)), 'dolphin': ('dolphin', sea), 'whale': ('whale', A(back='sea', ground=False, size=480)),
    'crocodile': ('crocodile', A(size=470, ground=False)), 'camel': ('camel', A(size=460)), 'hedgehog': ('hedgehog', A()), 'parrot': ('parrot', A(size=450)), 'shark': ('shark', A(back='sea', ground=False, size=480)),
    'dinosaur': ('sauropod', A(size=480)), 'kangaroo': ('kangaroo', A(size=470)), 'hippo': ('hippopotamus', A(size=480)), 'crab': ('crab', A(size=430)), 'cow': ('cow', A(size=490)),
    # food
    'apple': ('red-apple', A()), 'orange': ('tangerine', A(size=400)), 'strawberry': ('strawberry', A(size=390)), 'grapes': ('grapes', A(ground=False)), 'watermelon': ('watermelon', A(size=450, ground=False)), 'pear': ('pear', A()), 'lemon': ('lemon', A(size=400)), 'pineapple': ('pineapple', A(size=480)),
    'mango': ('mango', A(size=400)), 'avocado': ('avocado', A(size=400)), 'melon': ('melon', A(size=420)), 'tomato': ('tomato', A(size=400)), 'cucumber': ('cucumber', A()), 'carrot': ('carrot', A(ground=False)), 'corn': ('ear-of-corn', A(ground=False)), 'potato': ('potato', A(size=400)), 'onion': ('onion', A(size=410)), 'pepper': ('bell-pepper', A(size=410)),
    'eggplant': ('eggplant', A(ground=False)), 'broccoli': ('broccoli', A(size=400)), 'lettuce': ('leafy-green', A(ground=False)), 'pizza': ('pizza', A(ground=False)), 'pasta': ('spaghetti', A(size=450)), 'rice': ('cooked-rice', A()), 'drumstick': ('poultry-leg', A(ground=False)), 'fries': ('french-fries', A()), 'hamburger': ('hamburger', A(size=410)), 'hotdog': ('hot-dog', A(size=430)),
    'sandwich': ('sandwich', A(size=430)), 'salad': ('green-salad', A()), 'juice': ('beverage-box', A()), 'icecream': ('soft-ice-cream', A(size=470, ground=False)), 'cake': ('birthday-cake', A(size=440)), 'cookie': ('cookie', A(size=390, ground=False)), 'chocolate': ('chocolate-bar', A(ground=False)), 'candy': ('candy', A(ground=False)),
    'honey': ('honey-pot', A()), 'popcorn': ('popcorn', A()), 'pita': ('stuffed-flatbread', A(size=420)), 'falafel': ('falafel', A(size=440)), 'donut': ('doughnut', A(size=390, ground=False)), 'pancakes': ('pancakes', A(size=410)), 'butter': ('butter', A(size=430)), 'olives': ('olive', A(ground=False)),
    # clothes, and what is taken along
    'gown': ('dress', A(ground=False, size=460)), 'scarf': ('scarf', A(ground=False)), 'gloves': ('gloves', A(ground=False)), 'glasses': ('glasses', A(size=470, ground=False)), 'swimsuit': ('one-piece-swimsuit', A(ground=False, size=460)), 'crown': ('crown', A(size=400)), 'ring': ('ring', A(ground=False, size=400)),
    'backpack': ('backpack', A()), 'umbrella': ('umbrella', A(ground=False, size=440)),
    # at home
    'window': ('window', A(ground=False, size=430)), 'bathtub': ('bathtub', A(back='pale', size=470)), 'toilet': ('toilet', A(back='pale')), 'mirror': ('mirror', A(ground=False, size=440)), 'key': ('key', A(ground=False, size=400)), 'clock': ('alarm-clock', A(size=410)), 'computer': ('laptop', A(size=430)),
    'soap': ('soap', A(size=400)), 'toothbrush': ('toothbrush', A(ground=False)), 'sponge': ('sponge', A(size=410)), 'bucket': ('bucket', A(size=410)), 'basket': ('basket', A(size=430)), 'package': ('package', A(size=420)), 'candle': ('candle', A(back='pale', size=450)), 'scissors': ('scissors', A(ground=False)), 'pencil': ('pencil', A(ground=False)), 'paintbrush': ('paintbrush', A(ground=False)),
    'gift': ('wrapped-gift', A(size=420)), 'balloon': ('balloon', A(back='sky', ground=False, size=450)), 'camera': ('camera', A(size=440)), 'hammer': ('hammer', A(ground=False)), 'ladder': ('ladder', A(ground=False, size=470)), 'flashlight': ('flashlight', A(ground=False)), 'plant': ('potted-plant', A(size=440)),
    'pot': ('pot-of-food', A(size=460)), 'teapot': ('teapot', A(size=430)), 'babybottle': ('baby-bottle', A(ground=False)), 'pan': ('cooking', A(ground=False, size=440)),
    # to play with
    'kite': ('kite', A(back='sky', ground=False)), 'drum': ('drum', A()), 'guitar': ('guitar', A(ground=False, size=460)), 'trumpet': ('trumpet', A(ground=False, size=440)), 'bubbles': ('bubbles', A(back='sky', ground=False)), 'magnet': ('magnet', A(ground=False, size=390)),
    # on the road, in the air, at sea
    'train': ('locomotive', A(size=480, y=290)), 'plane': ('airplane', A(back='sky', ground=False, size=470)), 'helicopter': ('helicopter', A(back='sky', ground=False, size=480)), 'boat': ('sailboat', A(back='sea', ground=False, size=460)), 'ship': ('ship', A(back='sea', ground=False, size=470)), 'tractor': ('tractor', A(back='road', size=460)), 'truck': ('articulated-lorry', A(back='road', size=500)),
    'firetruck': ('fire-engine', A(back='road', size=500)), 'ambulance': ('ambulance', A(back='road', size=490)), 'police_car': ('police-car', A(back='road', size=490)), 'taxi': ('taxi', A(back='road', size=490)), 'motorcycle': ('motorcycle', A(back='road', size=500)), 'scooter': ('kick-scooter', A(back='road', size=470)), 'wheelchair': ('manual-wheelchair', A(size=440)),
    'traffic_light': ('vertical-traffic-light', A(ground=False, size=470)), 'wheel': ('wheel', A(size=400)),
    # nature
    'sun': ('sun', A(back='sky', ground=False)), 'moon': ('crescent-moon', A(back='night', ground=False, size=380)), 'star': ('star', A(back='night', ground=False, size=400)), 'cloud': ('cloud', A(back='sky', ground=False, size=470)), 'rain': ('cloud-with-rain', A(back='storm', ground=False, size=480)), 'snow': ('cloud-with-snow', A(back='storm', ground=False, size=480)), 'snowman': ('snowman-without-snow', A(back='sky', size=470)),
    'fire': ('fire', A(ground=False, size=440)), 'wave': ('water-wave', A(back='pale', ground=False, size=460)), 'stone': ('rock', A(size=390)), 'leaves': ('fallen-leaf', A(ground=False, size=430)), 'sunflower': ('sunflower', A(ground=False, size=470)), 'cactus': ('cactus', A(size=450)),
    'mushroom': ('mushroom', A(back='grass', size=400, y=318)), 'lightning': ('cloud-with-lightning', A(back='storm', ground=False, size=480)), 'nest': ('nest-with-eggs', A(size=450)), 'feather': ('feather', A(ground=False, size=440)),
    # places
    'hospital': ('hospital', A(back='grass', size=480, y=284)), 'school': ('school', A(back='grass', size=480, y=284)), 'castle': ('castle', A(back='grass', size=480, y=284)), 'tent': ('tent', A(back='grass', size=480, y=284)), 'playslide': ('playground-slide', A(back='grass', size=460, y=296)),
    # people
    
    
    # the body
    'ear': ('ear-medium-light-skin-tone', A(ground=False)), 'nose': ('nose-medium-light-skin-tone', A(ground=False)), 'eye': ('eye', A(ground=False, size=470)), 'mouth': ('mouth', A(ground=False, size=460)), 'foot': ('foot-medium-light-skin-tone', A(ground=False)), 'tooth': ('tooth', A(back='sea', ground=False, size=400)), 
    # shapes
    'heart': ('red-heart', A(ground=False, size=400)),
}

WOOD = lambda: grad([(0, '#C98F55'), (1, '#A06C3B')])
STEEL = lambda: grad([(0, '#F4F7F9'), (1, '#CBD5DC')])
FLOOR = lambda y=490, wall='#F4EFE4', floor='#D9BC95': rc(0, 0, 600, 600, 0, wall) + rc(0, y, 600, 600 - y, 0, floor) + rc(0, y - 2, 600, 4, 0, '#000', 'opacity=".12"')

# ---------- at home ----------
def fridge():
    o = FLOOR(510, '#E6F0F2') + shadow(300, 548, 150, 12) + rc(176, 60, 248, 484, 22, STEEL()) + rc(176, 60, 248, 484, 22, 'none', 'stroke="#AEBBC4" stroke-width="4"')
    o += ln('M178 222H422', '#9FADB7', 5) + rc(196, 118, 14, 74, 7, '#8795A0') + rc(196, 250, 14, 130, 7, '#8795A0') + ln('M400 84V204M400 240V520', '#fff', 8, .8)
    return svg(o + icon('strawberry', 330, 140, 56) + icon('red-heart', 290, 296, 46) + rc(322, 262, 62, 74, 4, '#FFF7DD', 'stroke="#E3D3A0" stroke-width="2"') + icon('sun', 353, 298, 44) + rc(196, 540, 34, 12, 4, '#6A7278') + rc(370, 540, 34, 12, 4, '#6A7278'))

def closet():
    o = FLOOR() + shadow(300, 548, 210, 12) + rc(110, 54, 380, 490, 12, WOOD())
    o += rc(130, 76, 170, 440, 6, '#7A5330') + rc(140, 96, 150, 10, 5, '#C9D0D6')
    for x, c in ((164, RED), (196, BLUE), (228, YELLOW), (260, GREEN)): o += p(poly((x - 14, 116), (x + 14, 116), (x + 18, 290), (x - 18, 290)), c[0]) + ln(f'M{x} 104V116', '#C9D0D6', 4)
    o += rc(140, 330, 150, 9, 2, '#C98F55') + rc(150, 300, 60, 30, 5, PURPLE[0]) + rc(222, 306, 56, 24, 5, TEAL[0]) + rc(140, 420, 150, 9, 2, '#C98F55') + rc(152, 384, 64, 36, 5, NAVY[0]) + rc(154, 470, 50, 30, 6, RED[1]) + rc(220, 470, 50, 30, 6, BLUE[1])
    return svg(o + rc(306, 76, 168, 440, 6, grad([(0, '#D9A566'), (1, '#B98352')])) + rc(326, 100, 128, 180, 5, 'none', 'stroke="#9A6B3C" stroke-width="5" opacity=".6"') + rc(326, 312, 128, 180, 5, 'none', 'stroke="#9A6B3C" stroke-width="5" opacity=".6"') + el(322, 300, 10, 10, '#F0D28A'))

def washer():
    o = FLOOR(510, '#DCEBF0') + shadow(300, 546, 190, 12) + rc(120, 90, 360, 454, 20, STEEL()) + rc(120, 90, 360, 454, 20, 'none', 'stroke="#AEBBC4" stroke-width="4"') + ln('M122 176H478', '#AEBBC4', 4)
    o += rc(146, 116, 100, 38, 8, '#fff', 'stroke="#AEBBC4" stroke-width="3"') + el(346, 134, 22, 22, '#8795A0') + ln('M346 134V118', '#fff', 5) + el(416, 134, 12, 12, '#6DB37C') + el(444, 134, 12, 12, '#E0665A')
    d = 'M420 350A120 120 0 1 1 180 350A120 120 0 1 1 420 350Z'
    o += el(300, 350, 146, 146, '#AEBBC4') + p(d, rad([(0, '#DFF1F8'), (1, '#7FB4CC')])) + inside(d, p(spl([(170, 390), (220, 350), (290, 372), (350, 340), (430, 380), (430, 480), (170, 480)]), BLUE[0]) + p(spl([(210, 420), (260, 380), (320, 410), (300, 470), (220, 470)]), RED[0]) + p(spl([(320, 420), (370, 384), (410, 410), (400, 460), (330, 470)]), YELLOW[0]) + ''.join(el(x, y, r, r, '#fff', 'opacity=".75"') for x, y, r in ((230, 320, 16), (272, 300, 11), (350, 306, 15), (388, 334, 10), (310, 336, 9))))
    return svg(o + ln('M206 320Q220 262 276 246', '#fff', 11, .8))

def stairs():
    o = FLOOR(540); n = 6
    for i in range(n): o += rc(90 + i * 74, 500 - i * 74, 460 - i * 74, 74 + i * 74 - 26 + 40, 0, grad([(0, '#D2A46C'), (1, '#B98850')])) + rc(82 + i * 74, 492 - i * 74, 470 - i * 74, 20, 5, '#E8C795')
    o += ''.join(ln(f'M{126 + i * 74} {492 - i * 74}V{372 - i * 74}', '#8A5F33', 9) for i in range(n)) + ln(f'M100 {372 + 26}L{126 + 5 * 74 + 60} {372 - 5 * 74 - 60}', '#6E4826', 18)
    return svg(o)

def pillow():
    d = spl([(112, 188), (300, 204), (488, 188), (508, 210), (490, 320), (508, 432), (486, 452), (300, 438), (114, 452), (92, 430), (110, 320), (92, 208)])
    return svg(shadow(300, 462, 200, 14) + p(d, rad([(0, '#FFFFFF'), (.55, '#F4F8FB'), (1, '#C9DBEA')], .5, .42, .62), 'stroke="#B9CBDA" stroke-width="4"') + inside(d, ''.join(ln(q, '#9DB6CB', 5, .45) for q in ('M120 210Q160 240 170 290', 'M480 210Q440 240 430 290', 'M120 432Q160 404 172 356', 'M480 432Q440 404 428 356')) + ln('M232 402Q300 388 372 404', '#9DB6CB', 5, .3) + ln('M246 236Q300 246 352 236', '#9DB6CB', 5, .22)), '#DCEBF5')

def blanket():
    """A soft checked blanket, folded, seen from above, with one corner turned over."""
    A, B, D, N = '#E5776B', '#CB5448', '#94372F', '#3C5A86'; F, W, v, H = (66, 384), 400, (72, -232), 36
    at = lambda u, w: (F[0] + W * u + v[0] * w, F[1] + v[1] * w); o = shadow(312, 500, 250, 17)
    wide, thin = (.06, .31, .56, .81), (.215, .465, .715)
    def checks(x0, y, h): return ''.join(rc(x0 + W * u, y, W * .12, h, 0, '#fff', 'opacity=".32"') for u in wide) + ''.join(rc(x0 + W * u, y, 8, h, 0, N, 'opacity=".5"') for u in thin)
    # The lower folds: each is a soft edge that goes around the corner on the right.
    for i, dx in ((2, -7), (1, 5)):
        x0, x1, y = F[0] + dx, F[0] + W + dx, F[1] + i * H
        d = f'M{x0 + 16} {y - 6}H{x1 - 12}L{x1 + v[0] - 12 - dx} {y + v[1] + 20}C{x1 + v[0] + 8 - dx} {y + v[1] + 24} {x1 + v[0] + 8 - dx} {y + v[1] + H + 18} {x1 + v[0] - 6 - dx} {y + v[1] + H + 20}L{x1 + 2} {y + H - 4}Q{x1 - 6} {y + H + 2} {x1 - 20} {y + H}H{x0 + 16}C{x0 - 14} {y + H} {x0 - 14} {y - 4} {x0 + 16} {y - 6}Z'
        o += p(d, grad([(0, B), (1, D)])) + inside(d, checks(x0, y - 8, H + 12) + rc(x0 - 20, y + H * .36, W + 20, 7, 0, '#fff', 'opacity=".28"')) + inside(d, blur(f'M{x0 - 30} {y - 14}H{x1 + 120}V{y + 8}H{x0 - 30}Z', '#4A1713', .55))
    # The top, which bends down over the front edge.
    y = F[1]; d = f'M{F[0] + 16} {y + H}C{F[0] - 18} {y + H} {F[0] - 16} {y + 8} {F[0] - 4} {y - 24}L{F[0] + v[0] - 8} {y + v[1] + 24}Q{F[0] + v[0]} {y + v[1]} {F[0] + v[0] + 26} {y + v[1]}H{F[0] + W + v[0] - 22}Q{F[0] + W + v[0] + 12} {y + v[1]} {F[0] + W + v[0] + 6} {y + v[1] + 30}L{F[0] + W + 16} {y - 2}C{F[0] + W + 14} {y + 24} {F[0] + W + 2} {y + H} {F[0] + W - 20} {y + H}Z'
    band = lambda u, k, c, op: p(poly(at(u, 1.02), at(u + k, 1.02), at(u + k, 0), (F[0] + W * (u + k), y + H), (F[0] + W * u, y + H), at(u, 0)), c, f'opacity="{op}"')
    row = lambda w, k, c, op: p(poly(at(-.2, w), at(1.2, w), at(1.2, w + k), at(-.2, w + k)), c, f'opacity="{op}"')
    o += p(d, grad([(0, '#F29A8F'), (.82, A), (.93, B), (1, D)])) + inside(d, ''.join(band(u, .12, '#fff', .32) for u in wide) + ''.join(band(u, .02, N, .5) for u in thin) + ''.join(row(w, .15, '#fff', .32) for w in (.1, .42, .74)) + ''.join(row(w, .032, N, .45) for w in (.32, .64, -.03)))
    # The corner that is turned over, and the fleece on the other side.
    P, Q = (F[0] + W * .56, y + H - 2), (at(1, .62)[0] + 12, at(1, .62)[1]); R = at(.56, .56)
    under = poly(P, (F[0] + W + 30, y + H + 4), (Q[0] + 20, Q[1]), Q); flap = spl([(*P, 'c'), (P[0] - 2, P[1] - 60), (R[0] - 10, R[1] + 16), (R[0] + 10, R[1] - 2), (R[0] + 70, R[1] - 4), (*Q, 'c')])
    random.seed(4); wool = ''.join(ln(f'M{x:.0f} {u:.0f}c4 -8 12 -6 11 1s-9 6 -9 0', '#E6CDAE', 3) for x, u in ((random.uniform(P[0] - 6, Q[0]), random.uniform(R[1], P[1])) for _ in range(90)))
    o += inside(d, p(under, '#7E2A23', 'opacity=".5"') + blur(poly((P[0] - 16, P[1] + 10), (R[0] - 26, R[1]), (Q[0] + 10, Q[1] - 26), (Q[0] + 10, Q[1] + 40)), '#5B1F1B', .5))
    return svg(o + p(flap, '#FFF6EA') + inside(flap, wool + blur(poly(P, Q, (Q[0] + 10, Q[1] + 30), (P[0] + 20, P[1] + 20)), '#C79F74', .5)) + ln(flap, '#DDBB95', 3.4, .9))

def towel_():
    d = spl([(196, 150, 'c'), (404, 150, 'c'), (412, 300), (404, 470, 'c'), (300, 478), (196, 470, 'c'), (188, 300)])
    return svg(ln('M120 142H480', '#8F979D', 14) + el(120, 142, 15, 15, '#79838D') + el(480, 142, 15, 15, '#79838D') + p(d, grad([(0, '#F3B6C2'), (1, '#DE8799')])) + inside(d, rc(180, 400, 240, 14, 0, '#fff', 'opacity=".9"') + rc(180, 424, 240, 14, 0, '#fff', 'opacity=".9"') + blur(poly((188, 150), (230, 150), (226, 480), (180, 480)), '#A24A60', .3) + blur(poly((340, 150), (366, 150), (370, 480), (338, 480)), '#A24A60', .22)) + ''.join(ln(f'M{x} 474v16', '#E9A3B1', 5) for x in range(204, 404, 16)), '#E7F1F1')

def lamp():
    B = grad([(0, '#3E78B5'), (.45, '#7FB0DE'), (1, '#2F66A0')], 0, 0, 1, 0)
    return svg(FLOOR(450) + rc(90, 430, 420, 28, 6, WOOD()) + el(300, 226, 236, 190, rad([(0, '#FFE58A'), (1, '#FFF3C4')], .5, .5, .5), 'opacity=".5" filter="url(#sm)"') + p(poly((196, 274), (404, 274), (470, 430), (130, 430)), '#FFF0B3', 'opacity=".5"') + el(300, 426, 84, 15, '#2A5A8E') + el(300, 420, 80, 13, B) + p(spl([(284, 276, 'c'), (316, 276, 'c'), (314, 310), (334, 344), (338, 372), (316, 404), (312, 420, 'c'), (288, 420, 'c'), (284, 404), (262, 372), (266, 344), (286, 310)]), B) + p(poly((232, 108), (368, 108), (430, 276), (170, 276)), grad([(0, '#FFE39A'), (1, '#F7B84A')])) + ln('M170 276H430M232 108H368', '#D9932F', 7))

def tv():
    from people import art
    return svg(FLOOR(470) + rc(70, 440, 460, 92, 10, WOOD()) + ln('M300 444V532', '#7E5128', 4, .5) + rc(240, 408, 120, 34, 4, '#3A4048') + rc(64, 104, 472, 312, 18, '#23282D') + rc(80, 120, 440, 276, 6, grad([(0, '#BFE0F1'), (1, '#E8F5E1')])) + p('M80 346Q300 320 520 346V396H80Z', '#8CC463') + grp(art(nouns.dog), 'translate(186 148) scale(.4)') + icon('sun', 454, 176, 72) + ln('M96 200L170 132', '#fff', 10, .5))

def cushion(x, y, a, c):
    d = spl([(-54, -50, 'c'), (0, -41), (54, -50, 'c'), (46, 0), (54, 50, 'c'), (0, 43), (-54, 50, 'c'), (-46, 0)])
    return grp(p(d, grad([(0, c[0]), (1, c[1])]), f'stroke="{c[1]}" stroke-width="3" stroke-linejoin="round"') + ''.join(ln(f'M{m * 48} {n * 44}Q{m * 34} {n * 32} {m * 28} {n * 18}', c[2], 3.4, .4) for m in (-1, 1) for n in (-1, 1)), f'translate({x} {y}) rotate({a})')
def sofa():
    g = lambda: grad([(0, '#6DB0A6'), (1, '#3E857A')])
    return svg(FLOOR(470) + shadow(300, 524, 240, 13) + rc(96, 180, 408, 240, 46, g()) + rc(112, 200, 184, 170, 30, '#7FC0B6') + rc(304, 200, 184, 170, 30, '#7FC0B6') + rc(100, 340, 400, 120, 20, g()) + rc(118, 336, 178, 70, 18, '#8FCBC2') + rc(304, 336, 178, 70, 18, '#8FCBC2') + rc(56, 276, 76, 210, 34, g()) + rc(468, 276, 76, 210, 34, g()) + rc(90, 484, 26, 36, 6, '#7A5330') + rc(484, 484, 26, 36, 6, '#7A5330') + cushion(196, 292, -8, YELLOW) + cushion(410, 294, 7, RED))

def trash():
    return svg(shadow(300, 540, 120, 12) + rc(190, 196, 220, 340, 20, grad([(0, '#8A98A3'), (1, '#55626C')])) + ''.join(ln(f'M{x} 240L{x + (300 - x) * .08:.0f} 500', '#39424A', 8, .5) for x in (236, 278, 322, 364)) + rc(166, 160, 268, 44, 18, '#6A7883') + rc(264, 132, 72, 34, 14, 'none', 'stroke="#6A7883" stroke-width="12"') + ln('M190 176H360', '#fff', 7, .5))

def comb_noun():
    return svg(grp(rc(70, 236, 460, 62, 26, grad([(0, '#F08A7E'), (1, '#C4483E')])) + ''.join(rc(88 + i * 22, 286, 12, 118, 6, '#D9564B') for i in range(20)) + rc(96, 250, 380, 9, 4, '#fff', 'opacity=".5"'), 'rotate(-24 300 300)'))

# ---------- the table ----------
def fork(): return svg(icon('fork-and-knife', 300, 300, 500, 24, view='30 2 34 124'))
def knife(): return svg(icon('fork-and-knife', 300, 300, 500, 24, view='66 2 34 124'))
def bowl(): return svg(shadow(300, 470, 170, 14) + p('M110 230Q120 460 300 460T490 230Z', grad([(0, '#6FA9DE'), (1, '#2F66A0')])) + el(300, 230, 190, 44, '#8FC0EC') + el(300, 236, 166, 34, '#E8F2FA') + ln('M150 300Q176 404 262 430', '#fff', 11, .55))
def soup():
    bits = ''.join(el(x, y, a, b, c) for x, y, a, b, c in ((230, 226, 20, 9, '#F08A3C'), (290, 246, 18, 8, '#8CC463'), (350, 224, 20, 9, '#F08A3C'), (392, 242, 16, 7, '#8CC463'), (262, 212, 12, 6, '#F7E3A6'), (322, 212, 14, 6, '#F7E3A6'), (196, 242, 13, 6, '#8CC463')))
    steam = ''.join(ln(f'M{x} 160q-22 -32 0 -62t0 -58', '#9FB3C0', 10, .6) for x in (236, 300, 364))
    return svg(shadow(300, 478, 190, 14) + el(300, 462, 210, 26, '#DCE3EA') + p('M110 230Q120 460 300 460T490 230Z', grad([(0, '#FFFFFF'), (1, '#D3DCE4')])) + el(300, 230, 190, 44, '#F7FAFC', 'stroke="#C9D3DB" stroke-width="3"') + el(300, 236, 168, 35, '#F2B84B') + bits + steam)
def water():
    d = poly((196, 110), (404, 110), (376, 500), (224, 500)); w = poly((208, 232), (392, 232), (375, 492), (225, 492))
    return svg(shadow(300, 506, 120, 12) + p(d, '#E8F5FA', 'opacity=".9"') + p(w, grad([(0, '#9AD3F0'), (1, '#4FA6D6')])) + el(300, 232, 92, 15, '#C4E8F8') + ln('M226 150L246 470', '#fff', 12, .8) + ln(d, '#8FB9CC', 6) + el(300, 110, 104, 17, 'none', 'stroke="#8FB9CC" stroke-width="6"'))
def bottle():
    d = spl([(262, 120, 'c'), (338, 120, 'c'), (342, 170), (388, 220), (392, 300), (390, 520, 'c'), (300, 530), (210, 520, 'c'), (208, 300), (212, 220), (258, 170)])
    return svg(shadow(300, 532, 120, 12) + p(d, '#DDF0F8') + inside(d, rc(180, 236, 240, 320, 0, grad([(0, '#9AD3F0'), (1, '#5FB0DA')])) + el(300, 236, 96, 13, '#C4E8F8')) + ln('M234 250V490', '#fff', 12, .75) + ln(d, '#8FB9CC', 6) + rc(208, 330, 184, 92, 0, '#3E8FC9') + icon('droplet', 300, 376, 62, colors={'#4ec1f5': '#fff'}) + rc(252, 76, 96, 52, 10, '#2F66A0'))

# ---------- to wear ----------
def boots():
    def one(x, s): return grp(p(spl([(-60, -210, 'c'), (52, -210, 'c'), (48, -40), (66, 0), (140, 26), (150, 74), (140, 90, 'c'), (-66, 90, 'c'), (-60, -40)]), grad([(0, '#FFD54A'), (1, '#E9A72B')])) + rc(-70, 78, 224, 24, 10, '#B9791A') + rc(-68, -222, 128, 26, 12, '#F7C23A') + ln('M-38 -180V40', '#fff', 11, .6), f'translate({x} {s})')
    return svg(shadow(300, 500, 220, 14) + one(210, 372) + one(370, 400), '#E3EEF4')
def pajamas():
    c = ('#8FA8DC', '#6A84BE', '#4A6296'); d, s = shirt_shape(grad([(0, c[0]), (1, c[1])]), c[2])
    moons = ''.join(icon('crescent-moon', x, y, 46) for x, y in ((206, 210), (300, 250), (392, 210), (250, 330), (356, 340))) + ''.join(icon('star', x, y, 34) for x, y in ((300, 190), (212, 290), (390, 284), (300, 350)))
    legs = poly((216, 372), (384, 372), (402, 574), (318, 574), (300, 440), (282, 574), (198, 574))
    return svg(grp(s + moons, 'translate(76 -34) scale(.76)') + grp(p(legs, grad([(0, c[0]), (1, c[1])])) + rc(214, 364, 172, 20, 8, c[2]) + ''.join(icon('crescent-moon', x, y, 32) for x, y in ((246, 424), (346, 470), (248, 530))) + ''.join(icon('star', x, y, 26) for x, y in ((350, 410), (244, 478), (356, 536))), 'translate(0 2)'))
def flipflops():
    return svg(icon('thong-sandal', 216, 320, 300, 20) + icon('thong-sandal', 388, 290, 300, 20))

# ---------- to play with ----------
def doll():
    b = Body((300, 380), 0, 40); C = ('#E97FA0', '#C95A7E', '#9C3D5C')
    skirt = spl([(262, 300, 'c'), (338, 300, 'c'), (420, 470, 'c'), (300, 492), (180, 470, 'c')])
    o = shadow(300, 556, 130, 10) + ''.join(p(tube([(300 + m * 24, 460, 15), (300 + m * 26, 520, 13)]), '#FBE9DC') + p(spl([(300 + m * 26 - 20, 536), (300 + m * 26, 516), (300 + m * 26 + 20, 536), (300 + m * 26 + 18, 552), (300 + m * 26 - 18, 552)]), '#7A3E52') for m in (-1, 1))
    o += arm(b.at(104, -34), 128, 120, C)[0] + arm(b.at(104, 34), 52, 60, C)[0] + p(skirt, grad([(0, C[0]), (1, C[1])])) + inside(skirt, ''.join(el(x, y, 9, 9, '#fff', 'opacity=".85"') for x, y in ((250, 380), (300, 410), (352, 378), (226, 442), (276, 460), (330, 458), (378, 440)))) + b.neck() + b.shirt(C)
    from people import person
    return svg(person('fair', lambda: o + head(*b.at(b.n + 64), 1.18, 0, 0, 'pigtails', 'smile')))
def blocks():
    k = lambda x, y, c: rc(x, y, 130, 130, 14, grad([(0, c[0]), (1, c[1])])) + rc(x + 22, y + 22, 86, 86, 10, 'none', f'stroke="{c[2]}" stroke-width="7" opacity=".5"')
    return svg(shadow(300, 520, 220, 13) + k(96, 386, BLUE) + k(236, 386, RED) + k(376, 386, GREEN) + k(166, 250, YELLOW) + k(306, 250, PURPLE) + k(236, 114, RED))
def swingset():
    return svg(GRASS() + shadow(300, 540, 210, 10) + ln('M120 540L176 120L232 540M368 540L424 120L480 540', '#C4483E', 15) + ln('M160 120H440', '#8E2E28', 18) + ln('M252 124L262 420M348 124L338 420', '#8A949D', 7) + rc(246, 414, 108, 20, 8, '#3E6A9C'))
def playground():
    return svg(GRASS(450) + leafy(520, 470, 1.5, 3) + shadow(190, 486, 150, 9) + shadow(432, 520, 110, 8) + icon('playground-slide', 196, 330, 330) + grp(ln('M120 540L176 120L232 540M368 540L424 120L480 540', '#C4483E', 15) + ln('M160 120H440', '#8E2E28', 18) + ln('M222 124L230 420M290 124L282 420M330 124L338 440M392 124L384 440', '#8A949D', 7) + rc(218, 414, 76, 18, 8, '#3E6A9C') + rc(326, 434, 76, 18, 8, '#3E6A9C'), 'translate(258 206) scale(.58)') + p('M40 548Q150 500 262 548V576H40Z', '#E9D3A0') + icon('bucket', 196, 544, 62))
def crayons():
    return svg(''.join(icon('crayon', x, 300 + d, 250, 8, colors={'#ef5350': c, '#f44336': c, '#c62828': e, '#ad1414': e}) for x, d, c, e in ((180, 20, '#4E9AD6', '#2F66A0'), (262, 0, '#ef5350', '#c62828'), (344, 14, '#F4C22E', '#C98F14'), (426, 0, '#63B365', '#3B8450'))))

# ---------- the body ----------
def finger():
    A = '#F2C7A5'; palm = spl([(250, 360), (300, 336), (392, 350), (420, 420), (404, 500), (372, 560), (280, 566), (236, 500), (232, 420)])
    o = p(limb([(286, 420, 34), (280, 300, 32), (276, 190, 27), (274, 128, 23)]), A) + p(palm, A) + rc(252, 560, 150, 60, 10, BLUE[0])
    for i, (x, y) in enumerate(((338, 372), (376, 392), (404, 424))): o += p(limb([(x, y, 27), (x - 8, y + 56, 26), (x - 40, y + 78, 22)]), A) + ln(f'M{x - 26} {y + 4}Q{x - 30} {y + 44} {x - 50} {y + 70}', SO, 4, .5)
    o += p(limb([(248, 470, 28), (290, 478, 27), (344, 470, 22)]), A) + ln('M250 498Q300 512 350 494', SO, 4, .5) + ln('M254 262Q278 272 306 262M256 330Q282 340 312 330', SO, 4, .45) + p(spl([(258, 118), (290, 118), (288, 152), (262, 152)]), '#F9DDC8')
    return svg(rc(0, 0, 600, 600, 0, '#E3EEF4') + o)

# ---------- shapes and colors ----------
def circle(): return svg(el(300, 300, 190, 190, grad([(0, '#F2857C'), (1, '#D9473A')])))
def square(): return svg(rc(118, 118, 364, 364, 18, grad([(0, '#7CC0F0'), (1, '#3B8FD6')])))
def triangle(): return svg(p(poly((300, 100), (506, 470), (94, 470)), grad([(0, '#FFE07A'), (1, '#F2B52E')]), 'stroke="#F2B52E" stroke-width="26" stroke-linejoin="round"'))

def paint(c, d, back='#FCFAF5'):
    """Three broad strokes of one color, and the brush that made them."""
    random.seed(11); o = ''; L = '#ffffff'
    for i, (x0, x1, y) in enumerate(((84, 486, 176), (62, 470, 290), (92, 420, 404))):
        h = 62; n = 9; R = [(x1 + random.uniform(-26, 26), y - h + 2 * h * k / n) for k in range(n + 1)]; Q = [(x0 + random.uniform(-16, 16), y + h - 2 * h * k / n) for k in range(n + 1)]
        stroke = spl([(*R[0], 'c')] + [(x + (16 if k % 2 else -14), v) for k, (x, v) in enumerate(R[1:-1])] + [(*R[-1], 'c'), (*Q[0], 'c')] + [(x + (9 if k % 2 else -9), v) for k, (x, v) in enumerate(Q[1:-1])] + [(*Q[-1], 'c')])
        o += p(stroke, c) + inside(stroke, ''.join(ln(f'M{x0 - 30} {y - h + 9 + k * 13:.0f}Q{(x0 + x1) / 2} {y - h + 9 + k * 13 + random.uniform(-5, 5):.0f} {x1 + 40} {y - h + 9 + k * 13 + random.uniform(-4, 4):.0f}', d if k % 3 else L, random.uniform(1.6, 3.4), .28 if k % 3 else .34) for k in range(10)))
    # The bristles at the end of the last stroke, full of paint.
    brush = p(spl([(-27, -4, 'c'), (-31, -40), (-22, -76), (0, -96), (18, -74), (30, -40), (27, -4, 'c')]), c, f'stroke="{d}" stroke-width="3"') + ''.join(ln(f'M{q} -10Q{q * 1.1:.0f} -44 {q * .5:.0f} -76', d, 2, .4) for q in (-16, -5, 6, 17)) + rc(-29, -8, 58, 46, 6, grad([(0, '#E4E8EB'), (.5, '#B8C0C6'), (1, '#8F9AA3')], 0, 0, 1, 0)) + ln('M-29 4H29M-29 26H29', '#8F9AA3', 2.4)
    brush += p(spl([(-20, 38, 'c'), (20, 38, 'c'), (26, 96), (17, 210), (9, 268), (-9, 268), (-17, 210), (-26, 96)]), grad([(0, '#DDB078'), (1, '#A87A45')], 0, 0, 1, 0)) + ln('M-9 70Q-13 140 -6 220', '#fff', 5, .35)
    return svg(o + grp(brush, 'translate(450 404) rotate(-38)'), back)
COLORS = {'red': ('#E53935', '#B3211E'), 'blue': ('#2F7FD6', '#1D5BA3'), 'yellow': ('#FFD32E', '#D9A300'), 'green': ('#43A653', '#2B7638'), 'orange_color': ('#F7892B', '#C96410'), 'purple': ('#8E55C8', '#653698'), 'pink': ('#F48FB6', '#D0608D'), 'black': ('#2B2B2D', '#000000'), 'white': ('#FFFFFF', '#B9C2C9'), 'brown': ('#8A5A35', '#5E3B1C')}
for _n, (_c, _d) in COLORS.items(): globals()[_n] = (lambda c, d, b: lambda: paint(c, d, b))(_c, _d, '#9FB6C6' if _n == 'white' else '#FCFAF5')

# ---------- more things that are drawn here ----------
def milk():
    """A carton with the spots of a cow, and a full glass."""
    d = poly((338, 214), (512, 214), (490, 504), (360, 504)); w = poly((345, 268), (505, 268), (488, 498), (362, 498))
    box = p(poly((92, 214), (262, 214), (262, 506), (92, 506)), '#FFFFFF') + p(poly((262, 214), (322, 196), (322, 482), (262, 506)), '#D5E2EC') + p(poly((92, 214), (262, 214), (226, 122), (128, 122)), '#4C93DB') + p(poly((262, 214), (322, 196), (254, 112), (226, 122)), '#2F6FB5') + rc(122, 84, 110, 42, 5, '#6FAEE8') + p(poly((232, 88), (258, 80), (258, 110), (232, 124)), '#3E7DC0') + ln('M128 106H226', '#fff', 3.4, .6)
    F = poly((92, 214), (262, 214), (262, 506), (92, 506)); spots = inside(F, ''.join(p(spl(q), '#2B2B2D') for q in ([(84, 250), (130, 236), (158, 262), (140, 304), (100, 300)], [(206, 268), (246, 256), (276, 280), (258, 326), (220, 318)], [(120, 352), (164, 344), (188, 378), (160, 414), (118, 398)], [(214, 408), (270, 396), (276, 450), (228, 458)], [(84, 448), (126, 444), (150, 480), (120, 516), (84, 516)])))
    glass = p(d, '#F4FAFD', 'fill-opacity=".75"') + p(w, grad([(0, '#FFFFFF'), (1, '#EEF3F6')])) + el(425, 268, 80, 13, '#fff', 'stroke="#DCE6EC" stroke-width="2"') + ln('M366 240L378 470', '#fff', 11, .9) + ln(d, '#8FB4C7', 6) + el(425, 214, 87, 14, '#E4F1F7', 'fill-opacity=".55" stroke="#8FB4C7" stroke-width="6"')
    return svg(shadow(210, 512, 140, 12) + shadow(428, 512, 100, 11) + box + spots + ln(F, '#B9CBD8', 3) + glass, '#BFDDEC')
def phone():
    """Somebody calls."""
    from people import person
    b = Body((300, 372), 0, 41); C = ('#F4C95D', '#DDA63A', '#A87A1E')
    call = p('M-30 -36C-38 -34 -44 -24 -42 -14C-36 16 -12 42 18 46C28 48 38 40 40 32L20 16L8 24C-4 18 -14 8 -20 -4L-12 -16L-28 -36Z', '#fff')
    def face_(): return b.neck() + b.shirt(C) + head(*b.at(b.n + 58), 1, 0, 0, 'long', 'open')
    o = shadow(306, 552, 130, 11) + rc(168, 48, 264, 500, 42, '#23282D') + rc(184, 66, 232, 464, 28, grad([(0, '#CFE7F2'), (1, '#8CC4E4')])) + rc(262, 76, 76, 12, 6, '#23282D')
    d = 'M210 244A90 90 0 1 1 390 244A90 90 0 1 1 210 244Z'
    return svg(o + el(300, 244, 98, 98, '#fff') + inside(d, el(300, 244, 92, 92, '#F8E3CF') + grp(person('dark-hair', face_), 'translate(0 64) scale(1)')) + el(300, 450, 50, 50, '#43A653') + grp(call, 'translate(300 449) scale(.66)'))
def plaster():
    return svg(icon('adhesive-bandage', 300, 300, 450, colors=PLASTER))
PLASTER = {'#e0e1e0': '#EBBB8E', '#bdbdbd': '#C48A5C', '#fff': '#FBE6CE'}
def teddy():
    return svg(bear(300, 556, 1.28))
def puzzle():
    """A picture of four pieces, and the last one on its way."""
    from people import art
    M, S = 300, 190
    def side(a, b, out):
        """One edge, with a knob in its middle that points to the left of the way, or to the right."""
        (x0, y0), (x1, y1) = a, b; n = math.dist(a, b); ux, uy = (x1 - x0) / n, (y1 - y0) / n; f = lambda t, h: f'{x0 + ux * t * n - uy * h * n * out:.1f} {y0 + uy * t * n + ux * h * n * out:.1f}'
        return f'L{f(.38, 0)}C{f(.46, -.02)} {f(.4, .1)} {f(.36, .15)}C{f(.3, .27)} {f(.7, .27)} {f(.64, .15)}C{f(.6, .1)} {f(.54, -.02)} {f(.62, 0)}L{f(1, 0)}'
    T, R, B, L, C, l = (M, M - S), (M + S, M), (M, M + S), (M - S, M), (M, M), lambda q: f'L{q[0]} {q[1]}'
    V1, V2, H1, H2 = (T, C, 1), (C, B, -1), (L, C, 1), (C, R, -1)
    back = lambda e: (e[1], e[0], -e[2])
    P = [f'M{L[0]} {T[1]}{l(T)}{side(*V1)}{side(*back(H1))}Z', f'M{T[0]} {T[1]}{l((R[0], T[1]))}{l(R)}{side(*back(H2))}{side(*back(V1))}Z', f'M{L[0]} {L[1]}{side(*H1)}{side(*V2)}{l((L[0], B[1]))}Z', f'M{C[0]} {C[1]}{side(*H2)}{l((R[0], B[1]))}{l(B)}{side(*back(V2))}Z']
    pic = rc(M - S - 60, M - S - 60, 500, 500, 0, grad([(0, '#9FD3EE'), (1, '#E8F5FA')])) + p(f'M{M - S - 60} 390Q300 360 {M + S + 60} 390V600H{M - S - 60}Z', '#7DB95B') + icon('sun', 424, 176, 92) + grp(art(nouns.dog), 'translate(112 132) scale(.62)')
    piece = lambda d, at='': grp(p(d, '#3b2f25', 'opacity=".18" transform="translate(5 9)"') + inside(d, pic) + ln(d, '#fff', 5, .9) + ln(d, '#5B6B7B', 2, .55), at or 'translate(0 0)')
    return svg(grp(piece(P[0]) + piece(P[1]) + piece(P[2]) + piece(P[3], 'translate(52 62) rotate(9 400 400)'), 'translate(-26 -30)'))
def robot():
    A, D = grad([(0, '#8CC4E4'), (1, '#4C87AC')]), '#2F5F80'; o = shadow(300, 560, 150, 12); G = '#C9D3DB'
    o += ''.join(rc(300 + m * 52 - 22, 452, 44, 66, 6, G) + ''.join(ln(f'M{300 + m * 52 - 20} {y}H{300 + m * 52 + 20}', '#8FA0AF', 4) for y in (468, 484, 500)) + p(spl([(300 + m * 58 - 46, 556, 'c'), (300 + m * 58 - 42, 524), (300 + m * 58, 510), (300 + m * 58 + 42, 524), (300 + m * 58 + 46, 556, 'c')]), D) for m in (-1, 1))
    for m in (-1, 1):
        w = (300 + m * 196, 392) if m < 0 else (300 + 190, 212); e = (300 + m * 172, 330) if m < 0 else (300 + 176, 318)
        o += p(limb([(300 + m * 112, 302, 20), (*e, 19), (*w, 17)]), G) + ln(f'M{300 + m * 112} 302L{e[0]} {e[1]}L{w[0]} {w[1]}', '#8FA0AF', 4, .6)
        o += grp(f'<path d="M-22 -30A30 30 0 1 0 22 -30" fill="none" stroke="{D}" stroke-width="17" stroke-linecap="round"/>', f'translate({w[0]} {w[1] + (30 if m < 0 else -30)}) rotate({180 if m < 0 else 0})') + el(*w, 19, 19, '#F4C95D')
    o += rc(190, 268, 220, 196, 26, A) + rc(190, 268, 220, 196, 26, 'none', f'stroke="{D}" stroke-width="5" opacity=".45"') + rc(222, 300, 156, 92, 12, '#EAF4F8') + ''.join(el(x, 424, 12, 12, c) for x, c in ((256, '#E0665A'), (300, '#F4C95D'), (344, '#6DB37C'))) + p('M300 384C262 356 256 338 272 326C284 318 296 326 300 336C304 326 316 318 328 326C344 338 338 356 300 384Z', '#E0665A')
    o += rc(276, 240, 48, 34, 6, G) + ln('M300 84V52', '#8FA0AF', 9) + el(300, 42, 17, 17, '#E0665A') + rc(168, 142, 26, 56, 10, '#F4C95D') + rc(406, 142, 26, 56, 10, '#F4C95D') + rc(186, 82, 228, 166, 34, A) + rc(186, 82, 228, 166, 34, 'none', f'stroke="{D}" stroke-width="5" opacity=".45"') + rc(208, 108, 184, 112, 26, '#24485F')
    return svg(o + ''.join(el(300 + m * 42, 150, 23, 23, '#FFF6C9') + el(300 + m * 42 + 2, 152, 11, 11, '#24485F') + el(300 + m * 42 + 6, 147, 4, 4, '#fff') for m in (-1, 1)) + ln('M262 188Q300 212 338 188', '#FFF6C9', 8))
def rainbow():
    o = SKY() + p('M0 520Q300 486 600 520V600H0Z', '#8CC463')
    for i, c in enumerate(('#E53935', '#F7892B', '#FFD32E', '#43A653', '#2F7FD6', '#8E55C8')): r = 252 - i * 27; o += f'<path d="M{300 - r} 470A{r} {r} 0 0 1 {300 + r} 470" fill="none" stroke="{c}" stroke-width="28"/>'
    puff = lambda x: ''.join(el(x + u, 476 + v, r, r * .8, '#fff') for u, v, r in ((-56, 10, 40), (-16, -14, 50), (36, -6, 46), (70, 14, 34), (4, 20, 56)))
    return svg(o + puff(112) + puff(484))
def mountain():
    big = poly((40, 520), (262, 96), (330, 200), (520, 520)); cap_ = spl([(262, 90, 'c'), (338, 214, 'c'), (312, 232), (292, 206), (268, 246), (240, 208), (216, 238), (190, 232, 'c')]); far = poly((300, 520), (452, 240), (620, 520))
    pine = lambda x, y, s: grp(rc(-6, -14, 12, 22, 2, '#7E5735') + ''.join(p(poly((0, -120 + i * 26), (-26 - i * 8, -62 + i * 24), (26 + i * 8, -62 + i * 24)), c) for i, c in enumerate(('#4A8A3B', '#3F7A34', '#356A2C'))), f'translate({x} {y}) scale({s})')
    o = SKY() + p(far, grad([(0, '#A7B3BD'), (1, '#8795A0')])) + inside(far, p(spl([(440, 226), (500, 320, 'c'), (474, 316), (456, 338), (432, 312), (406, 326, 'c')]), '#fff')) + p(big, grad([(0, '#A08D7C'), (1, '#75614D')])) + inside(big, p(poly((262, 96), (330, 200), (520, 520), (300, 520), (322, 330), (276, 240)), '#5E4C3B', 'opacity=".35"') + p(cap_, '#fff') + p(spl([(262, 90, 'c'), (338, 214, 'c'), (312, 232), (292, 206), (280, 220), (272, 160)]), '#D5E2EC')) + ''.join(ln(q, '#5E4C3B', 5, .3) for q in ('M200 330L176 400', 'M240 300L222 380L234 450', 'M140 430L118 490'))
    return svg(o + p('M0 500Q150 470 300 496T600 490V600H0Z', grad([(0, '#9CC46F'), (1, '#6F9E4B')])) + ''.join(pine(*q) for q in ((70, 556, .9), (128, 540, .66), (520, 560, .95), (464, 540, .66))))
def shell():
    c = (300, 448); E = [(c[0] + 232 * math.cos(math.radians(a)) * 1.04, c[1] + 262 * math.sin(math.radians(a))) for a in range(186, 355, 24)]; n = len(E)
    rim = f'M{E[0][0]:.0f} {E[0][1]:.0f}' + ''.join(f'Q{(E[i][0] + E[i + 1][0]) / 2 + ((E[i][0] + E[i + 1][0]) / 2 - c[0]) * .2:.0f} {(E[i][1] + E[i + 1][1]) / 2 + ((E[i][1] + E[i + 1][1]) / 2 - c[1]) * .2:.0f} {E[i + 1][0]:.0f} {E[i + 1][1]:.0f}' for i in range(n - 1)) + f'Q{c[0] + 130} {c[1] + 18} {c[0] + 34} {c[1] + 22}H{c[0] - 34}Q{c[0] - 130} {c[1] + 18} {E[0][0]:.0f} {E[0][1]:.0f}Z'
    o = rc(0, 430, 600, 170, 0, grad([(0, '#F0DDB0'), (1, '#E2C78C')])) + rc(0, 0, 600, 432, 0, grad([(0, '#CFE7F2'), (1, '#EEF7FB')])) + shadow(300, 484, 210, 15)
    o += p(spl([(234, 446), (300, 432), (366, 446), (372, 482), (300, 492), (228, 482)]), '#D98B6E') + p(rim, rad([(0, '#F6B79B'), (.6, '#FBD3BF'), (1, '#F3A58A')], .5, 1, 1.05)) + inside(rim, ''.join(f'<path d="M{c[0] - 232 * 1.04 * k:.0f} {c[1]}A{232 * 1.04 * k:.0f} {262 * k:.0f} 0 0 1 {c[0] + 232 * 1.04 * k:.0f} {c[1]}" fill="none" stroke="#E58F72" stroke-width="9" opacity=".4"/>' for k in (.5, .74, .95)) + ''.join(ln(f'M{c[0] + (x - c[0]) * .1:.0f} {c[1] + 8}L{x:.0f} {y:.0f}', '#CF7C5F', 5, .6) for x, y in E[1:-1]))
    return svg(o + ln(rim, '#C97355', 4, .7) + ln('M150 330Q166 260 214 216', '#fff', 11, .5))
def sea_():
    """The beach, the waves, and a boat far away."""
    o = rc(0, 0, 600, 250, 0, grad([(0, '#9FD3EE'), (1, '#E4F4FA')])) + el(470, 96, 46, 46, '#FFD23F') + ''.join(ln(f'M{470 + 62 * math.cos(a):.0f} {96 + 62 * math.sin(a):.0f}L{470 + 82 * math.cos(a):.0f} {96 + 82 * math.sin(a):.0f}', '#FDB52B', 9) for a in (i * .785 for i in range(8))) + ''.join(el(x, y, a, b, '#fff', 'opacity=".9"') for x, y, a, b in ((120, 100, 44, 24), (160, 88, 38, 30), (200, 102, 44, 22)))
    o += rc(0, 236, 600, 230, 0, grad([(0, '#2F7FB8'), (1, '#5FC0DC')])) + ''.join(ln(f'M{x} {y}q16 -12 32 0t32 0', '#fff', 5, .55) for x, y in ((60, 276), (250, 268), (420, 290), (140, 318), (330, 326), (500, 342), (30, 352), (220, 362)))
    o += p(poly((214, 232), (214, 138), (272, 226)), '#fff') + p(poly((206, 228), (206, 158), (168, 226)), '#F2857C') + p(spl([(150, 234, 'c'), (290, 234, 'c'), (268, 262), (174, 262)]), '#8A5A35') + ln('M210 134V236', '#5E3B1C', 5)
    edge = [(-10, 424), (70, 404), (160, 432), (250, 410), (350, 438), (440, 412), (530, 436), (610, 414)]
    return svg(o + p(spl(edge, False) + 'L610 610L-10 610Z', grad([(0, '#F3DFB0'), (1, '#E5C98C')])) + ln(spl(edge, False), '#fff', 20, .95) + ln(spl([(x, y - 26) for x, y in edge], False), '#DDF3F8', 8, .8) + icon('star', 120, 520, 0.1) + p(spl([(470, 520), (486, 496), (520, 490), (548, 506), (552, 530, 'c'), (474, 534, 'c')]), '#F3A58A') + ''.join(ln(q, '#CF7C5F', 3.4, .7) for q in ('M512 532L494 500', 'M512 532L516 492', 'M512 532L540 502')) + ''.join(el(x, y, 4, 3, '#C9A868') for x, y in ((60, 500), (210, 548), (300, 500), (390, 560), (160, 480), (420, 490))))
def tongue():
    P1, P2 = '#F0609A', '#D94481'; M = spl([(122, 196, 'c'), (200, 214), (300, 226), (400, 214), (478, 196, 'c'), (440, 284), (380, 330), (300, 342), (220, 330), (160, 284)])
    up = spl([(104, 190, 'c'), (190, 150), (258, 128), (300, 146), (342, 128), (410, 150), (496, 190, 'c'), (400, 218), (300, 232), (200, 218)]); low = spl([(112, 196, 'c'), (164, 276), (220, 320), (300, 332), (380, 320), (436, 276), (488, 196, 'c'), (462, 300), (390, 366), (300, 380), (210, 366), (138, 300)])
    t = spl([(196, 262, 'c'), (300, 246), (404, 262, 'c'), (414, 370), (388, 478), (300, 522), (212, 478), (186, 370)])
    return svg(p(M, '#5B1A1E') + inside(M, p(spl([(128, 180, 'c'), (472, 180, 'c'), (440, 236), (300, 256), (160, 236)]), '#fff') + ''.join(ln(f'M{x} 190V250', '#D5DEE4', 3) for x in (196, 230, 265, 300, 335, 370, 404))) + p(low, grad([(0, P1), (1, P2)])) + p(up, grad([(0, P1), (1, P2)])) + p(t, grad([(0, '#F28C8C'), (1, '#E0606A')])) + inside(t, blur(poly((180, 250), (226, 250), (222, 520), (180, 520)), '#B53F4C', .4)) + ln(spl([(300, 274), (304, 360), (300, 440)], False), '#C24A57', 9, .6) + ln('M352 330Q366 390 352 438', '#fff', 12, .45) + ln(t, '#C24A57', 3, .6))
def peach():
    d = spl([(210, 176), (286, 196), (352, 186), (408, 250), (416, 350), (364, 450), (262, 492), (160, 452), (104, 356), (122, 240)]); h = spl([(452, 318), (530, 348), (562, 420), (528, 492), (452, 516), (376, 492), (344, 420), (374, 348)])
    o = shadow(300, 506, 220, 14) + ln('M284 200Q280 160 300 128', '#7E5735', 13) + p(spl([(292, 164, 'c'), (342, 110), (430, 104), (478, 132, 'c'), (420, 176), (346, 184)]), grad([(0, '#77B255'), (1, '#4C8E3E')])) + ln('M298 162Q390 140 468 132', '#3B7A33', 4, .6)
    o += p(d, rad([(0, '#FFDDA0'), (.45, '#FDB873'), (1, '#E8634A')], .72, .4, .86)) + ln(spl([(284, 200), (238, 262), (226, 350), (250, 430)], False), '#D9603F', 6, .55) + el(330, 268, 26, 17, '#fff', 'opacity=".45" transform="rotate(-24 330 268)"')
    return svg(o + p(h, '#E8764F') + grp(p(h, '#FFD08A'), 'translate(54.4 50.4) scale(.88)') + el(453, 418, 42, 50, '#9C5A36') + ''.join(ln(q, '#6E3B20', 4, .6) for q in ('M436 396Q446 420 434 442', 'M456 384Q466 418 454 454', 'M476 398Q482 420 474 440')))
def octopus():
    A, D, L = '#F2857C', '#C9473F', '#FBC9BF'; g = lambda: grad([(0, '#F79A8E'), (1, '#DB5A52')]); o = SEA()
    arms = [[(250, 350), (176, 380), (110, 350), (66, 372), (62, 420)], [(266, 372), (206, 430), (138, 440), (104, 486), (132, 522)], [(284, 384), (256, 460), (206, 500), (204, 548), (240, 560)], [(296, 388), (300, 470), (276, 520), (296, 566), (330, 560)]]
    for k, q in enumerate(arms):
        for m in (-1, 1):
            if k == 3 and m > 0: continue
            pts = [(300 + m * (300 - x), y, r) for (x, y), r in zip(q, (34, 27, 21, 15, 8))]; d = limb(pts); o += p(d, g()) + inside(d, ''.join(el(pts[j][0] + m * 4, pts[j][1] + (9 if k < 2 else 2), 6, 5, L) for j in (1, 2, 3)))
    o += p(spl([(300, 70), (390, 96), (438, 180), (426, 270), (384, 350), (300, 384), (216, 350), (174, 270), (162, 180), (210, 96)]), rad([(0, '#FBB0A4'), (.7, '#F0796E'), (1, '#DB5A52')], .4, .3, .8))
    o += ''.join(el(300 + m * 52, 236, 33, 36, '#fff') + el(300 + m * 48, 242, 17, 19, '#2B211D') + el(300 + m * 48 + 6, 234, 6, 6, '#fff') + el(300 + m * 96, 292, 20, 13, '#E0503F', 'opacity=".35"') for m in (-1, 1)) + ln('M266 300Q300 330 334 300', '#8E2E28', 9) + el(232, 138, 26, 16, '#fff', 'opacity=".4" transform="rotate(-38 232 138)"')
    return svg(o + ''.join(el(x, y, r, r, '#fff', 'opacity=".6"') for x, y, r in ((490, 120, 14), (520, 76, 9), (468, 70, 7), (96, 200, 10), (76, 160, 7))))
def coat():
    """A winter coat with a hood, for a child."""
    C, D, K = '#E0665A', '#B23E36', '#8E2E28'; o = shadow(300, 548, 160, 12)
    for m in (-1, 1): d = tube([(300 + m * 110, 210, 46), (300 + m * 168, 320, 41), (300 + m * 190, 430, 36)]); o += p(d, grad([(0, C), (1, D)])) + ln(f'M{300 + m * 122} 296Q{300 + m * 150} 286 {300 + m * 186} 276M{300 + m * 138} 372Q{300 + m * 170} 364 {300 + m * 212} 352', K, 4, .4) + grp(rc(-40, -15, 80, 32, 12, '#F6EFE2', 'stroke="#D8C9AC" stroke-width="2.5"'), f'translate({300 + m * 192} 440) rotate({-m * 10})')
    body = spl([(214, 176, 'c'), (300, 160), (386, 176, 'c'), (432, 226), (428, 360), (436, 520, 'c'), (300, 534), (164, 520, 'c'), (172, 360), (168, 226)])
    o += p(body, grad([(0, C), (1, D)])) + inside(body, blur(poly((150, 160), (206, 160), (200, 540), (150, 540)), K, .35) + ''.join(ln(f'M150 {y}Q300 {y + 18} 450 {y}', K, 4, .4) for y in (262, 346, 430)))
    o += p(spl([(196, 190), (190, 110), (240, 52), (300, 40), (360, 52), (410, 110), (404, 190), (360, 222), (300, 232), (240, 222)]), D) + p(spl([(232, 184), (232, 118), (268, 84), (300, 78), (332, 84), (368, 118), (368, 184), (300, 226)]), '#5B1F1B') + ln(spl([(222, 196), (216, 112), (256, 68), (300, 60), (344, 68), (384, 112), (378, 196)], False), '#F6EFE2', 26) + ln(spl([(222, 196), (216, 112), (256, 68), (300, 60), (344, 68), (384, 112), (378, 196)], False), '#D8C9AC', 3, .5)
    o += ln('M300 216V528', '#F4C95D', 9) + ln('M300 216V528', '#A87A1E', 2.4, .8) + rc(292, 236, 16, 30, 6, '#F4C95D', 'stroke="#A87A1E" stroke-width="2"')
    return svg(o + ''.join(rc(300 + m * 76 - 38, 412, 76, 66, 10, D, f'stroke="{K}" stroke-width="3.5" stroke-opacity=".5"') + rc(300 + m * 76 - 42, 402, 84, 24, 8, C, f'stroke="{K}" stroke-width="3" stroke-opacity=".5"') + el(300 + m * 76, 414, 6, 6, '#F4C95D') for m in (-1, 1)))

# ---------- places ----------
def shop():
    """A grocer: fruit outside, bread in the window."""
    o = GRASS(520) + rc(0, 508, 600, 92, 0, '#D9D5CC') + rc(60, 120, 480, 404, 6, '#FBEBCB') + rc(60, 496, 480, 28, 0, '#C9AE86') + rc(86, 40, 428, 92, 14, '#3E857A') + rc(98, 52, 404, 68, 8, 'none', 'stroke="#fff" stroke-width="3" opacity=".6"')
    o += icon('red-apple', 168, 86, 58) + icon('bread', 256, 86, 62) + icon('basket', 346, 86, 62) + icon('banana', 432, 86, 56)
    o += rc(90, 226, 246, 214, 6, '#7E5128') + rc(102, 238, 222, 190, 2, '#DDF0F8') + rc(102, 326, 222, 9, 0, '#B98352') + ''.join(icon('bread', x, 292, 74) for x in (146, 214, 282)) + ''.join(icon(name, x, 384, 74) for name, x in (('cheese-wedge', 146), ('glass-of-milk', 214), ('red-apple', 282))) + ln('M112 300L160 246', '#fff', 8, .7)
    o += rc(370, 226, 138, 298, 6, '#7E5128') + rc(384, 240, 110, 284, 2, '#8CC4E4') + rc(384, 240, 110, 284, 2, '#DDF0F8', 'opacity=".55"') + rc(384, 408, 110, 10, 0, '#7E5128') + el(398, 388, 7, 7, '#F0D28A') + ln('M400 300L446 250', '#fff', 8, .7)
    n = 10; w = 500 / n
    for i in range(n): x = 50 + i * w; c = '#E0665A' if i % 2 == 0 else '#fff'; o += p(f'M{60 + i * 48} 148H{60 + (i + 1) * 48}L{x + w} 214Q{x + w} 240 {x + w / 2} 240Q{x} 240 {x} 214Z', c, 'stroke="#C9473F" stroke-width="2"')
    crate = lambda x, name, k: p(poly((x - 62, 486), (x + 62, 486), (x + 52, 548), (x - 52, 548)), '#B98352') + ln(f'M{x - 58} 506H{x + 58}M{x - 55} 528H{x + 55}', '#7E5128', 4, .6) + ''.join(icon(name, x + u, 476 + v, k) for u, v in ((-34, 0), (34, 0), (0, 2), (-17, -18), (17, -18)))
    return svg(o + shadow(160, 552, 80, 8) + shadow(296, 552, 80, 8) + crate(160, 'red-apple', 48) + crate(296, 'tangerine', 48))
def pine(x, y, s, c=('#4A8A3B', '#3F7A34', '#356A2C')):
    return grp(rc(-9, -64, 18, 72, 3, '#7E5735') + ''.join(p(spl([(0, -230 + i * 56, 'c'), (34 + i * 13, -138 + i * 48, 'c'), (0, -148 + i * 50), (-34 - i * 13, -138 + i * 48, 'c')]), c[i]) for i in (2, 1, 0)), f'translate({x} {y}) scale({s})')
def leafy(x, y, s, seed=1):
    return grp(p(spl([(-22, 0, 'c'), (-13, -60), (-15, -130), (15, -130), (13, -60), (24, 0, 'c'), (0, -6)]), grad([(0, '#9A6E45'), (1, '#68452A')], 0, 0, 1, 0)) + crown([(-56, -150, 42), (56, -150, 42), (0, -140, 46), (-40, -206, 42), (42, -206, 42), (0, -240, 44), (0, -184, 54)], seed, 30), f'translate({x} {y}) scale({s})')
def forest():
    """Trees and more trees, and a path that goes in."""
    o = rc(0, 0, 600, 600, 0, grad([(0, '#DCEFE6'), (1, '#BFDDB0')])) + ''.join(pine(x, 330, .9, ('#A9CFA4', '#9DC698', '#91BD8C')) for x in (20, 96, 170, 246, 330, 404, 480, 560)) + p('M0 320Q300 296 600 320V600H0Z', grad([(0, '#8CBF63'), (1, '#5E9440')])) + p(spl([(286, 318, 'c'), (322, 318, 'c'), (336, 380), (300, 440), (360, 520), (470, 610, 'c'), (190, 610, 'c'), (226, 520), (232, 440), (290, 380)]), '#E4D3B0')
    o += leafy(216, 392, .9, 2) + pine(398, 396, 1.02) + pine(110, 420, 1.16) + leafy(500, 430, 1.05, 3)
    return svg(o + shadow(40, 556, 80, 9) + leafy(44, 552, 1.5, 4) + shadow(566, 566, 80, 9) + pine(556, 562, 1.7) + icon('mushroom', 142, 520, 66) + icon('mushroom', 430, 500, 48))
def kitchen():
    o = rc(0, 0, 600, 600, 0, '#F6EBD8') + ''.join(ln(f'M0 {y}H600', '#fff', 4, .9) for y in (190, 240, 290)) + ''.join(ln(f'M{x} 150V330', '#fff', 4, .9) for x in range(50, 600, 60)) + rc(0, 510, 600, 90, 0, '#D9BC95')
    o += rc(20, 20, 250, 130, 10, WOOD()) + ln('M145 24V146', '#7E5128', 4, .6) + rc(330, 20, 250, 130, 10, WOOD()) + ln('M455 24V146', '#7E5128', 4, .6) + ''.join(el(x, 126, 6, 6, '#F0D28A') for x in (132, 158, 442, 468))
    o += rc(0, 330, 600, 24, 0, '#8A949D') + rc(0, 354, 600, 170, 0, grad([(0, '#D9A566'), (1, '#B98352')])) + ''.join(ln(f'M{x} 358V520', '#7E5128', 4, .6) for x in (200, 400)) + rc(214, 372, 172, 140, 10, '#3A4048') + rc(234, 410, 132, 82, 8, '#20252A') + ''.join(el(x, 390, 7, 7, '#C9D0D6') for x in (246, 282, 318, 354))
    return svg(o + icon('pot-of-food', 300, 272, 150) + icon('bread', 90, 282, 110) + icon('bell-pepper', 480, 290, 84) + icon('tomato', 540, 296, 76))
def bedroom():
    o = FLOOR(430, '#DDE6F2') + rc(330, 60, 190, 190, 8, '#fff') + rc(344, 74, 162, 162, 0, grad([(0, '#1D2B57'), (1, '#3A4C85')])) + icon('crescent-moon', 425, 150, 92)
    w = WOOD(); o += rc(40, 210, 26, 320, 8, w) + rc(470, 330, 26, 200, 8, w) + rc(56, 380, 424, 90, 8, '#EDF1F7') + p(spl([(74, 330), (150, 316), (210, 340), (206, 392), (78, 394)]), '#fff', 'stroke="#C9D6E4" stroke-width="3"') + p(spl([(190, 372, 'c'), (330, 356), (474, 366, 'c'), (478, 484, 'c'), (190, 484, 'c')]), grad([(0, '#E97F72'), (1, '#C4483E')])) + rc(56, 470, 424, 22, 6, w)
    return svg(o + bear(262, 388, .28) + grp(lamp_small(), 'translate(520 300)'))
def lamp_small(): return rc(-50, 130, 100, 110, 6, WOOD()) + el(0, 128, 28, 7, '#8A5F33') + ln('M0 124V70', '#8A5F33', 8) + p(poly((-22, 14), (22, 14), (40, 74), (-40, 74)), '#FFD778')
# noto: strawberry red-heart sun droplet crescent-moon star thong-sandal crayon mushroom basket bread bell-pepper tomato bucket adhesive-bandage red-apple banana cheese-wedge glass-of-milk tangerine
