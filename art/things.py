"""Nouns. Most are one picture from Noto, in the table. What it lacks, or shows in an old-fashioned way, is drawn here."""
from kid import *
from noto import *
from nouns import ball_art, pants, shirt_shape, trash_bin
import nouns

A = dict  # Only to keep the table short.
air = A(ground=False)
sea = A(back='sea', ground=False)
road = A(back='road')
NOTO = {
    # animals
    'horse': ('horse', A()), 'sheep': ('ewe', A(back='grass', y=306)), 'goat': ('goat', A()), 'pig': ('pig', A()), 'rooster': ('rooster', A()), 'chick': ('baby-chick', A(size=360)), 'duck': ('duck', A()),
    'rabbit': ('rabbit', A(back='grass', y=316)), 'mouse': ('mouse', A(size=390)), 'monkey': ('monkey', A()), 'lion': ('lion', air), 'tiger': ('tiger', A(size=470)), 'elephant': ('elephant', A(size=460)), 'giraffe': ('giraffe', A(size=490)), 'zebra': ('zebra', A(size=460)),
    'bear': ('bear', A(size=400, ground=False)), 'snake': ('snake', A()), 'frog': ('frog', A(size=400, ground=False)), 'turtle': ('turtle', A()), 'butterfly': ('butterfly', A(back='sky', ground=False)), 'bee': ('honeybee', A(back='sky', ground=False, size=390)), 'ant': ('ant', A(size=400)),
    'ladybug': ('lady-beetle', A(size=380, ground=False)), 'spider': ('spider', A(size=420, ground=False)), 'snail': ('snail', A()), 'worm': ('worm', A(size=430)), 'owl': ('owl', A()), 'penguin': ('penguin', A(back='pale', size=450)), 'dolphin': ('dolphin', sea), 'whale': ('whale', A(back='sea', ground=False, size=480)),
    'crocodile': ('crocodile', A(size=470, ground=False)), 'camel': ('camel', A(size=460)), 'fox': ('fox', A(size=410, ground=False)), 'wolf': ('wolf', A(size=410, ground=False)), 'hedgehog': ('hedgehog', A()), 'parrot': ('parrot', A(size=450)), 'octopus': ('octopus', sea), 'shark': ('shark', A(back='sea', ground=False, size=480)),
    'dinosaur': ('sauropod', A(size=480)), 'kangaroo': ('kangaroo', A(size=470)), 'hippo': ('hippopotamus', A(size=480)), 'crab': ('crab', A(size=430)), 'cow': ('cow', A(size=490)),
    # food
    'apple': ('red-apple', A()), 'orange': ('tangerine', A(size=400)), 'strawberry': ('strawberry', A(size=390)), 'grapes': ('grapes', A(ground=False)), 'watermelon': ('watermelon', A(size=450, ground=False)), 'pear': ('pear', A()), 'peach': ('peach', A(size=390)), 'lemon': ('lemon', A(size=400)), 'pineapple': ('pineapple', A(size=480)),
    'mango': ('mango', A(size=400)), 'avocado': ('avocado', A(size=400)), 'melon': ('melon', A(size=420)), 'tomato': ('tomato', A(size=400)), 'cucumber': ('cucumber', A()), 'carrot': ('carrot', A(ground=False)), 'corn': ('ear-of-corn', A(ground=False)), 'potato': ('potato', A(size=400)), 'onion': ('onion', A(size=410)), 'pepper': ('bell-pepper', A(size=410)),
    'eggplant': ('eggplant', A(ground=False)), 'broccoli': ('broccoli', A(size=400)), 'lettuce': ('leafy-green', A(ground=False)), 'pizza': ('pizza', A(ground=False)), 'pasta': ('spaghetti', A(size=450)), 'rice': ('cooked-rice', A()), 'drumstick': ('poultry-leg', A(ground=False)), 'fries': ('french-fries', A()), 'hamburger': ('hamburger', A(size=410)), 'hotdog': ('hot-dog', A(size=430)),
    'sandwich': ('sandwich', A(size=430)), 'salad': ('green-salad', A()), 'milk': ('glass-of-milk', A(back='pale')), 'juice': ('beverage-box', A()), 'icecream': ('soft-ice-cream', A(size=470, ground=False)), 'cake': ('birthday-cake', A(size=440)), 'cookie': ('cookie', A(size=390, ground=False)), 'chocolate': ('chocolate-bar', A(ground=False)), 'candy': ('candy', A(ground=False)),
    'honey': ('honey-pot', A()), 'popcorn': ('popcorn', A()), 'pita': ('stuffed-flatbread', A(size=420)), 'falafel': ('falafel', A(size=440)), 'donut': ('doughnut', A(size=390, ground=False)), 'pancakes': ('pancakes', A(size=410)), 'butter': ('butter', A(size=430)), 'olives': ('olive', A(ground=False)),
    # clothes, and what is taken along
    'gown': ('dress', A(ground=False, size=460)), 'coat': ('coat', A(ground=False, size=470)), 'scarf': ('scarf', A(ground=False)), 'gloves': ('gloves', A(ground=False)), 'glasses': ('glasses', A(size=470, ground=False)), 'swimsuit': ('one-piece-swimsuit', A(ground=False, size=460)), 'crown': ('crown', A(size=400)), 'ring': ('ring', A(ground=False, size=400)),
    'backpack': ('backpack', A()), 'umbrella': ('umbrella', A(ground=False, size=440)),
    # at home
    'window': ('window', A(ground=False, size=430)), 'bathtub': ('bathtub', A(back='pale', size=470)), 'toilet': ('toilet', A(back='pale')), 'mirror': ('mirror', A(ground=False, size=440)), 'key': ('key', A(ground=False, size=400)), 'clock': ('alarm-clock', A(size=410)), 'phone': ('mobile-phone', A(ground=False, size=440)), 'computer': ('laptop', A(size=430)),
    'soap': ('soap', A(size=400)), 'toothbrush': ('toothbrush', A(ground=False)), 'sponge': ('sponge', A(size=410)), 'bucket': ('bucket', A(size=410)), 'basket': ('basket', A(size=430)), 'package': ('package', A(size=420)), 'candle': ('candle', A(back='pale', size=450)), 'scissors': ('scissors', A(ground=False)), 'pencil': ('pencil', A(ground=False)), 'paintbrush': ('paintbrush', A(ground=False)),
    'gift': ('wrapped-gift', A(size=420)), 'balloon': ('balloon', A(back='sky', ground=False, size=450)), 'camera': ('camera', A(size=440)), 'plaster': ('adhesive-bandage', A(back='sky', ground=False, size=400)), 'hammer': ('hammer', A(ground=False)), 'ladder': ('ladder', A(ground=False, size=470)), 'flashlight': ('flashlight', A(ground=False)), 'plant': ('potted-plant', A(size=440)),
    'pot': ('pot-of-food', A(size=460)), 'teapot': ('teapot', A(size=430)), 'babybottle': ('baby-bottle', A(ground=False)), 'pan': ('cooking', A(ground=False, size=440)),
    # to play with
    'teddy': ('teddy-bear', A(size=440)), 'puzzle': ('puzzle-piece', A(ground=False, size=400)), 'kite': ('kite', A(back='sky', ground=False)), 'drum': ('drum', A()), 'guitar': ('guitar', A(ground=False, size=460)), 'trumpet': ('trumpet', A(ground=False, size=440)), 'robot': ('robot', A(size=420)), 'bubbles': ('bubbles', A(back='sky', ground=False)), 'magnet': ('magnet', A(ground=False, size=390)),
    # on the road, in the air, at sea
    'train': ('locomotive', A(size=480, y=290)), 'plane': ('airplane', A(back='sky', ground=False, size=470)), 'helicopter': ('helicopter', A(back='sky', ground=False, size=480)), 'boat': ('sailboat', A(back='sea', ground=False, size=460)), 'ship': ('ship', A(back='sea', ground=False, size=470)), 'tractor': ('tractor', A(back='road', size=460)), 'truck': ('articulated-lorry', A(back='road', size=500)),
    'firetruck': ('fire-engine', A(back='road', size=500)), 'ambulance': ('ambulance', A(back='road', size=490)), 'police_car': ('police-car', A(back='road', size=490)), 'taxi': ('taxi', A(back='road', size=490)), 'motorcycle': ('motorcycle', A(back='road', size=500)), 'scooter': ('kick-scooter', A(back='road', size=470)), 'wheelchair': ('manual-wheelchair', A(size=440)),
    'traffic_light': ('vertical-traffic-light', A(ground=False, size=470)), 'wheel': ('wheel', A(size=400)),
    # nature
    'sun': ('sun', A(back='sky', ground=False)), 'moon': ('crescent-moon', A(back='night', ground=False, size=380)), 'star': ('star', A(back='night', ground=False, size=400)), 'cloud': ('cloud', A(back='sky', ground=False, size=470)), 'rain': ('cloud-with-rain', A(back='storm', ground=False, size=480)), 'snow': ('cloud-with-snow', A(back='storm', ground=False, size=480)), 'snowman': ('snowman-without-snow', A(back='sky', size=470)),
    'rainbow': ('rainbow', A(back='sky', ground=False, size=440)), 'fire': ('fire', A(ground=False, size=440)), 'wave': ('water-wave', A(back='pale', ground=False, size=460)), 'mountain': ('mountain', A(back='sky', ground=False, size=500)), 'stone': ('rock', A(size=390)), 'leaves': ('fallen-leaf', A(ground=False, size=430)), 'sunflower': ('sunflower', A(ground=False, size=470)), 'cactus': ('cactus', A(size=450)),
    'mushroom': ('mushroom', A(back='grass', size=400, y=318)), 'lightning': ('cloud-with-lightning', A(back='storm', ground=False, size=480)), 'shell': ('spiral-shell', A(size=400)), 'nest': ('nest-with-eggs', A(size=450)), 'feather': ('feather', A(ground=False, size=440)),
    # places
    'sea': ('beach-with-umbrella', A(back='sky', ground=False, size=500)), 'hospital': ('hospital', A(back='grass', size=480, y=284)), 'school': ('school', A(back='grass', size=480, y=284)), 'castle': ('castle', A(back='grass', size=480, y=284)), 'tent': ('tent', A(back='grass', size=480, y=284)), 'playslide': ('playground-slide', A(back='grass', size=460, y=296)),
    # people
    'baby': ('baby-medium-light-skin-tone', A(ground=False)), 'boy': ('boy-medium-skin-tone', A(ground=False)), 'girl': ('girl-medium-light-skin-tone', A(ground=False)), 'grandma': ('old-woman-medium-light-skin-tone', A(ground=False)), 'grandpa': ('old-man-medium-light-skin-tone', A(ground=False)), 'doctor': ('woman-health-worker-medium-skin-tone', A(ground=False, size=520, y=346, back='pale')), 'policeman': ('man-police-officer-medium-light-skin-tone', A(ground=False, size=520, y=346)),
    'firefighter': ('man-firefighter-medium-skin-tone', A(ground=False, size=520, y=346)), 'cook_man': ('man-cook-medium-light-skin-tone', A(ground=False, size=520, y=346, back='pale')), 'teacher': ('woman-teacher-medium-skin-tone', A(ground=False, size=520, y=346)), 'builder': ('man-construction-worker-medium-skin-tone', A(ground=False, size=520, y=346)), 'astronaut': ('man-astronaut-medium-light-skin-tone', A(ground=False, size=520, y=346, back='night')), 'princess': ('princess-medium-light-skin-tone', A(ground=False, size=520, y=346)),
    # the body
    'ear': ('ear-medium-light-skin-tone', A(ground=False)), 'nose': ('nose-medium-light-skin-tone', A(ground=False)), 'eye': ('eye', A(ground=False, size=470)), 'mouth': ('mouth', A(ground=False, size=460)), 'foot': ('foot-medium-light-skin-tone', A(ground=False)), 'tooth': ('tooth', A(back='sea', ground=False, size=400)), 'tongue': ('tongue', A(ground=False, size=420)),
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
    return svg(shadow(300, 462, 200, 14) + p(d, grad([(0, '#FFFFFF'), (1, '#CFE0EE')]), 'stroke="#B9CBDA" stroke-width="4"') + inside(d, ''.join(ln(q, '#9DB6CB', 5, .45) for q in ('M120 210Q160 240 170 290', 'M480 210Q440 240 430 290', 'M120 432Q160 404 172 356', 'M480 432Q440 404 428 356')) + blur(spl([(220, 270), (380, 270), (400, 360), (300, 390), (200, 360)]), '#fff', .9)), '#DCEBF5')

def blanket():
    d = spl([(96, 220, 'c'), (300, 200), (504, 220, 'c'), (516, 420), (500, 470, 'c'), (300, 486), (100, 470, 'c'), (84, 420)])
    b = ''.join(rc(x, 180, 52, 330, 0, c) for x, c in ((80, '#E0665A'), (184, '#F4C95D'), (288, '#6DB0A6'), (392, '#A98BC9'), (496, '#E0665A'))) + ''.join(rc(60, y, 480, 30, 0, '#fff', 'opacity=".28"') for y in (240, 320, 400))
    return svg(shadow(300, 484, 220, 14) + p(d, '#FBF1DE') + inside(d, b + blur(spl([(90, 440), (510, 440), (510, 500), (90, 500)]), '#7A4A30', .35)) + ln(d, '#C98A6A', 3, .5) + ''.join(ln(f'M{x} {478}v22', '#E8D3B0', 5) for x in range(108, 500, 20)))

def towel_():
    d = spl([(196, 150, 'c'), (404, 150, 'c'), (412, 300), (404, 470, 'c'), (300, 478), (196, 470, 'c'), (188, 300)])
    return svg(ln('M120 142H480', '#8F979D', 14) + el(120, 142, 15, 15, '#79838D') + el(480, 142, 15, 15, '#79838D') + p(d, grad([(0, '#F3B6C2'), (1, '#DE8799')])) + inside(d, rc(180, 400, 240, 14, 0, '#fff', 'opacity=".9"') + rc(180, 424, 240, 14, 0, '#fff', 'opacity=".9"') + blur(poly((188, 150), (230, 150), (226, 480), (180, 480)), '#A24A60', .3) + blur(poly((340, 150), (366, 150), (370, 480), (338, 480)), '#A24A60', .22)) + ''.join(ln(f'M{x} 474v16', '#E9A3B1', 5) for x in range(204, 404, 16)), '#E7F1F1')

def lamp():
    return svg(FLOOR(450) + rc(90, 430, 420, 28, 6, WOOD()) + p(spl([(300, 90), (520, 420), (80, 420)]), '#FFE9A8', 'opacity=".55" filter="url(#sm)"') + el(300, 420, 82, 15, '#8A5F33') + p(limb([(300, 414, 30), (300, 372, 16), (300, 318, 12), (300, 268, 9)]), grad([(0, '#5C93C8'), (1, '#2F66A0')])) + p(poly((228, 120), (372, 120), (430, 276), (170, 276)), grad([(0, '#FFE39A'), (1, '#F7B84A')])) + ln('M170 276H430M228 120H372', '#D9932F', 7))

def tv():
    return svg(FLOOR(470) + rc(70, 440, 460, 92, 10, WOOD()) + ln('M300 444V532', '#7E5128', 4, .5) + rc(240, 408, 120, 34, 4, '#3A4048') + rc(64, 104, 472, 312, 18, '#23282D') + rc(80, 120, 440, 276, 6, grad([(0, '#BFE0F1'), (1, '#E8F5E1')])) + p('M80 330Q300 300 520 330V396H80Z', '#8CC463') + icon('guide-dog', 300, 272, 170) + icon('sun', 454, 172, 72) + ln('M96 200L170 132', '#fff', 10, .5))

def sofa():
    g = lambda: grad([(0, '#6DB0A6'), (1, '#3E857A')])
    return svg(FLOOR(470) + shadow(300, 524, 240, 13) + rc(96, 180, 408, 240, 46, g()) + rc(112, 200, 184, 170, 30, '#7FC0B6') + rc(304, 200, 184, 170, 30, '#7FC0B6') + rc(100, 340, 400, 120, 20, g()) + rc(118, 336, 178, 70, 18, '#8FCBC2') + rc(304, 336, 178, 70, 18, '#8FCBC2') + rc(56, 276, 76, 210, 34, g()) + rc(468, 276, 76, 210, 34, g()) + rc(90, 484, 26, 36, 6, '#7A5330') + rc(484, 484, 26, 36, 6, '#7A5330') + p(spl([(196, 250), (270, 244), (276, 322), (204, 330)]), '#F4C95D'))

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
    return svg(GRASS(450) + icon('playground-slide', 196, 330, 330) + grp(ln('M120 540L176 120L232 540M368 540L424 120L480 540', '#C4483E', 15) + ln('M160 120H440', '#8E2E28', 18) + ln('M222 124L230 420M290 124L282 420M330 124L338 440M392 124L384 440', '#8A949D', 7) + rc(218, 414, 76, 18, 8, '#3E6A9C') + rc(326, 434, 76, 18, 8, '#3E6A9C'), 'translate(258 206) scale(.58)') + p('M40 548Q150 500 262 548V576H40Z', '#E9D3A0') + grp(icon('bucket', 0, 0, 62), 'translate(196 548)') + icon('deciduous-tree', 540, 250, 150))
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
    """A splash of one color, with the brush that made it."""
    splash = spl([(110, 330), (130, 232), (214, 226), (236, 150), (330, 158), (380, 214), (470, 220), (508, 310), (452, 372), (470, 450), (380, 476), (318, 438), (240, 486), (170, 440)])
    drops = ''.join(el(x, y, r, r, c, f'stroke="{d}" stroke-width="3"') for x, y, r in ((92, 180, 20), (128, 500, 15), (520, 492, 22), (420, 110, 14)))
    return svg(p(splash, c, f'stroke="{d}" stroke-width="5"') + drops + blur(spl([(190, 270), (290, 200), (330, 220), (230, 300)]), '#fff', .5) + grp(icon('paintbrush', 0, 0, 300, colors={'#f09300': c, '#c67100': d, '#1565c0': '#B98352', '#2196f3': '#E3BC88'}), 'translate(420 190)'), back)
COLORS = {'red': ('#E53935', '#B3211E'), 'blue': ('#2F7FD6', '#1D5BA3'), 'yellow': ('#FFD32E', '#D9A300'), 'green': ('#43A653', '#2B7638'), 'orange_color': ('#F7892B', '#C96410'), 'purple': ('#8E55C8', '#653698'), 'pink': ('#F48FB6', '#D0608D'), 'black': ('#2B2B2D', '#000000'), 'white': ('#FFFFFF', '#B9C2C9'), 'brown': ('#8A5A35', '#5E3B1C')}
for _n, (_c, _d) in COLORS.items(): globals()[_n] = (lambda c, d, b: lambda: paint(c, d, b))(_c, _d, '#9FB6C6' if _n == 'white' else '#FCFAF5')

# ---------- places ----------
def shop():
    return svg(GRASS() + icon('convenience-store', 300, 284, 480) + rc(122, 42, 186, 152, 12, '#F2683C') + icon('basket', 180, 118, 88) + icon('bread', 254, 120, 80))
def forest():
    return svg(GRASS(430) + ''.join(icon(n, x, y, z) for n, x, y, z in (('evergreen-tree', 110, 250, 300), ('deciduous-tree', 250, 230, 290), ('evergreen-tree', 400, 236, 320), ('deciduous-tree', 530, 262, 280), ('evergreen-tree', 190, 380, 310), ('evergreen-tree', 500, 400, 300), ('deciduous-tree', 340, 404, 300))) + icon('mushroom', 84, 536, 70))
def kitchen():
    o = rc(0, 0, 600, 600, 0, '#F6EBD8') + ''.join(ln(f'M0 {y}H600', '#fff', 4, .9) for y in (190, 240, 290)) + ''.join(ln(f'M{x} 150V330', '#fff', 4, .9) for x in range(50, 600, 60)) + rc(0, 510, 600, 90, 0, '#D9BC95')
    o += rc(20, 20, 250, 130, 10, WOOD()) + ln('M145 24V146', '#7E5128', 4, .6) + rc(330, 20, 250, 130, 10, WOOD()) + ln('M455 24V146', '#7E5128', 4, .6) + ''.join(el(x, 126, 6, 6, '#F0D28A') for x in (132, 158, 442, 468))
    o += rc(0, 330, 600, 24, 0, '#8A949D') + rc(0, 354, 600, 170, 0, grad([(0, '#D9A566'), (1, '#B98352')])) + ''.join(ln(f'M{x} 358V520', '#7E5128', 4, .6) for x in (200, 400)) + rc(214, 372, 172, 140, 10, '#3A4048') + rc(234, 410, 132, 82, 8, '#20252A') + ''.join(el(x, 390, 7, 7, '#C9D0D6') for x in (246, 282, 318, 354))
    return svg(o + icon('shallow-pan-of-food', 300, 282, 0.1) + icon('pot-of-food', 300, 272, 150) + icon('bread', 90, 282, 110) + icon('bell-pepper', 480, 290, 84) + icon('tomato', 540, 296, 76))
def bedroom():
    o = FLOOR(430, '#DDE6F2') + rc(330, 60, 190, 190, 8, '#fff') + rc(344, 74, 162, 162, 0, grad([(0, '#1D2B57'), (1, '#3A4C85')])) + icon('crescent-moon', 425, 150, 92)
    w = WOOD(); o += rc(40, 210, 26, 320, 8, w) + rc(470, 330, 26, 200, 8, w) + rc(56, 380, 424, 90, 8, '#EDF1F7') + p(spl([(74, 330), (150, 316), (210, 340), (206, 392), (78, 394)]), '#fff', 'stroke="#C9D6E4" stroke-width="3"') + p(spl([(190, 372, 'c'), (330, 356), (474, 366, 'c'), (478, 484, 'c'), (190, 484, 'c')]), grad([(0, '#E97F72'), (1, '#C4483E')])) + rc(56, 470, 424, 22, 6, w)
    return svg(o + icon('teddy-bear', 246, 330, 110) + grp(lamp_small(), 'translate(520 300)'))
def lamp_small(): return rc(-50, 130, 100, 110, 6, WOOD()) + el(0, 128, 28, 7, '#8A5F33') + ln('M0 124V70', '#8A5F33', 8) + p(poly((-22, 14), (22, 14), (40, 74), (-40, 74)), '#FFD778')
# noto: strawberry red-heart sun guide-dog droplet crescent-moon star thong-sandal crayon evergreen-tree deciduous-tree mushroom shallow-pan-of-food convenience-store basket bread bell-pepper tomato bucket
