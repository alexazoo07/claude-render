# ¿Cuanto tardarias en cruzar cada pais? (es + en)
import json, os, sys
sys.path.insert(0, os.path.dirname(__file__))
from lib import *
D = os.path.dirname(__file__)
CX = json.load(open(f'{D}/cross.json')); CO = json.load(open(f'{D}/countries.json'))
OV = {'VAT': 1.05}  # el vaticano mide algo mas de 1 km
def km(k): return OV.get(k, CX[k]['d'])
def days(k): return km(k) / 40  # 5 km/h x 8 h/dia
def cat(k):
    d = days(k)
    return '#2fbf63' if d < 7 else '#ffd23f' if d < 30 else '#ff8c2e' if d < 90 else '#ee4646'
def tdur(h):  # horas -> texto
    if h < 1: m = max(1, round(h * 60)); return T(f'{m} min')
    if h < 48 and h < 10: return T(f'{h:.1f} h'.replace('.0 h', ' h').replace('.', ','), f'{h:.1f} h'.replace('.0 h', ' h'))
    return T(f'{round(h)} h')
def tdays(dd, hours):
    if dd < 1: return tdur(hours)
    n = round(dd) if dd >= 3 else round(dd, 1)
    s = str(n).replace('.', ',')
    return T(f'{s} días' if n != 1 else '1 día', f'{str(n)} days' if n != 1 else '1 day')
def chips(k):
    d = km(k)
    return [{'e': '1f6b6', 't': tdays(d / 40, d / 5)}, {'e': '1f6b2', 't': tdays(d / 160, d / 20)}, {'e': '1f697', 't': tdur(d / 90)}, {'e': '2708', 't': tdur(d / 850)}]
def nm(k): return T(CO[k]['es'], CO[k]['en']) if k in CO else T(k)
def card(k, w=None, p=0.0, **kw):
    return E('card', iso=k, title=nm(k), sub=T(f'{km(k):,} km'.replace(',', '.') if km(k) >= 2 else f'{km(k):.2f} km'.replace('.', ','), f'{km(k):,} km' if km(k) >= 2 else f'{km(k):.2f} km'), chips=chips(k), w=w, p=p, **kw)
def show(k, w=None, pad=0.8, p=0.0, extra=(), we=None):
    # camara + levantar + pintar + ruta
    a = ne(*CX[k]['a']); b = ne(*CX[k]['b']); x = dict(w=w, p=p, we=we)
    return [E('cam', **fitcam([k] + list(extra), pad), **x), E('lift', iso=k, **x), E('route', a=a, b=b, dt=30, **x), E('paint', iso=[k], c=cat(k), dt=40, until=9999, **x)]
TAGC = lambda k: cat(k)
def group(ks, w=None, p=0.0, stagger=10, we=None):
    ks = [k for k in ks if k in CX and (k in W or k == 'GBR')]
    return [E('paint', iso=ks, c=[cat(k) for k in ks], stg=stagger, w=w, we=we, p=p, until=9999),
            E('tags', items=[{'iso': k, 't': tdays(days(k), km(k) / 5), 'c': cat(k)} for k in ks], stg=stagger, w=w, we=we, p=p)]
SOV = [k for k, v in CO.items() if (v['un'] or k in ('TWN', 'KOS')) and k in CX and (k in W or k == 'GBR')]
def region(r, sub=None, excl=()):
    return [k for k in SOV if CO[k]['reg'] == r and (sub is None or CO[k]['sub'] in sub) and k not in excl]

S = Spec('cruz', ('es', 'en'))
LEG = [{'c': '#2fbf63', 't': T('< 1 semana', '< 1 week')}, {'c': '#ffd23f', 't': T('< 1 mes', '< 1 month')}, {'c': '#ff8c2e', 't': T('< 3 meses', '< 3 months')}, {'c': '#ee4646', 't': T('+3 meses', '3+ months')}]
# ---------------- HOOK ----------------
S.sec('hook')
S.N('h1', 'Cruzar el Vaticano andando te lleva doce minutos.', 'Walking across Vatican City takes twelve minutes.',
    E('title', l1=T('¿CUÁNTO TARDARÍAS', 'HOW LONG WOULD IT TAKE'), l2=T('EN CRUZAR CADA PAÍS?', 'TO CROSS EVERY COUNTRY?'), until='h1'),
    E('cam', x=1920, y=480, z=0.62, d=1), E('cam', **fitcam(['VAT'], 0.06, zmax=60), p=0.2, d=110), E('lift', iso='VAT', p=0.3, until='h1'),
    E('big', l1=T('12 MIN'), l2=T('🚶'), w='doce', we='twelve', until=2.2))
S.N('h2', 'Cruzar Rusia... te lleva más de seis meses.', 'Crossing Russia takes more than six months.',
    E('cam', **fitcam(['RUS'], 0.95), d=70), E('lift', iso='RUS', until='h3'), E('route', a=ne(*CX['RUS']['a']), b=ne(*CX['RUS']['b']), p=0.2, until='h3'),
    E('big', l1=T('+6 MESES', '6+ MONTHS'), w='más', we='more', until=2.5))
S.C('h3', 'RUS', '[orgulloso] Seis meses... y eso si no te pilla el invierno.', '[proud] Six months... if winter doesn\'t catch you first.', mood='happy')
S.N('h4', 'Hoy cruzamos todos los países del mundo de punta a punta: andando, en bici, en coche y en avión.', 'Today we cross every country on Earth from end to end: on foot, by bike, by car and by plane.',
    E('cam', x=1915, y=900, z=0.5, d=90), E('flash', p=0.0), E('icons', items=['1f6b6', '1f6b2', '1f697', '2708'], w='andando', we='foot', until='h4'))
S.N('h5', '¿Cuál es el más largo de cruzar? Y quédate hasta Sudamérica, porque hay un país que te va a sorprender.', 'Which one takes the longest? And stay until South America, because one country there will surprise you.',
    E('cam', **fitcam(['CHL'], 0.7), w='sudamérica', we='south', d=80), E('lift', iso='CHL', w='sudamérica', we='south', until='h5'), E('q', iso='CHL', w='país', we='country', until='h5'))
# ---------------- REGLAS ----------------
S.sec('reglas')
S.N('l1', 'Las reglas: medimos la distancia más larga en línea recta dentro de cada país.', 'The rules: we measure the longest straight line inside each country.',
    E('cam', **fitcam(['ESP'], 0.8), d=80), E('lift', iso='ESP', until='l1'), E('route', a=ne(*CX['ESP']['a']), b=ne(*CX['ESP']['b']), w='distancia', we='longest', until='l1'))
S.N('l2', 'Andando vas a cinco kilómetros por hora, ocho horas al día. En bici, a veinte. En coche, a noventa, sin parar. Y en avión, a ochocientos cincuenta.', 'Walking at five kilometres an hour, eight hours a day. Cycling at twenty. Driving at ninety, non-stop. And flying at eight hundred and fifty.',
    E('rules', items=[{'e': '1f6b6', 't': T('5 km/h · 8 h/día', '5 km/h · 8 h/day')}, {'e': '1f6b2', 't': T('20 km/h · 8 h/día', '20 km/h · 8 h/day')}, {'e': '1f697', 't': T('90 km/h')}, {'e': '2708', 't': T('850 km/h')}], stg=[0, 'bici', 'coche', 'avión'], stge=[0, 'cycling', 'driving', 'flying'], until='l2'))
S.N('l3', 'Y pintamos el mapa: verde si lo cruzas andando en menos de una semana, amarillo si tardas menos de un mes, naranja hasta tres meses... y rojo si necesitas más. ¡Vamos!', 'And we paint the map: green if you can walk across in under a week, yellow under a month, orange up to three months... and red if it takes longer. Let\'s go!',
    E('legend', items=LEG, w='pintamos', we='paint', until=99999), E('cam', x=1915, y=900, z=0.5, d=80))
# ---------------- EUROPA ----------------
S.sec('europa', region=T('EUROPA', 'EUROPE'))
S.N('e1', 'Empezamos en Europa, y por lo más pequeño. El Vaticano mide poco más de un kilómetro de punta a punta.', 'We start in Europe, with the smallest. Vatican City is just over one kilometre from end to end.',
    E('region', t=T('EUROPA', 'EUROPE'), until=99999), *show('VAT', w='vaticano', we='vatican', pad=0.08), card('VAT', w='vaticano', we='vatican'))
S.N('e2', 'Andando, doce minutos. En coche... ni te da tiempo a meter tercera.', 'On foot, twelve minutes. By car... you won\'t even get to third gear.')
S.C('e3', 'VAT', '[tranquilo] Aquí se viene a rezar, hijo mío, no a correr.', '[calm] My child, you come here to pray, not to race.', mood='happy')
S.N('e4', 'Mónaco, San Marino, Liechtenstein y Andorra se cruzan andando en una sola mañana.', 'Monaco, San Marino, Liechtenstein and Andorra can all be walked across in a single morning.',
    E('cam', **fitcam(['MCO', 'SMR', 'LIE', 'AND'], 1.0), d=80), *group(['MCO', 'SMR', 'LIE', 'AND', 'MLT']))
S.N('e5', 'Luxemburgo ya pide dos días a pie... y en avión, seis minutos: despegas y ya estás aterrizando.', 'Luxembourg already takes two days on foot... and six minutes by plane: you take off and you\'re already landing.',
    *show('LUX', pad=0.35), card('LUX'))
S.N('e6', 'Países Bajos, Bélgica y Suiza rondan la semana andando. Aunque en bici, los neerlandeses lo cruzan en dos días.', 'The Netherlands, Belgium and Switzerland take about a week on foot. By bike, though, the Dutch cross theirs in two days.',
    E('cam', **fitcam(['NLD', 'BEL', 'CHE'], 0.9), d=80), *group(['NLD', 'BEL', 'CHE']), card('NLD', w='bici', we='bike'), E('lift', iso='NLD', w='bici', we='bike'))
S.C('e7', 'NLD', '[relajado] ¿Dos días? Yo voy en bici hasta a por el pan.', '[relaxed] Two days? I bike everywhere, even to buy bread.', mood='happy')
S.N('e8', 'Portugal: quinientos ochenta kilómetros. Dos semanas andando, seis horas y media en coche.', 'Portugal: five hundred and eighty kilometres. Two weeks on foot, six and a half hours by car.',
    *show('PRT', pad=0.7), card('PRT'))
S.N('e9', 'España y Francia, empatadas: unos mil setenta kilómetros. Casi un mes andando cada una.', 'Spain and France, tied: about one thousand and seventy kilometres. Almost a month on foot each.',
    E('cam', **fitcam(['ESP', 'FRA'], 0.85), d=80), E('lift', iso='ESP'), E('lift', iso='FRA', dt=20), E('paint', iso=['ESP', 'FRA'], c=[cat('ESP'), cat('FRA')], stg=12, until=9999), card('ESP', w='mil', we='thousand'), E('vsmini', a='ESP', b='FRA', t=T('≈ 1.078 km', '≈ 1,078 km'), w='empatadas', we='tied', until='e11'))
S.C('e10', 'ESP', '[indignado] ¿Empatado con Francia? ¡Pero si yo tengo más sol!', '[outraged] Tied with France? But I have way more sunshine!', mood='angry')
S.C('e11', 'FRA', '[burlón] El sol no cuenta, mon ami. Los kilómetros, sí.', '[mocking] Sunshine doesn\'t count, mon ami. Kilometres do.', mood='happy')
S.N('e12', 'Italia, con su bota, se estira hasta los mil ciento sesenta kilómetros: veintinueve días andando.', 'Italy, with its boot, stretches to one thousand one hundred and sixty kilometres: twenty-nine days on foot.',
    *show('ITA', pad=0.8), card('ITA'))
S.C('e12b', 'ITA', '[orgulloso] Veintinueve días... ¡y cada día, una pizza distinta!', '[proud] Twenty-nine days... and a different pizza every single day!', mood='happy')
S.N('e13', 'Alemania se queda en veintidós días, el Reino Unido en veinticuatro... y Ucrania, el país más grande que está entero en Europa, pasa del mes.', 'Germany takes twenty-two days, the United Kingdom twenty-four... and Ukraine, the largest country entirely in Europe, takes over a month.',
    E('cam', **fitcam(['GBR', 'UKR', 'DEU'], 0.95), d=90), *group(['DEU', 'GBR', 'UKR'], stagger=40), card('UKR', w='ucrania', we='ukraine'), E('lift', iso='UKR', w='ucrania', we='ukraine'))
S.N('e14', 'Y en el norte, Noruega: mil setecientos ochenta kilómetros de fiordos. Cuarenta y cinco días a pie.', 'And up north, Norway: one thousand seven hundred and eighty kilometres of fjords. Forty-five days on foot.',
    *show('NOR', pad=0.85), card('NOR'))
S.C('e15', 'NOR', '[serio] Y si vienes en invierno, suma otros veinte para quitar la nieve.', '[serious] And if you come in winter, add twenty more for shovelling snow.', mood='curious')
S.N('e15b', 'Suecia, su vecina, se queda en treinta y nueve días, y Finlandia en veintinueve.', 'Sweden, next door, takes thirty-nine days, and Finland twenty-nine.',
    E('cam', **fitcam(['SWE', 'FIN', 'NOR'], 0.9), d=80), *group(['SWE', 'FIN'], stagger=40))
S.N('e15c', 'Islandia, Irlanda y Grecia, en cambio, se cruzan en dos o tres semanas.', 'Iceland, Ireland and Greece, on the other hand, take two or three weeks.',
    E('cam', x=1800, y=420, z=1.2, d=80), *group(['ISL', 'IRL', 'GRC'], stagger=30))
EU_DONE = ['ISL', 'IRL', 'GRC', 'SWE', 'FIN', 'VAT', 'MCO', 'SMR', 'LIE', 'AND', 'MLT', 'LUX', 'NLD', 'BEL', 'CHE', 'PRT', 'ESP', 'FRA', 'ITA', 'DEU', 'GBR', 'UKR', 'NOR', 'RUS']
S.N('e16', 'El resto de Europa se cruza casi entero en menos de un mes. Aquí, con unas buenas zapatillas, llegas a todas partes.', 'The rest of Europe can almost all be crossed in under a month. Here, with good shoes, you can get anywhere.',
    E('cam', x=1990, y=430, z=1.55, d=90), *group(region('Europe', excl=EU_DONE), stagger=5))
# ---------------- AFRICA ----------------
S.sec('africa', region=T('ÁFRICA', 'AFRICA'))
S.N('f1', 'Bajamos a África, y aquí las distancias se disparan.', 'Down to Africa, where distances shoot up.',
    E('region', t=T('ÁFRICA', 'AFRICA'), until=99999), E('cam', x=2030, y=1040, z=0.95, d=90))
S.N('f2', 'Egipto: mil quinientos ochenta kilómetros. Cuarenta días andando junto al Nilo.', 'Egypt: one thousand five hundred and eighty kilometres. Forty days walking along the Nile.',
    *show('EGY', pad=0.75), card('EGY'))
S.C('f3', 'EGY', '[sonriente] Tranquilo, las pirámides llevan cuatro mil años esperándote.', '[smiling] Relax, the pyramids have been waiting for you for four thousand years.', mood='happy')
S.N('f4', 'Nigeria, treinta y seis días. Sudáfrica, cuarenta y seis.', 'Nigeria, thirty-six days. South Africa, forty-six.',
    E('cam', **fitcam(['NGA', 'ZAF'], 0.8), d=80), *group(['NGA', 'ZAF'], stagger=50), card('ZAF', w='sudáfrica', we='south'))
S.N('f5', 'Argelia, el país más grande de África, necesita cincuenta y tres días a pie... casi todos por el Sáhara.', 'Algeria, the biggest country in Africa, needs fifty-three days on foot... almost all of them in the Sahara.',
    *show('DZA', pad=0.8), card('DZA'))
S.N('f6', 'Pero el más largo en línea recta es la República Democrática del Congo: dos mil trescientos sesenta kilómetros. ¡Cincuenta y nueve días!', 'But the longest straight line belongs to the Democratic Republic of the Congo: two thousand three hundred and sixty kilometres. Fifty-nine days!',
    *show('COD', w='república', we='democratic', pad=0.8), card('COD', w='república', we='democratic'), E('big', l1=T('59 DÍAS', '59 DAYS'), w='cincuenta', we='fifty', until=2.4))
S.C('f7', 'COD', '[riendo] ¡Y con la selva más grande de África por el camino!', '[laughing] And with Africa\'s biggest rainforest along the way!', mood='happy')
S.N('f7b', 'Y Madagascar, una de las islas más grandes del planeta, se cruza en treinta y nueve días.', 'And Madagascar, one of the largest islands on the planet, takes thirty-nine days.',
    *show('MDG', pad=0.8), card('MDG'))
S.N('f7c', 'Libia y Sudán rondan los cincuenta días, y Etiopía, cuarenta y uno.', 'Libya and Sudan take around fifty days, and Ethiopia forty-one.',
    E('cam', **fitcam(['LBY', 'SDN', 'ETH'], 0.9), d=80), *group(['LBY', 'SDN', 'ETH'], stagger=30))
AF_DONE = ['LBY', 'SDN', 'ETH', 'MDG', 'EGY', 'NGA', 'ZAF', 'DZA', 'COD']
S.N('f8', 'Y el resto de África se pinta casi todo de naranja: entre uno y tres meses de caminata.', 'And the rest of Africa turns mostly orange: between one and three months of walking.',
    E('cam', x=2030, y=1040, z=0.95, d=80), *group(region('Africa', excl=AF_DONE), stagger=4))
# ---------------- ASIA ----------------
S.sec('asia', region=T('ASIA'))
S.N('g1', 'Asia ya es otra liga.', 'Asia is a whole other league.', E('region', t=T('ASIA'), until=99999), E('cam', x=2700, y=650, z=0.75, d=90))
S.N('g2', 'Japón parece pequeño, pero solo su isla principal mide mil doscientos cuarenta kilómetros: un mes andando.', 'Japan looks small, but its main island alone is one thousand two hundred and forty kilometres long: a month on foot.',
    *show('JPN', pad=0.8), card('JPN'))
S.C('g3', 'JPN', '[educado] Por eso inventamos el tren bala.', '[polite] That is why we invented the bullet train.', mood='happy')
S.N('g3b', 'Turquía, a caballo entre dos continentes, pide cuarenta y un días.', 'Turkey, straddling two continents, needs forty-one days.',
    *show('TUR', pad=0.8), card('TUR'))
S.C('g3c', 'TUR', '[orgulloso] ¡Desayunas en Europa y cenas en Asia!', '[proud] Breakfast in Europe, dinner in Asia!', mood='happy')
S.N('g4', 'Corea del Sur se cruza en trece días. Vietnam y Tailandia, en unos cuarenta y uno.', 'South Korea takes thirteen days. Vietnam and Thailand, about forty-one.',
    E('cam', **fitcam(['KOR', 'VNM', 'THA'], 0.85), d=80), *group(['KOR', 'VNM', 'THA'], stagger=40))
S.N('g5', 'Irán y Arabia Saudí casi empatan: dos mil doscientos setenta kilómetros. Cincuenta y siete días.', 'Iran and Saudi Arabia almost tie: two thousand two hundred and seventy kilometres. Fifty-seven days.',
    E('cam', **fitcam(['IRN', 'SAU'], 0.9), d=80), *group(['IRN', 'SAU'], stagger=30), card('SAU', w='cincuenta', we='fifty'))
S.C('g5b', 'SAU', '[orgulloso] Y por el camino no vas a cruzar ni un solo río: no tengo ninguno permanente.', '[proud] And you won\'t cross a single river on the way: I don\'t have any permanent ones.', mood='happy')
S.N('g6', 'La India sube a tres mil ochenta: setenta y siete días andando... y treinta y cuatro horas al volante, sin parar.', 'India goes up to three thousand and eighty: seventy-seven days on foot... and thirty-four hours behind the wheel, non-stop.',
    *show('IND', pad=0.85), card('IND'))
S.C('g7', 'IND', '[riendo] ¿Sin parar? ¡Con mi tráfico eso es imposible, amigo!', '[laughing] Non-stop? With my traffic, that\'s impossible, my friend!', mood='happy')
S.N('g7b', 'Y en las islas la cosa se complica: Indonesia tiene más de diecisiete mil, y Filipinas, más de siete mil.', 'And with islands it gets tricky: Indonesia has over seventeen thousand, and the Philippines over seven thousand.',
    E('cam', **fitcam(['IDN', 'PHL'], 0.9), d=80), *group(['IDN', 'PHL'], stagger=30))
S.N('g8', 'Kazajistán, el país sin mar más grande del mundo, pide setenta y cuatro días.', 'Kazakhstan, the world\'s largest landlocked country, needs seventy-four days.',
    *show('KAZ', pad=0.8), card('KAZ'))
S.N('g9', 'Y China: cinco mil kilómetros. Ciento veinticinco días andando, más de cuatro meses. El primer rojo del mapa.', 'And China: five thousand kilometres. One hundred and twenty-five days on foot, over four months. The first red on the map.',
    *show('CHN', pad=0.85), card('CHN'), E('big', l1=T('125 DÍAS', '125 DAYS'), w='ciento', we='hundred', until=2.4))
S.C('g10', 'CHN', '[serio] Y aunque lo cruces entero, en todo el país es la misma hora.', '[serious] And even if you cross all of me, it\'s the same time everywhere.', mood='curious')
S.N('cta', 'Si te está gustando el viaje, suscríbete: es gratis y ayuda muchísimo al canal.', 'If you\'re enjoying the trip, subscribe: it\'s free and it helps the channel a lot.',
    E('cta', p=0.1, until='cta'))
AS_DONE = ['IDN', 'PHL', 'TUR', 'JPN', 'KOR', 'VNM', 'THA', 'IRN', 'SAU', 'IND', 'KAZ', 'CHN']
S.N('g11', 'El resto de Asia se reparte entre el amarillo y el naranja... con Mongolia rozando los dos meses.', 'The rest of Asia is split between yellow and orange... with Mongolia close to two months.',
    E('cam', x=2700, y=650, z=0.75, d=80), *group(region('Asia', excl=AS_DONE), stagger=4))
# ---------------- OCEANIA ----------------
S.sec('oceania', region=T('OCEANÍA', 'OCEANIA'))
S.N('o1', 'En Oceanía, Nueva Zelanda: ochocientos cuarenta kilómetros en su isla más grande. Veintiún días.', 'In Oceania, New Zealand: eight hundred and forty kilometres on its biggest island. Twenty-one days.',
    E('region', t=T('OCEANÍA', 'OCEANIA'), until=99999), *show('NZL', pad=0.8), card('NZL'))
S.N('o2', 'Papúa Nueva Guinea, treinta y cinco. Y Australia...', 'Papua New Guinea, thirty-five. And Australia...',
    *group(['PNG']), E('cam', **fitcam(['AUS', 'PNG'], 0.85), d=80))
S.N('o3', 'Cuatro mil cuarenta kilómetros. ¡Ciento un días andando, casi todo por el desierto!', 'Four thousand and forty kilometres. One hundred and one days on foot, mostly through the desert!',
    *show('AUS', pad=0.85), card('AUS'), E('big', l1=T('101 DÍAS', '101 DAYS'), w='ciento', we='hundred', until=2.2))
S.C('o4', 'AUS', '[riendo] ¡Y lleva agua, colega, que aquí hasta los canguros se cansan!', '[laughing] And bring water, mate, even the kangaroos get tired out here!', mood='happy')
S.N('o5', 'En coche, cuarenta y cinco horas sin parar. Rojo.', 'By car, forty-five hours non-stop. Red.', *group([k for k in region('Oceania') if k not in ('NZL', 'PNG', 'AUS')], stagger=6))
# ---------------- NORTEAMERICA ----------------
S.sec('norte', region=T('NORTEAMÉRICA', 'NORTH AMERICA'))
S.N('n1', 'Saltamos a Norteamérica. México: tres mil trescientos kilómetros de punta a punta. Ochenta y tres días andando.', 'Over to North America. Mexico: three thousand three hundred kilometres end to end. Eighty-three days on foot.',
    E('region', t=T('NORTEAMÉRICA', 'NORTH AMERICA'), until=99999), *show('MEX', pad=0.85), card('MEX'))
S.C('n2', 'MEX', '[emocionado] ¡Ochenta y tres días, güey! Pero con tacos por el camino, ni te enteras.', '[excited] Eighty-three days, dude! But with tacos along the way, you won\'t even notice.', mood='happy')
S.N('n3', 'Estados Unidos, solo la parte continental: cuatro mil seiscientos cincuenta kilómetros. Ciento dieciséis días a pie.', 'The United States, just the mainland: four thousand six hundred and fifty kilometres. One hundred and sixteen days on foot.',
    *show('USA', pad=0.85), card('USA'))
S.C('n4', 'USA', '[orgulloso] ¿Andar? ¡Aquí vamos en coche hasta al buzón!', '[proud] Walk? Around here we drive to the mailbox!', mood='happy')
S.N('n5', 'Y Canadá, todavía más: casi cinco mil kilómetros. Ciento veinticuatro días... con osos y nieve incluidos.', 'And Canada, even more: almost five thousand kilometres. One hundred and twenty-four days... bears and snow included.',
    *show('CAN', pad=0.85), card('CAN'))
S.C('n6', 'CAN', '[amable] Lo siento, pero sí: llévate un buen abrigo.', '[friendly] Sorry, but yes: bring a really good coat.', mood='happy')
# ---------------- CENTROAMERICA Y CARIBE ----------------
S.sec('centro', region=T('CENTROAMÉRICA', 'CENTRAL AMERICA'))
S.N('c1', 'En Centroamérica todo se acorta. El Salvador se cruza en seis días y medio andando... y en menos de tres horas en coche.', 'In Central America everything shrinks. El Salvador takes six and a half days on foot... and under three hours by car.',
    E('region', t=T('CENTROAMÉRICA', 'CENTRAL AMERICA'), until=99999), *show('SLV', pad=0.5), card('SLV'))
S.N('c2', 'Guatemala, Costa Rica y Nicaragua rondan las dos semanas. Honduras y Panamá, unos dieciséis días.', 'Guatemala, Costa Rica and Nicaragua take about two weeks. Honduras and Panama, around sixteen days.',
    E('cam', **fitcam(['GTM', 'PAN', 'BLZ'], 0.9), d=80), *group(['GTM', 'CRI', 'NIC', 'HND', 'PAN', 'BLZ'], stagger=18), E('lift', iso='PAN', w='panamá', we='panama'))
S.C('c3', 'PAN', '[pícaro] Y si te cansas, cruzas en barco por el canal, que para eso lo tenemos.', '[cheeky] And if you get tired, take a boat through the canal, that\'s what it\'s for.', mood='happy')
S.N('c4', 'En el Caribe, Cuba es larguísima: mil ciento treinta kilómetros. Veintiocho días.', 'In the Caribbean, Cuba is super long: one thousand one hundred and thirty kilometres. Twenty-eight days.',
    *show('CUB', pad=0.8), card('CUB'))
S.C('c5', 'CUB', '[riendo] ¡Asere, veintiocho días caminando con este calor no los aguanta nadie!', '[laughing] Bro, nobody can walk twenty-eight days in this heat!', mood='happy')
S.N('c6', 'República Dominicana, diez días. Jamaica, menos de seis. Y Trinidad y Tobago, tres y medio.', 'The Dominican Republic, ten days. Jamaica, under six. And Trinidad and Tobago, three and a half.',
    E('cam', **fitcam(['DOM', 'JAM', 'TTO', 'HTI'], 0.9), d=80), *group(['DOM', 'HTI', 'JAM', 'TTO', 'BHS', 'BRB', 'ATG', 'DMA', 'GRD', 'KNA', 'LCA', 'VCT'], stagger=10))
# ---------------- SUDAMERICA ----------------
S.sec('sur', region=T('SUDAMÉRICA', 'SOUTH AMERICA'))
S.N('s1', 'Y llegamos a Sudamérica. Uruguay: seiscientos kilómetros. Quince días andando.', 'And now, South America. Uruguay: six hundred kilometres. Fifteen days on foot.',
    E('region', t=T('SUDAMÉRICA', 'SOUTH AMERICA'), until=99999), *show('URY', pad=0.6), card('URY'))
S.C('s2', 'URY', '[tranquilo] Quince días con el mate en la mano... ¿qué apuro hay?', '[calm] Fifteen days with my mate in hand... what\'s the rush?', mood='happy')
S.N('s3', 'Paraguay pide veintiséis días. Ecuador, diecinueve. Guyana, tres semanas, y Surinam, casi dos.', 'Paraguay needs twenty-six days. Ecuador, nineteen. Guyana, three weeks, and Suriname, almost two.',
    E('cam', **fitcam(['PRY', 'ECU', 'GUY', 'SUR'], 0.9), d=80), *group(['PRY', 'ECU', 'GUY', 'SUR'], stagger=25))
S.N('s4', 'Venezuela, treinta y siete. Bolivia, cuarenta. Colombia, cuarenta y seis y medio.', 'Venezuela, thirty-seven. Bolivia, forty. Colombia, forty-six and a half.',
    E('cam', **fitcam(['VEN', 'BOL', 'COL'], 0.9), d=80), *group(['VEN', 'BOL', 'COL'], stagger=40), E('lift', iso='COL', w='colombia'), card('COL', w='colombia'))
S.C('s5', 'COL', '[orgulloso] ¡Y con dos océanos para elegir dónde terminar, parce!', '[proud] And with two oceans to choose where you finish, bro!', mood='happy')
S.N('s6', 'Perú supera los dos mil cien kilómetros: cincuenta y tres días.', 'Peru tops two thousand one hundred kilometres: fifty-three days.',
    *show('PER', pad=0.8), card('PER'))
S.N('s7', 'Argentina: tres mil cuatrocientos veinticinco kilómetros. Ochenta y seis días andando, casi tres meses. En avión, cuatro horas.', 'Argentina: three thousand four hundred and twenty-five kilometres. Eighty-six days on foot, almost three months. By plane, four hours.',
    *show('ARG', pad=0.85), card('ARG'))
S.C('s8', 'ARG', '[canchero] Tranqui, que con un asado en cada parada se pasa volando.', '[cocky] Relax, with a barbecue at every stop, it flies by.', mood='happy')
S.N('s9', 'Pero la gran sorpresa es Chile. De ancho mide, de media, unos ciento ochenta kilómetros...', 'But the big surprise is Chile. On average, it\'s only about one hundred and eighty kilometres wide...',
    E('cam', **fitcam(['CHL'], 0.6, dx=-150), d=90), E('lift', iso='CHL'), E('big', l1=T('≈ 180 km'), l2=T('DE ANCHO', 'WIDE'), w='ciento', we='hundred', until=2.5))
S.N('s10', '...pero de largo, en línea recta, son cuatro mil cuarenta y ocho kilómetros. ¡Ciento un días andando! Más que Argentina, más que México... y lo mismo que Australia.', '...but its length, in a straight line, is four thousand and forty-eight kilometres. One hundred and one days on foot! More than Argentina, more than Mexico... and the same as Australia.',
    E('route', a=ne(*CX['CHL']['a']), b=ne(*CX['CHL']['b']), p=0.05), E('paint', iso=['CHL'], c=cat('CHL'), w='cuatro', we='four', until=9999), card('CHL', w='cuatro', we='four'),
    E('big', l1=T('101 DÍAS', '101 DAYS'), w='ciento', we='hundred', until=2.4), E('cam', **fitcam(['CHL', 'ARG'], 0.85), w='argentina', d=70))
S.C('s11', 'CHL', '[orgulloso] ¡Flaquito, pero larguito, po!', '[proud] Skinny, but loooong!', mood='love')
S.C('s12', 'ARG', '[molesto] ¡Mirá vos... el flaco me ganó!', '[annoyed] No way... the skinny one beat me!', mood='angry')
S.N('s13', 'Y Brasil: cuatro mil cuatrocientos kilómetros. Ciento diez días andando, casi cuatro meses. El gigante de Sudamérica.', 'And Brazil: four thousand four hundred kilometres. One hundred and ten days on foot, nearly four months. The giant of South America.',
    *show('BRA', pad=0.85), card('BRA'), E('big', l1=T('110 DÍAS', '110 DAYS'), w='ciento', we='hundred', until=2.2))
S.C('s14', 'BRA', '[alegre] ¡Y al final del camino... playa!', '[cheerful] And at the end of the road... beach!', mood='happy')
# ---------------- RUSIA (record) ----------------
S.sec('rusia', region=T('EL RÉCORD', 'THE RECORD'))
S.N('r1', 'Y ahora sí: el récord del mundo.', 'And now: the world record.', E('region', t=T('EL RÉCORD', 'THE RECORD'), until=99999), E('cam', x=2550, y=330, z=0.7, d=90), E('flash', p=0.9))
S.N('r2', 'Rusia. Siete mil ochocientos ochenta kilómetros en línea recta. Ciento noventa y siete días andando: más de seis meses.', 'Russia. Seven thousand eight hundred and eighty kilometres in a straight line. One hundred and ninety-seven days on foot: over six months.',
    *show('RUS', pad=0.95), card('RUS'), E('big', l1=T('197 DÍAS', '197 DAYS'), w='ciento', we='hundred', until=2.6))
S.N('r3', 'En bici, cuarenta y nueve días. En coche, ochenta y ocho horas sin parar. Y en avión, más de nueve horas: más que un vuelo de Madrid a Nueva York... sin salir de Rusia.', 'By bike, forty-nine days. By car, eighty-eight hours non-stop. And by plane, over nine hours: longer than a flight from London to New York... without leaving Russia.')
S.C('r4', 'RUS', '[orgulloso] Y tranquilo... que te esperan once husos horarios.', '[proud] And don\'t worry... eleven time zones are waiting for you.', mood='happy')
# ---------------- FINAL ----------------
REST = [k for k in SOV if k not in sum([EU_DONE, AF_DONE, AS_DONE], [])]
S.sec('final')
S.N('end1', 'Así queda el mapa del mundo: verde para los que cruzas en una semana... y rojo para los gigantes.', 'Here is the world map: green for the ones you cross in a week... and red for the giants.',
    E('cam', x=1915, y=900, z=0.5, d=110), *group([k for k in SOV], stagger=1)[:1], E('board', rows=[{'iso': k, 'v': days(k), 't': tdays(days(k), km(k) / 5), 'c': cat(k)} for k in ['RUS', 'CHN', 'CAN', 'USA', 'BRA', 'CHL', 'AUS']], title=T('LOS MÁS LARGOS', 'THE LONGEST'), w='rojo', we='red', until=99999))
S.N('end1b', 'Solo siete países pasan de los tres meses andando. Y la mitad de los países del mundo se cruza en menos de diecisiete días.', 'Only seven countries take more than three months on foot. And half the countries in the world can be crossed in under seventeen days.',
    E('big', l1=T('7'), l2=T('EN ROJO', 'IN RED'), w='siete', we='seven', until=2.4), E('big', l1=T('< 17 DÍAS', '< 17 DAYS'), l2=T('LA MITAD', 'HALF'), w='mitad', we='half', until=2.6))
S.N('end1c', 'Y si quisieras cruzar todos los países del mundo, uno detrás de otro, andando... necesitarías casi trece años. Sin un solo día libre.', 'And if you wanted to cross every country in the world, one after another, on foot... you\'d need almost thirteen years. Without a single day off.',
    E('big', l1=T('≈ 13 AÑOS', '≈ 13 YEARS'), l2=T('🚶'), w='trece', we='thirteen', until=3))
S.N('end2', 'Y tú, ¿cuánto tardarías en cruzar tu país? ¿Lo has hecho alguna vez? Te leo en los comentarios.', 'And you, how long would it take to cross your country? Have you ever done it? Tell me in the comments.',
    E('end', l1=T('¿Y TU PAÍS?', 'WHAT ABOUT YOURS?'), l2=T('Déjalo en los comentarios 👇', 'Tell me in the comments 👇'), p=0.0, until=99999))
S.music = [('hook', 'Investigations'), ('europa', 'Carefree'), ('asia', 'Fluffing_a_Duck'), ('norte', 'Carefree'), ('sur', 'Hyperfun'), ('rusia', 'Investigations'), ('final', 'Carefree')]
