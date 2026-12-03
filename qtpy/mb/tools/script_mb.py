"""Guion de "La marca más famosa de cada país": escribe data/countries.json, data/script.json (orden y textos)
y los trabajos de voz para ElevenLabs (2 tomas por línea)."""
import json, sys
sys.path.insert(0, '/home/claude/mb/tools'); sys.path.insert(0, '/home/claude/qt/tools')
import brands, countries_all as C
from num2words import num2words
class _N(dict):
    def __missing__(self, k): return num2words(k, lang='es')
NARR = 'gpMzl7dbkfC9dIxAqQZT'
VOICE = {'MEX': '9ZVfdvBemUaGEWZgCiv0', 'USA': 'SIpDYvpsUzCaJ0WmnSA8', 'BRA': 'ZuuXsIgssLuaZ8Slz3yX', 'ESP': 'j1FA2WmkBpQd2hSw1caE',
         'GBR': 'xuWkhjhJVDpt7iU0oRDd', 'ARG': 'N6aRe3hk1YqaHDtQpTAH', 'PRK': '6ZDFxWiAykFxCoe683WK'}
BALL = {'MEX': '¡La cerveza mexicana más vendida del mundo, güey!',
        'USA': 'Apple, Google, Amazon... ¡pero la Coca-Cola es la Coca-Cola!',
        'ARG': '¡Che, y el dulce de leche también es nuestro!',
        'BRA': '¡Para la playa, para la ciudad... y hasta para una boda!',
        'ESP': '¡Y Zara está en todo el mundo, tío!',
        'GBR': 'Very elegant... ¡y carísimo!'}
NUM = _N({1: 'uno', 2: 'dos', 3: 'tres', 4: 'cuatro', 5: 'cinco', 6: 'seis', 7: 'siete', 8: 'ocho', 9: 'nueve', 10: 'diez', 11: 'once',
       12: 'doce', 13: 'trece', 14: 'catorce', 15: 'quince', 16: 'dieciséis', 17: 'diecisiete', 18: 'dieciocho', 19: 'diecinueve', 20: 'veinte',
       21: 'veintiún', 22: 'veintidós', 23: 'veintitrés', 24: 'veinticuatro', 25: 'veinticinco', 26: 'veintiséis', 27: 'veintisiete',
       28: 'veintiocho', 29: 'veintinueve', 30: 'treinta', 31: 'treinta y un', 32: 'treinta y dos', 33: 'treinta y tres', 34: 'treinta y cuatro',
       35: 'treinta y cinco', 36: 'treinta y seis', 37: 'treinta y siete', 38: 'treinta y ocho', 39: 'treinta y nueve', 40: 'cuarenta'})
# El Vaticano pasa a Europa (no hay región aparte)
_R = {r: list(cs) for r, cs in C.REGIONS if r != 'EL MÁS PEQUEÑO'}
_R['EUROPA'].append(('VAT', 'Vaticano', 'Vatican City'))
# orden pedido: Europa -> Asia -> América del Norte (con Centroamérica y Caribe) -> América del Sur -> Oceanía (-> África)
REGIONS = [(r, _R[r]) for r in ['EUROPA', 'ASIA', 'NORTEAMÉRICA Y CENTROAMÉRICA', 'EL CARIBE', 'SUDAMÉRICA', 'OCEANÍA', 'ÁFRICA']]
SKIP = {r: [(i, n) for i, n, _ in cs if i not in brands.B] for r, cs in REGIONS}
def names(lst, k=3): return ', '.join(n for _, n in lst[:k])
GROUP_TEXT = {
 'EL CARIBE': ('g_CAR', f"¿Y el resto del Caribe? {names(SKIP['EL CARIBE'])}... sus marcas casi no salen de las islas. Lo más famoso que tienen... son sus playas."),
 'EUROPA': ('g_EUR', f"En Europa quedan {NUM[len(SKIP['EUROPA'])]} países, como Andorra, Mónaco, Serbia o el Vaticano, sin ninguna marca que se conozca fuera de casa. ¿Se te ocurre alguna? Déjala en los comentarios."),
 'ASIA': ('g_ASI', f"Y en el resto de Asia, desde Mongolia hasta Nepal, sus marcas casi no se conocen fuera. ¿Y Corea del Norte? Mejor no preguntar."),
 'OCEANÍA': ('g_OCE', "En las islas del Pacífico pasa algo curioso: lo más famoso de Tuvalu es su dominio de internet, punto te ve, que le deja millones de dólares al año."),
 'ÁFRICA': ('g_AFR', "Y en el resto de África, las marcas más queridas son locales: cervezas, refrescos y compañías de móvil que casi no salen de sus fronteras."),
}
SPECIALS = [
 {'id': 'spA', 'after': 'USA', 'type': 'coke',
  'lines': [('spAa', 'Por cierto: Coca-Cola se vende en más de doscientos países y territorios.'),
            ('spAb', 'Pero hay dos países donde, oficialmente, no se puede comprar: Cuba... y Corea del Norte.'),
            ('c_spA', '¿Coca-Cola? Nosotros tenemos la nuestra.', 'PRK')]},
 {'id': 'spB', 'after': 'g_CAR', 'type': 'rum',
  'lines': [('spBa', '¿Te has fijado? En el Caribe casi todo es ron.'),
            ('spBb', 'Y el ron más famoso del mundo, Bacardí, nació en Cuba en mil ochocientos sesenta y dos... aunque hoy su sede está en las Bermudas.')]},
 {'id': 'spC', 'after': 'CHL', 'type': 'quiz',
  'lines': [('spCa', 'Vamos con un juego. ¿De dónde crees que es Häagen-Dazs?', 'Vamos con un juego. ¿De dónde crees que es Jáguen Dazs?'),
            ('spCb', '¡De Estados Unidos! El nombre se lo inventaron para que sonara a danés.'),
            ('spCc', '¿Y Pandora? Esa sí es danesa. Y Fila nació en Italia... pero hoy es de una empresa de Corea del Sur.')]},
 {'id': 'spD', 'after': 'DEU', 'type': 'versus',
  'lines': [('spDa', 'En Alemania hay una historia increíble: dos hermanos, Adi y Rudolf Dassler, fabricaban zapatillas juntos.', 'En Alemania hay una historia increíble: dos hermanos, Adi y Rúdolf Dásler, fabricaban zapatillas juntos.'),
            ('spDb', 'Se pelearon, cada uno montó su propia marca en el mismo pueblo... y así nacieron Adidas y Puma.')]},
 {'id': 'spE', 'after': 'g_EUR', 'type': 'owners',
  'lines': [('spEa', 'Ojo, porque algunas marcas europeas ya no son de su país.'),
            ('spEb', 'Rolls-Royce es de la alemana BMW. Volvo, de la china Geely. Y Jaguar y Land Rover, de la india Tata.', 'Rolls Royce es de la alemana Be Eme Uve. Volvo, de la china Yíli. Y Yáguar y Land Róver, de la india Tata.')]},
 {'id': 'spF', 'after': 'THA', 'type': 'redbull',
  'lines': [('spFa', 'Y aquí viene lo curioso: Krating Daeng es el Red Bull original.', 'Y aquí viene lo curioso: Kráting Dang es el Red Bull original.'),
            ('spFb', 'Un austriaco lo probó en un viaje a Asia, se asoció con su creador... y en mil novecientos ochenta y siete lanzó Red Bull en Austria.')]},
 {'id': 'spG', 'after': 'g_ASI', 'type': 'origins',
  'lines': [('spGa', 'Muchas de estas marcas empezaron haciendo cosas muy distintas.'),
            ('spGb', 'Nokia fabricaba papel y botas de goma. Samsung vendía pescado seco. Toyota hacía telares. Y Nintendo... cartas.')]},
 {'id': 'spH', 'after': 'g_AFR', 'type': 'rank',
  'lines': [('spHa', 'Y para terminar: estas son las diez marcas más valiosas del mundo en dos mil veintiséis, según Interbrand.'),
            ('spHb', 'Apple, Microsoft, Google, Amazon, Samsung, Nvidia, Instagram, Coca-Cola, Toyota y YouTube.', 'Apple, Maicrosoft, Gugel, Ámazon, Samsung, Envidia, Instagram, Coca-Cola, Toyota y YouTube.'),
            ('spHc', 'Ocho de las diez son de Estados Unidos.')]},
]
HOOK = [('h1', 'Cada país del mundo tiene una marca de la que presume.'),
        ('h2', 'Algunas las conoces de toda la vida... y otras te van a sorprender.'),
        ('h3', 'Hoy vamos país por país a ver cuál es la marca más famosa de cada uno: comida y bebida, tecnología, motor y viajes... o moda y otras cosas.'),
        ('h4', 'Y ojo, que por el camino hay historias muy locas. ¡Empezamos!')]

countries, lines, order = [], {}, []
def add(i, text, say=None, voice=NARR, who=None):
    import re
    say = re.sub(r'\b(1[0-9]{3})\b', lambda m: num2words(int(m.group(1)), lang='es'), say or text)
    lines[i] = {'id': i, 'text': text, 'say': say, 'voice': voice, 'who': who}; order.append(i)
for i, tx in HOOK: add(i, tx)
SPA = {}
for sp in SPECIALS: SPA.setdefault(sp['after'], []).append(sp)
def add_specials(key):
    for sp in SPA.get(key, []):
        for ln in sp['lines']:
            if ln[0].startswith('c_'): add(ln[0], ln[1], voice=VOICE[ln[2]], who=ln[2])
            else: add(ln[0], ln[1], ln[2] if len(ln) > 2 else None)
for r, cs in REGIONS:
    for iso, name, _ in cs:
        if iso not in brands.B: continue
        brand, say, sec, kind, wiki, extra = brands.B[iso]
        if iso == 'MEX': extra = None          # lo dice la bola
        countries.append({'iso': iso, 'name': name, 'region': r, 'brand': brand, 'sec': sec, 'kind': kind})
        tx = f'{name}: {brand}.' + (f' {extra}' if extra else '')
        sy = f'{name}: {say}.' + (f' {extra}' if extra else '')
        add('n_' + iso, tx, sy)
        if iso in BALL: add('c_' + iso, BALL[iso], voice=VOICE[iso], who=iso)
        add_specials(iso)
    if r in GROUP_TEXT:
        gid, gt = GROUP_TEXT[r]
        add(gid, gt, gt.replace('punto te ve', 'punto te uve'))
        add_specials(gid)
secn = {s: sum(1 for c in countries if c['sec'] == s) for s, _, _ in brands.SECTORS}
END = [('e1', 'Y este es el resultado final.'),
       ('e2', f"Comida y bebida: {NUM[secn['BEB']]} países. Tecnología: {NUM[secn['TEC']]}. Motor y viajes: {NUM[secn['MOT']]}. Y moda y otras cosas: {NUM[secn['MOD']]}."),
       ('e3', '¿Cuál es la marca más famosa de tu país? Te leo en los comentarios.')]
for i, tx in END: add(i, tx)
groups = [{'id': GROUP_TEXT[r][0], 'region': r, 'isos': [i for i, _ in SKIP[r]]} for r, _ in REGIONS if r in GROUP_TEXT]
json.dump(countries, open('/home/claude/mb/data/countries.json', 'w'), ensure_ascii=False, indent=1)
json.dump({'order': order, 'lines': lines, 'groups': groups, 'specials': [{k: v for k, v in sp.items() if k != 'lines'} | {'ids': [l[0] for l in sp['lines']]} for sp in SPECIALS],
           'sectors': secn}, open('/home/claude/mb/data/script.json', 'w'), ensure_ascii=False, indent=1)
if __name__ == '__main__':
    print(len(countries), 'países;', len(order), 'líneas;', secn, {g['id']: len(g['isos']) for g in groups})
    print(sum(len(lines[i]['text']) for i in order), 'caracteres')
    for i in order[:12] + order[-6:]: print(i, '|', lines[i]['say'])
