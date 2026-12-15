# Si tu pais habla estos idiomas, desaparece (solo es)
import json, os, sys
sys.path.insert(0, os.path.dirname(__file__))
from lib import *
D = os.path.dirname(__file__)
CO = json.load(open(f'{D}/countries.json'))
CNT = json.load(open(f'{D}/elimcnt.json'))
ALL = sorted(CNT)
def by(n, reg=None, excl=()): return [k for k in ALL if CNT[k] == n and (reg is None or CO[k]['reg'] == reg) and k not in excl]
def ok(ks): return [k for k in ks if k in W or k == 'GBR']
def kill(ks, stg=4, **kw): return E('elim', iso=ok(ks), stg=stg, **kw)
alive = set(ALL)
def left(after): return len([k for k in ALL if CNT[k] > after])
def ctr(after, **kw): return E('counter', l='QUEDAN', n=left(after), until=99999, **kw)
def cam(ks, pad=0.85, **kw): return E('cam', **fitcam(ok(ks), pad), **kw)
def chip(k, n, **kw): return E('card', iso=k, title=T(CO[k]['es']), sub=T('Idiomas oficiales'), chips=[{'e': '1f5e3', 't': T(str(n))}], **kw)
def lf(k, **kw): return E('lift', iso=k, **kw)

S = Spec('elim', ('es',))
S.sec('hook')
S.N('h1', 'Si tu país tiene un solo idioma oficial... desaparece.', None,
    E('flagsall', iso=ok(ALL), p=0.0, until=99999), E('cam', x=1915, y=900, z=0.5, d=1), E('title', l1=T('SI TU PAÍS HABLA'), l2=T('ESTOS IDIOMAS, DESAPARECE'), until='h1'),
    kill(['BRA', 'FRA', 'JPN', 'DEU', 'ARG', 'EGY'], stg=8, w='desaparece', mute=False), E('counter', l='IDIOMAS', n=1, w='solo', until='h1'))
S.N('h2', 'Si tiene dos... también.', None, kill(['CAN', 'IND', 'PRY'], stg=8, w='también'), E('counter', l='IDIOMAS', n=2, p=0.0, until='h2'))
S.N('h2b', 'Brasil, Francia, Japón, Canadá, la India... todos borrados en un segundo.', None, kill(['IDN', 'NGA', 'CHN'], stg=8, w='todos'))
S.N('h3', 'Ronda a ronda, vamos a borrar del mapa a todos los países según cuántos idiomas oficiales tienen. Solo puede quedar uno.', None,
    E('revive', p=0.1), E('cam', x=1915, y=900, z=0.5, d=60), E('big', l1=T('SOLO QUEDA 1'), w='solo', until=2.4))
S.C('h4', 'ARG', '[nervioso] Che... ¿y cuántos idiomas tengo yo?', None, mood='shock')
S.N('h5', 'Ya lo verás. Empezamos.', None, E('cam', **fitcam(['ARG'], 0.8), p=0, d=50))
S.sec('reglas')
S.N('l1', 'La regla: solo cuentan los idiomas oficiales en todo el país, por ley o por constitución. Los que son oficiales solo en una región, no cuentan.', None,
    E('cam', x=1915, y=900, z=0.5, d=70), E('rules', items=[{'e': '2705', 't': T('Oficial en todo el país')}, {'e': '274c', 't': T('Solo regional')}], stg=[0, 'región'], until='l1'))
S.N('l1b', 'En el mundo se hablan más de siete mil lenguas. Pero la mayoría de los países solo hace oficial una... y eso aquí se paga caro.', None, E('big', l1=T('+7.000'), l2=T('LENGUAS VIVAS'), w='siete', until=2.6))
S.N('l2', 'Y empezamos con ciento noventa y seis países en el mapa.', None, E('counter', l='QUEDAN', n=196, w='ciento', until=99999), E('big', l1=T('196'), l2=T('PAÍSES'), w='ciento', until=2.2))
# ---------------- RONDA 1 ----------------
S.sec('r1')
S.N('r1a', 'Ronda uno: fuera todos los países con un solo idioma oficial. Y aquí cae casi medio mundo.', None,
    E('region', t=T('RONDA 1'), until=99999), E('big', l1=T('RONDA 1'), l2=T('1 IDIOMA'), p=0.0, until=2.2))
EU1 = by(1, 'Europe'); AM1 = by(1, 'Americas'); AF1 = by(1, 'Africa'); AS1 = by(1, 'Asia'); OC1 = by(1, 'Oceania')
S.N('r1b', 'Europa se queda casi vacía. Fuera Francia, Alemania, Italia, Portugal, Polonia, Grecia...', None,
    E('cam', x=1990, y=430, z=1.5, d=80), kill([k for k in EU1 if k not in ('ESP', 'GBR', 'RUS')], stg=5, w='fuera'))
S.C('r1b2', 'FRA', '[indignado] Pardon? ¡Pero si el francés es el idioma de la diplomacia!', None, mood='angry')
S.C('r1b3', 'ITA', '[dramático] ¡Mamma mia! ¡Ni con la pasta me salvo!', None, mood='shock')
S.C('r1b4', 'DEU', '[serio] Inaceptable. Voy a presentar una reclamación por escrito.', None, mood='angry')
S.N('r1c', 'Y fuera España: el catalán, el gallego y el euskera son cooficiales... pero solo en sus comunidades.', None,
    cam(['ESP'], 0.8, d=60), lf('ESP', p=0.0, until='line'), chip('ESP', 1, p=0.05, until='r1e'), kill(['ESP'], w='fuera', dt=10))
S.C('r1d', 'ESP', '[indignado] ¡Pero si yo tengo cuatro idiomas!', None, mood='angry')
S.N('r1e', 'Las reglas son las reglas.', None)
S.N('r1f', 'El Reino Unido no tiene ningún idioma oficial por ley: el inglés lo es de hecho. Así que cuenta como uno. Fuera.', None,
    cam(['GBR'], 0.8, d=60), kill(['GBR'], w='fuera'))
S.C('r1g', 'GBR', '[indignado] ¿Disculpa? ¡Esto es una falta de educación!', None, mood='angry')
S.N('r1h', 'En América la ronda es brutal. Fuera Brasil, fuera Chile, fuera Uruguay, fuera Colombia, Venezuela, Cuba... y toda Centroamérica.', None,
    E('cam', x=1150, y=1050, z=0.75, d=80), kill([k for k in AM1 if k not in ('ARG', 'MEX', 'USA')], stg=6, w='fuera'))
S.C('r1h2', 'CUB', '[riendo] ¡Asere, a mí ni me dio tiempo a sacar el dominó!', None, mood='shock')
S.C('r1h3', 'COL', '[resignado] Bueno, parce... por lo menos me voy con café.', None, mood='sad')
S.C('r1i', 'BRA', '[sorprendido] ¿Qué? ¡Pero si yo hablo portugués y samba!', None, mood='shock')
S.N('r1j', 'Argentina: el español es su único idioma oficial de hecho. Fuera.', None, cam(['ARG'], 0.8, d=60), lf('ARG', p=0.0, until='line'), chip('ARG', 1, p=0.05, until='r1k'), kill(['ARG'], w='fuera'))
S.C('r1k', 'ARG', '[indignado] ¡No, no, no! ¡Esto es un robo, che!', None, mood='angry')
S.N('r1l', 'Estados Unidos, que en dos mil veinticinco declaró el inglés idioma oficial por orden ejecutiva... también fuera.', None, cam(['USA'], 0.85, d=60), kill(['USA'], w='fuera'))
S.C('r1m', 'USA', '[enfadado] ¡Eh! ¡Esto no puede ser legal!', None, mood='angry')
S.C('r1n', 'MEX', '[desesperado] ¡Espérate! ¡Yo tengo sesenta y ocho lenguas indígenas reconocidas como nacionales!', None, mood='shock')
S.N('r1o', 'Nacionales, sí... pero México no declara ninguna como oficial por ley, ni siquiera el español. Fuera.', None, cam(['MEX'], 0.85, d=60), kill(['MEX'], w='fuera'))
S.N('r1p', 'En África caen Egipto, Argelia... no, Argelia tiene árabe y tamazight: se salva por ahora. Caen Egipto, Túnez, Libia, Angola, Ghana, Nigeria...', None,
    E('cam', x=2050, y=1050, z=0.95, d=80), kill([k for k in AF1], stg=6, w='túnez'), E('lift', iso='DZA', w='argelia', until='r1p'))
S.N('r1p2', 'Y aquí viene lo más injusto: en Nigeria se hablan más de quinientas lenguas... pero solo el inglés es oficial. Fuera.', None, cam(['NGA'], 0.8, d=60), E('big', l1=T('+500'), l2=T('LENGUAS'), w='quinientas', until=2.4))
S.C('r1p3', 'NGA', '[indignado] ¡Quinientas lenguas y me echas por una!', None, mood='angry')
S.N('r1q', 'Y en Asia, la ronda se lleva a China, Japón, Rusia, Arabia Saudí, Indonesia, Turquía, Vietnam... hasta Corea del Norte y Corea del Sur.', None,
    E('cam', x=2700, y=650, z=0.75, d=80), kill(AS1 + OC1, stg=4, w='china'), kill(['RUS'], w='rusia'))
S.C('r1r', 'CHN', '[serio] Mil cuatrocientos millones de personas... y un solo idioma. Lo acepto.', None, mood='sad')
S.C('r1s', 'JPN', '[educado] Gracias por invitarme. Me retiro con honor.', None, mood='sad')
S.N('r1s2', 'Indonesia pasa por lo mismo: tiene más de setecientas lenguas vivas, pero solo una oficial, el indonesio.', None, cam(['IDN'], 0.8, d=60), E('big', l1=T('+700'), l2=T('LENGUAS'), w='setecientas', until=2.4))
S.C('r1s3', 'IDN', '[sorprendido] ¿En serio? ¡Si yo soy diecisiete mil islas!', None, mood='shock')
S.N('r1s5', 'Y en Oceanía cae Australia, que tampoco tiene idioma oficial por ley.', None, cam(['AUS'], 0.85, d=60))
S.C('r1s6', 'AUS', '[riendo] ¿Fuera? Sin problema, colega, me voy a la playa.', None, mood='happy')
S.N('r1s4', 'Así que no se trata de cuántos idiomas se hablan, sino de cuántos ha hecho oficiales cada país. Y la mayoría elige uno solo.', None, E('cam', x=1915, y=900, z=0.5, d=80))
S.N('r1t', 'Después de la primera ronda, de ciento noventa y seis países... quedan solo sesenta y seis.', None,
    E('cam', x=1915, y=900, z=0.5, d=80), ctr(1, w='sesenta'), E('big', l1=T('66'), l2=T('SOBREVIVEN'), w='sesenta', until=2.4))
S.N('r1u', 'Mira cómo ha quedado el mapa: Europa casi vacía, América con un puñado de supervivientes... y África y Asia llenas de huecos.', None, E('cam', x=1600, y=800, z=0.55, d=100))
S.C('r1v', 'CAN', '[nervioso] Uf, me he salvado por los pelos... ¿no?', None, mood='curious')
S.N('r1w', 'Spoiler: no.', None)
S.N('cta', 'Si quieres saber quién gana, suscríbete y quédate hasta el final, porque el último en pie te va a sorprender.', None, E('cta', p=0.1, until='cta'))
# ---------------- RONDA 2 ----------------
S.sec('r2')
S.N('r2a', 'Ronda dos: fuera los que tienen exactamente dos idiomas oficiales.', None, E('region', t=T('RONDA 2'), until=99999), E('big', l1=T('RONDA 2'), l2=T('2 IDIOMAS'), p=0.0, until=2.2))
S.N('r2b', 'Canadá, con inglés y francés. Fuera.', None, cam(['CAN'], 0.85, d=60), lf('CAN', p=0.0, until='line'), chip('CAN', 2, p=0.05, until='r2c'), kill(['CAN'], w='fuera'))
S.C('r2c', 'CAN', '[educado] Lo siento... digo, sorry... digo, pardon.', None, mood='sad')
S.N('r2d', 'Irlanda, con irlandés e inglés. Finlandia, con finés y sueco. Noruega, con noruego y sami. Fuera los tres.', None,
    cam(['IRL', 'FIN', 'NOR'], 0.9, d=70), kill(['IRL', 'FIN', 'NOR', 'CYP', 'MLT', 'KOS', 'BLR', 'MKD'], stg=12, w='irlanda'))
S.N('r2e', 'Paraguay, con español y guaraní... fuera.', None, cam(['PRY'], 0.7, d=60), lf('PRY', p=0.0, until='line'), chip('PRY', 2, p=0.05, until='r2f'), kill(['PRY'], w='fuera'))
S.C('r2f', 'PRY', '[triste] ¡Pero si el guaraní lo habla la mayoría de mi gente!', None, mood='sad')
S.N('r2f2', 'El Vaticano también tiene dos: italiano y latín. Fuera.', None, cam(['ITA'], 0.9, d=60), kill(['VAT'], w='fuera'))
S.C('r2f3', 'VAT', '[sereno] Que la paz os acompañe... a todos los eliminados.', None, mood='happy')
S.N('r2g', 'Haití, con francés y criollo haitiano. Fuera.', None, cam(['HTI', 'JAM'], 0.7, d=60), kill(['HTI'], w='fuera'))
S.N('r2h', 'Y la India, que reconoce veintidós lenguas en su Constitución... pero para todo el país solo tiene dos oficiales: hindi e inglés. Fuera.', None,
    cam(['IND'], 0.85, d=60), lf('IND', p=0.0, until='line'), chip('IND', 2, p=0.3, until='r2i'), kill(['IND'], w='fuera'))
S.C('r2i', 'IND', '[sorprendido] ¿Veintidós lenguas... y me eliminas en la ronda dos?', None, mood='shock')
S.N('r2j', 'Pakistán, Filipinas, Kenia, Tanzania, Marruecos, Argelia, Madagascar... todos con dos. Todos fuera.', None,
    E('cam', x=2300, y=900, z=0.6, d=80), kill([k for k in by(2) if k not in ('CAN', 'IRL', 'FIN', 'NOR', 'CYP', 'MLT', 'KOS', 'BLR', 'MKD', 'PRY', 'HTI', 'IND')], stg=6, w='pakistán'))
S.C('r2j2', 'KEN', '[riendo] ¡Inglés y suajili, hakuna matata! Bueno... fuera.', None, mood='happy')
S.N('r2k', 'Y caen también un montón de islas del Pacífico, como Samoa, Tonga o Tuvalu.', None, E('cam', x=3500, y=1150, z=1.0, d=80))
S.C('r2k2', 'PHL', '[sorprendido] ¿Filipino e inglés y me eliminas? ¡Si yo canto en los dos!', None, mood='shock')
S.C('r2k3', 'MAR', '[resignado] Árabe y amazigh... y ni así. Bueno, me voy a tomar un té.', None, mood='sad')
S.N('r2l', 'Fin de la ronda dos. Quedan veinte.', None, E('cam', x=1915, y=900, z=0.5, d=80), ctr(2, w='veinte'), E('big', l1=T('20'), l2=T('SOBREVIVEN'), w='veinte', until=2.2))
# ---------------- RONDA 3 ----------------
S.sec('r3')
S.N('r2m', 'Y entre los supervivientes ya solo quedan dos americanos: Perú y Bolivia.', None, E('cam', **fitcam(['PER', 'BOL'], 0.8), d=70), E('tags', items=[{'iso': 'PER', 't': T('3'), 'c': '#ffd23f'}, {'iso': 'BOL', 't': T('?'), 'c': '#ffd23f'}], stg=30, p=0.1, until='r2n'))
S.C('r2n', 'BOL', '[tranquilo] Tranquilo, hermano. Yo tengo unos cuantos guardados.', None, mood='happy')
S.N('r3a', 'Ronda tres: tres idiomas oficiales.', None, E('region', t=T('RONDA 3'), until=99999), E('big', l1=T('RONDA 3'), l2=T('3 IDIOMAS'), p=0.0, until=2.2))
S.N('r3b', 'Bélgica: neerlandés, francés y alemán. Fuera.', None, cam(['BEL'], 0.6, d=60), lf('BEL', p=0.0, until='line'), chip('BEL', 3, p=0.05, until='r3c'), kill(['BEL'], w='fuera'))
S.C('r3c', 'BEL', '[resignado] Bueno... al menos me consuelo con chocolate.', None, mood='sad')
S.N('r3d', 'Luxemburgo: luxemburgués, francés y alemán. Fuera. Bosnia y Herzegovina: bosnio, croata y serbio. Fuera.', None,
    cam(['LUX', 'BIH'], 0.8, d=60), kill(['LUX'], w='luxemburgo'), kill(['BIH'], w='bosnia'))
S.N('r3e', 'Nueva Zelanda, con inglés, maorí y lengua de signos. Fuera. Y Guinea Ecuatorial, la única de África con el español como oficial, junto al francés y el portugués... fuera.', None,
    cam(['NZL'], 0.8, d=60), kill(['NZL'], w='fuera'), cam(['GNQ'], 0.5, w='guinea', d=60), kill(['GNQ'], w='portugués', dt=50))
S.N('r3f', 'Y Perú, con español, quechua y aimara...', None, cam(['PER'], 0.8, d=60), lf('PER', p=0.0, until='line'), chip('PER', 3, p=0.1, until='r3h'))
S.N('r3g', '...fuera.', None, kill(['PER'], p=0.0))
S.C('r3h', 'PER', '[dolido] ¡Tanto quechua para nada, causa!', None, mood='sad')
S.N('r3h2', 'Y Papúa Nueva Guinea, el país con más lenguas vivas del planeta, más de ochocientas, solo tiene tres oficiales. Fuera también.', None, cam(['PNG'], 0.8, d=60), E('big', l1=T('+800'), l2=T('LENGUAS'), w='ochocientas', until=2.4), kill(['PNG'], w='fuera'))
S.N('r3i', 'Caen también Burundi, Comoras, Seychelles, Mauricio, Fiyi y Vanuatu.', None,
    E('cam', x=2700, y=1150, z=0.55, d=80), kill([k for k in by(3) if k not in ('BEL', 'LUX', 'BIH', 'NZL', 'GNQ', 'PER', 'PNG')], stg=10, w='burundi'))
S.N('r3j', 'Quedan siete países. Y solo uno es de América.', None, E('cam', x=1915, y=900, z=0.5, d=80), ctr(3, w='siete'), E('big', l1=T('7'), l2=T('SOBREVIVEN'), w='siete', until=2.2), E('q', iso='BOL', w='américa', until=3))
# ---------------- RONDA 4 ----------------
S.sec('r4')
S.N('r4a', 'Ronda cuatro: cuatro idiomas.', None, E('region', t=T('RONDA 4'), until=99999), E('big', l1=T('RONDA 4'), l2=T('4 IDIOMAS'), p=0.0, until=2.2))
S.N('r4b', 'Suiza: alemán, francés, italiano y romanche. Fuera.', None, cam(['CHE'], 0.6, d=60), lf('CHE', p=0.0, until='line'), chip('CHE', 4, p=0.05, until='r4c'), kill(['CHE'], w='fuera'))
S.C('r4c', 'CHE', '[resignado] Bueno. Me voy a esquiar.', None, mood='sad')
S.N('r4d', 'Singapur: inglés, malayo, chino mandarín y tamil. Fuera.', None, cam(['SGP', 'MYS'], 0.5, d=60), kill(['SGP'], w='fuera'))
S.C('r4d2', 'SGP', '[serio] Cuatro idiomas y una ciudad impecable... y aun así fuera.', None, mood='sad')
S.N('r4e', 'Y Ruanda: kinyarwanda, inglés, francés y suajili. Fuera.', None, cam(['RWA'], 0.5, d=60), kill(['RWA'], w='fuera'))
S.N('r4f', 'Quedan cuatro. Y ahora viene un salto enorme: de la ronda cinco a la once... no cae nadie.', None,
    E('cam', x=2050, y=1100, z=0.6, d=80), ctr(4, w='cuatro'), E('skip', a=5, b=11, w='cinco', until='r4f'))
S.N('r4g', 'Sudáfrica, Malí, Zimbabue y Bolivia siguen vivos.', None, E('tags', items=[{'iso': k, 't': T(str(CNT[k])), 'c': '#ffd23f'} for k in ['ZAF', 'MLI', 'ZWE', 'BOL']], stg=25, p=0.0, until='r4g'))
# ---------------- RONDA 12 ----------------
S.sec('r12')
S.N('r12a', 'Ronda doce. Sudáfrica: zulú, xhosa, afrikáans, inglés... y así hasta doce, contando la lengua de signos, oficial desde dos mil veintitrés.', None,
    E('region', t=T('RONDA 12'), until=99999), cam(['ZAF'], 0.8, d=60), lf('ZAF', p=0.0, until='line'), chip('ZAF', 12, w='sudáfrica', until='r12c'))
S.N('r12b', 'Fuera.', None, kill(['ZAF'], p=0.0), ctr(12, p=0.2))
S.C('r12c', 'ZAF', '[sorprendido] ¿Doce idiomas... y no me alcanza?', None, mood='shock')
S.sec('r13')
S.N('r13a', 'Ronda trece: Malí. En dos mil veintitrés convirtió trece lenguas nacionales en oficiales... y el francés dejó de serlo.', None,
    E('region', t=T('RONDA 13'), until=99999), cam(['MLI'], 0.8, d=60), lf('MLI', p=0.0, until='line'), chip('MLI', 13, w='malí', until='r13c'))
S.N('r13b', 'Pero trece no basta. Fuera.', None, kill(['MLI'], w='fuera'), ctr(13, w='fuera'))
S.C('r13c', 'MLI', '[resignado] Trece idiomas... y ni uno para protestar.', None, mood='sad')
# ---------------- RONDA 16 ----------------
S.sec('r16')
S.N('r16a', 'Y llegamos a la gran final. Solo quedan dos: Zimbabue y Bolivia.', None,
    E('region', t=T('LA FINAL'), until=99999), E('cam', x=1700, y=1200, z=0.55, d=80), E('vsmini', a='ZWE', b='BOL', t=T('¿QUIÉN TIENE MÁS?'), w='zimbabue', until='r16g'))
S.N('r16b', 'Zimbabue tiene dieciséis idiomas oficiales. Llegó a tener el récord Guinness del país con más idiomas oficiales.', None, cam(['ZWE'], 0.8, d=60), lf('ZWE', p=0.0, until='line'), chip('ZWE', 16, p=0.1, until='r16c'))
S.C('r16c', 'ZWE', '[confiado] Dieciséis. Nadie me gana.', None, mood='happy')
S.N('r16d', 'Pero Bolivia...', None, cam(['BOL'], 0.8, d=60))
S.N('r16e', '...tiene treinta y siete. El español y treinta y seis lenguas indígenas: quechua, aimara, guaraní... todas oficiales en su Constitución de dos mil nueve.', None,
    lf('BOL', p=0.0, until='line'), chip('BOL', 37, w='treinta', until='w3'), E('big', l1=T('37'), l2=T('IDIOMAS'), w='treinta', until=2.6))
S.N('r16f', 'Ronda dieciséis: Zimbabue... fuera.', None, cam(['ZWE'], 0.8, d=50), kill(['ZWE'], w='fuera'))
S.C('r16g', 'ZWE', '[sorprendido] ¿Treinta y siete? ¡Eso es trampa!', None, mood='shock')
S.sec('final')
S.N('w1', 'El último país en pie... es Bolivia.', None, E('cam', **fitcam(['BOL'], 0.55), d=90), ctr(16, w='bolivia'), E('crown', iso='BOL', w='bolivia', until=99999), E('flash', w='bolivia'), E('confetti', w='bolivia', until=99999))
S.C('w2', 'BOL', '[emocionado] ¡Treinta y siete idiomas, hermano! ¡Y en todos te digo lo mismo: gané!', None, mood='love')
S.C('w3', 'ARG', '[resignado] Bueno... ¿me prestás un idioma, aunque sea?', None, mood='sad')
S.N('w3b', 'Por eso su nombre oficial no es República de Bolivia, sino Estado Plurinacional de Bolivia.', None, E('big', l1=T('ESTADO'), l2=T('PLURINACIONAL'), w='estado', until=3))
S.C('w3c', 'PER', '[celoso] Bueno, ya, pero el quechua lo hablamos más aquí, ¿ah?', None, mood='angry')
S.N('w4', 'Un país de doce millones de habitantes... con más idiomas oficiales que ningún otro del planeta.', None, E('cam', x=1250, y=1150, z=0.9, d=90))
S.N('w4b', 'Recapitulemos: ciento treinta países cayeron en la primera ronda, cuarenta y seis en la segunda, trece en la tercera, tres en la cuarta... y luego Sudáfrica, Malí y Zimbabue, uno a uno.', None,
    E('board', title=T('ELIMINADOS POR RONDA'), rows=[{'lbl': T('RONDA 1'), 'v': 130, 't': T('130'), 'c': '#ee4646'}, {'lbl': T('RONDA 2'), 'v': 46, 't': T('46'), 'c': '#ff8c2e'}, {'lbl': T('RONDA 3'), 'v': 13, 't': T('13'), 'c': '#ffd23f'}, {'lbl': T('RONDA 4'), 'v': 3, 't': T('3'), 'c': '#2fbf63'}, {'lbl': T('RONDAS 12-16'), 'v': 3, 't': T('3'), 'c': '#3d7bff'}], p=0.05, until='w4b'))
S.N('w5', 'Y tú, ¿cuántos idiomas hablas? ¿Habrías sobrevivido a alguna ronda? Te leo en los comentarios.', None,
    E('end', l1=T('¿CUÁNTOS IDIOMAS HABLAS?'), l2=T('Déjalo en los comentarios 👇'), p=0.0, until=99999))
S.music = [('hook', 'Investigations'), ('r1', 'Run_Amok'), ('r2', 'Sneaky_Snitch'), ('r3', 'Run_Amok'), ('r12', 'Investigations'), ('final', 'Hyperfun')]
