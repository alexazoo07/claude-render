# define las miniaturas (5 por video, + 5 en ingles pa cruz y lang)
import json
def L(k, id, off=0):
    t = json.load(open(f'src/gen/tl/{k}.json')); return t['lines'][id]['st'] + off
B = lambda iso, x, y, s, mood, open=0: {'iso': iso, 'x': x, 'y': y, 's': s, 'mood': mood, 'open': open}
G = lambda t, x, y, c, r=-4, fs=110: {'t': t, 'x': x, 'y': y, 'c': c, 'r': r, 'fs': fs}
TH = {}
for lg, tx in [('es', dict(t1='¿CUÁNTO TARDARÍAS', t1b='EN CRUZAR TU PAÍS?', d197='197 DÍAS', m12='12 MIN', d101='101 DÍAS', ch='CHILE > ARGENTINA', y13='13 AÑOS', w='CRUZAR EL MUNDO A PIE', q='¿CUÁL ES EL MÁS LARGO?', walk='ANDANDO 🚶')),
               ('en', dict(t1='HOW LONG TO CROSS', t1b='YOUR COUNTRY?', d197='197 DAYS', m12='12 MIN', d101='101 DAYS', ch='CHILE > ARGENTINA', y13='13 YEARS', w='WALKING THE WHOLE WORLD', q='WHICH IS THE LONGEST?', walk='ON FOOT 🚶'))]:
    k = f'cruz_{lg}'
    TH[f'cruz{lg}1'] = {'tl': k, 'frame': L(k, 'r2', 260), 'top': tx['t1'], 'bot': tx['t1b'], 'balls': [B('RUS', 1500, 560, 420, 'shock', 0.6)], 'badges': [G(tx['d197'], 560, 560, '#ee4646', -5, 130)]}
    TH[f'cruz{lg}2'] = {'tl': k, 'frame': L(k, 'end1', 200), 'top': tx['walk'], 'bot': tx['q'], 'balls': [B('VAT', 430, 560, 300, 'happy'), B('RUS', 1490, 560, 420, 'shock', 0.6)], 'badges': [G(tx['m12'], 430, 790, '#2fbf63', -5, 90), G(tx['d197'], 1490, 840, '#ee4646', 4, 100)]}
    TH[f'cruz{lg}3'] = {'tl': k, 'frame': L(k, 's11', 30), 'top': tx['ch'], 'bot': tx['d101'], 'balls': [B('CHL', 620, 560, 380, 'love'), B('ARG', 1320, 600, 320, 'angry')]}
    TH[f'cruz{lg}4'] = {'tl': k, 'frame': L(k, 'end1', 200), 'top': tx['w'], 'balls': [B('BRA', 1520, 560, 330, 'shock', 0.5)], 'badges': [G(tx['y13'], 700, 560, '#ffd23f', -5, 150)]}
    TH[f'cruz{lg}5'] = {'tl': k, 'frame': L(k, 'n3', 200), 'top': tx['t1'], 'bot': tx['t1b'], 'balls': [B('USA', 600, 560, 340, 'shock', 0.5), B('MEX', 1050, 620, 280, 'happy'), B('CAN', 1460, 560, 320, 'curious')]}
for lg, tx in [('es', dict(t='¿Y SI LOS IDIOMAS', b='FUERAN PAÍSES?', es='HISPANIA', en='ANGLOLANDIA', hi='1.700 MILLONES', vs='HISPANIA vs ANGLOLANDIA', map='EL NUEVO MAPA', n7='7 🏆')),
               ('en', dict(t='WHAT IF LANGUAGES', b='WERE COUNTRIES?', es='HISPANIA', en='ANGLOLAND', hi='1.7 BILLION', vs='HISPANIA vs ANGLOLAND', map='THE NEW WORLD MAP', n7='7 🏆'))]:
    k = f'lang_{lg}'
    TH[f'lang{lg}1'] = {'tl': k, 'frame': L(k, 'end3', 120), 'top': tx['t'], 'bot': tx['b'], 'balls': [B('MEX', 520, 560, 330, 'happy'), B('USA', 1400, 560, 330, 'shock', 0.5)]}
    TH[f'lang{lg}2'] = {'tl': k, 'frame': L(k, 'e2', 120), 'top': tx['es'], 'bot': tx['b'], 'balls': [B('ESP', 700, 580, 300, 'love'), B('ARG', 1200, 600, 300, 'happy')], 'badges': [G(tx['n7'], 1600, 330, '#ffd23f', 5, 150)]}
    TH[f'lang{lg}3'] = {'tl': k, 'frame': L(k, 'i2', 100), 'top': tx['t'], 'bot': tx['hi'], 'balls': [B('IND', 700, 560, 330, 'shock', 0.6), B('PAK', 1200, 560, 330, 'angry')]}
    TH[f'lang{lg}4'] = {'tl': k, 'frame': L(k, 'end1', 200), 'top': tx['map'], 'bot': tx['b']}
    TH[f'lang{lg}5'] = {'tl': k, 'frame': L(k, 'n3', 150), 'top': tx['vs'], 'bot': tx['b'], 'balls': [B('MEX', 560, 580, 340, 'angry'), B('GBR', 1360, 580, 340, 'shock', 0.5)]}
k = 'elim_es'
TH['elim1'] = {'tl': k, 'frame': L(k, 'r1t', 60), 'top': 'SI TU PAÍS HABLA', 'bot': 'ESTOS IDIOMAS, DESAPARECE', 'balls': [B('ARG', 620, 560, 330, 'shock', 0.6), B('ESP', 1300, 560, 330, 'angry')]}
TH['elim2'] = {'tl': k, 'frame': L(k, 'w1', 200), 'top': 'EL ÚLTIMO EN PIE', 'bot': '37 IDIOMAS', 'balls': [B('BOL', 960, 570, 420, 'love')]}
TH['elim3'] = {'tl': k, 'frame': L(k, 'r1t', 60), 'top': '1 IDIOMA = ELIMINADO', 'bot': '¿Y TU PAÍS?', 'balls': [B('MEX', 500, 560, 300, 'shock', 0.6), B('BRA', 960, 560, 300, 'sad'), B('USA', 1420, 560, 300, 'angry')]}
TH['elim4'] = {'tl': k, 'frame': L(k, 'r16a', 100), 'top': 'SOLO PUEDE QUEDAR UNO', 'balls': [B('ZWE', 620, 580, 340, 'happy'), B('BOL', 1300, 580, 340, 'curious')], 'badges': [G('16', 620, 860, '#ee4646', -5, 100), G('37', 1300, 860, '#2fbf63', 5, 100)]}
TH['elim5'] = {'tl': k, 'frame': L(k, 'r2l', 60), 'top': 'SI TU PAÍS HABLA', 'bot': 'ESTOS IDIOMAS, DESAPARECE', 'balls': [B('IND', 620, 560, 330, 'shock', 0.6), B('CAN', 1300, 560, 330, 'sad')], 'badges': [G('❌', 960, 560, '#ffffff', 0, 200)]}
k = 'chef_es'
TH['chef1'] = {'tl': k, 'frame': L(k, 'f7', 200), 'top': '¿QUIÉN GANARÍA UN', 'bot': 'MUNDIAL DE COCINA?', 'balls': [B('ITA', 560, 570, 330, 'love'), B('PER', 1360, 570, 330, 'happy')], 'badges': [G('🍕', 830, 520, '#ffffff', 0, 200), G('🐟', 1090, 520, '#ffffff', 0, 200)]}
TH['chef2'] = {'tl': k, 'frame': L(k, 'b1', 150), 'top': 'MUNDIAL DE COCINA', 'bot': 'ITALIA vs ARGENTINA', 'balls': [B('ITA', 560, 560, 350, 'happy'), B('ARG', 1360, 560, 350, 'angry')], 'badges': [G('🍕', 820, 760, '#ffffff', 0, 200), G('🥩', 1100, 760, '#ffffff', 0, 200)]}
TH['chef3'] = {'tl': k, 'frame': L(k, 'f7', 200), 'top': 'LA MEJOR COMIDA', 'bot': 'DEL MUNDO', 'balls': [B('ITA', 960, 560, 400, 'love')], 'badges': [G('🏆', 1450, 470, '#ffd23f', 5, 220)]}
TH['chef4'] = {'tl': k, 'frame': L(k, 'c9', 150), 'top': '¿PERÚ O PORTUGAL?', 'bot': 'POR UNA CENTÉSIMA', 'balls': [B('PER', 600, 570, 350, 'shock', 0.5), B('PRT', 1320, 570, 350, 'curious')]}
TH['chef5'] = {'tl': k, 'frame': L(k, 'a2', 100), 'top': '32 PAÍSES', 'bot': 'MUNDIAL DE COCINA', 'balls': [B('MEX', 480, 560, 290, 'happy'), B('ESP', 960, 560, 290, 'angry'), B('ARG', 1440, 560, 290, 'shock', 0.5)], 'badges': [G('🌮', 480, 330, '#ffffff', 0, 200), G('🥘', 960, 330, '#ffffff', 0, 200), G('🥩', 1440, 330, '#ffffff', 0, 200)]}
json.dump(TH, open('src/gen/thumbs.json', 'w'), ensure_ascii=False, indent=0)
print(len(TH))
