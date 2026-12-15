# ¿Que pasaria si los idiomas se convirtieran en un pais? (es + en)
import json, os, sys, csv
sys.path.insert(0, os.path.dirname(__file__))
from lib import *
D = os.path.dirname(__file__)
CO = json.load(open(f'{D}/countries.json'))
POP = json.load(open(f'{D}/pop2024.json'))
G = {  # pais-idioma: (paises, color, nombre es, nombre en, idioma es, idioma en)
    'DE': ('DEU AUT CHE LIE', '#8d6e63', 'GERMANIA', 'GERMANIA', 'alemán', 'German'),
    'ZH': ('CHN TWN', '#ff6b2e', 'CHINA', 'CHINA', 'chino', 'Chinese'),
    'HI': ('IND PAK', '#ff8fb8', 'INDOSTÁN', 'HINDUSTAN', 'indostánico', 'Hindustani'),
    'RU': ('RUS BLR KAZ KGZ', '#9b5de5', 'GRAN RUSIA', 'GREATER RUSSIA', 'ruso', 'Russian'),
    'AR': ('EGY SAU DZA MAR IRQ SYR JOR LBN YEM OMN ARE QAT BHR KWT LBY TUN SDN MRT SAH PSX', '#17a589', 'ARABIA UNIDA', 'UNITED ARABIA', 'árabe', 'Arabic'),
    'FR': ('FRA MCO SEN MLI BFA NER CIV GIN BEN TGO CMR GAB COG COD CAF TCD MDG HTI DJI COM BDI LUX', '#3d7bff', 'FRANCOFONÍA', 'FRANCOPHONIA', 'francés', 'French'),
    'PT': ('BRA PRT AGO MOZ GNB CPV STP TLS', '#2fbf63', 'LUSOFONÍA', 'LUSOPHONIA', 'portugués', 'Portuguese'),
    'MS': ('IDN MYS BRN', '#00bcd4', 'NUSANTARA', 'NUSANTARA', 'malayo', 'Malay'),
    'FA': ('IRN AFG TJK', '#c0dd4b', 'GRAN PERSIA', 'GREATER PERSIA', 'persa', 'Persian'),
    'NL': ('NLD BEL SUR', '#ff9f43', 'NEERLANDIA', 'NETHERLANDIA', 'neerlandés', 'Dutch'),
    'SH': ('SRB HRV BIH MNE', '#ef5da8', 'NUEVA YUGOSLAVIA', 'NEW YUGOSLAVIA', 'serbocroata', 'Serbo-Croatian'),
    'RO': ('ROU MDA', '#f4a261', 'GRAN RUMANÍA', 'GREATER ROMANIA', 'rumano', 'Romanian'),
    'KO': ('KOR PRK', '#4dd0e1', 'COREA', 'KOREA', 'coreano', 'Korean'),
    'IT': ('ITA SMR VAT', '#2ec4b6', 'ITALIA', 'ITALY', 'italiano', 'Italian'),
    'ES': ('ESP MEX GTM HND SLV NIC CRI PAN CUB DOM COL VEN ECU PER BOL CHL ARG URY PRY GNQ PRI', '#ffd23f', 'HISPANIA', 'HISPANIA', 'español', 'Spanish'),
    'EN': ('USA GBR CAN AUS NZL IRL JAM BHS BRB TTO BLZ GUY NGA GHA KEN UGA ZMB ZWE BWA LBR SLE GMB ZAF NAM MWI SGP PNG FJI SDS LSO SWZ ATG DMA GRD KNA LCA VCT KIR MHL FSM NRU PLW SLB TUV', '#e63946', 'ANGLOLANDIA', 'ANGLOLAND', 'inglés', 'English'),
}
AREA = {k: v['area'] for k, v in CO.items()}
def ks(g): return G[g][0].split()
def area(g): return sum(AREA.get(k, 0) for k in ks(g)) + (266000 if 'SAH' in ks(g) else 0)
def pop(g): return sum(POP.get(k, 0) for k in ks(g))
def fm(x, en=False):
    if x >= 1e9: s = f'{x / 1e9:.2f}'.rstrip('0').rstrip('.'); return (s if en else s.replace('.', ',')) + (' bn' if en else ' mil M')
    if x >= 1e6: s = f'{x / 1e6:.1f}'.rstrip('0').rstrip('.'); return (s if en else s.replace('.', ',')) + ' M'
    return f'{round(x / 1e3)}k' if en else f'{round(x / 1e3)} mil'
def card(g, **kw):
    a, p = area(g), pop(g)
    return E('card', flagless=True, color=G[g][1], title=T(G[g][2], G[g][3]), sub=T('Idioma: ' + G[g][4], 'Language: ' + G[g][5]),
             chips=[{'e': '1f30d', 't': T(f'{len(ks(g))} países', f'{len(ks(g))} countries')}, {'e': '1f5fa', 't': T(fm(a) + ' km²', fm(a, True) + ' km²')}, {'e': '1f465', 't': T(fm(p), fm(p, True))}], **kw)
def paint(g, stg=6, **kw):
    k = [x for x in ks(g) if x in W or x == 'GBR']
    return E('paint', iso=k, c=G[g][1], stg=stg, until=99999, **kw)
def unite(g, pad=0.85, stg=6, **kw):
    # camara + pintar + flags
    k = [x for x in ks(g) if x in W or x == 'GBR']
    return [E('cam', **fitcam(k, pad, zmax=3.2), d=130, **kw), paint(g, stg, **kw), E('merge', iso=k, c=G[g][1], until='sec', **kw)]

S = Spec('lang', ('es', 'en'))
# ---------------- HOOK ----------------
S.sec('hook')
ALLK = sorted({k for g in G for k in ks(g) if k in W or k == 'GBR'})
SOLOS = [k for k in W if len(k) == 3 and k not in ALLK and k not in ('ATA', 'GRL', 'ATF', 'FLK', 'GUF', 'NCL', 'PYF', 'PRI', 'ESH', 'SOL', 'CYN', 'KAS', 'KOS')]
S.N('h1', '¿Y si cada idioma se convirtiera en un país?', 'What if every language became a country?',
    E('title', l1=T('¿Y SI LOS IDIOMAS', 'WHAT IF LANGUAGES'), l2=T('FUERAN PAÍSES?', 'WERE COUNTRIES?'), until='h1'), E('cam', x=1915, y=900, z=0.5, d=1),
    E('cam', x=1950, y=820, z=0.62, p=0.05, d=400), E('flags', iso=ALLK + SOLOS, stg=0.5, p=0.0),
    E('icons', items=['1f4ac', '1f30d', '1f5fa'], p=0.35, until='h1'))
S.N('h2', 'Todos los países que hablan español... unidos en uno solo.', 'Every Spanish-speaking country... united into one.',
    E('reset', p=0.0, mute=True), *unite('ES', pad=0.7, stg=3, w='todos', we='every'), E('big', l1=T('HISPANIA'), w='unidos', we='united', until=1.8))
S.N('h3', 'El inglés, convertido en el país más grande del planeta...', 'English, turned into the biggest country on the planet...',
    *unite('EN', pad=0.4, stg=2, w='inglés', we='english'), E('big', l1=T('35 M km²'), w='país', we='country', until=1.8))
S.N('h4', '...y un país nuevo con más de mil setecientos millones de personas.', '...and a brand new country with over one billion seven hundred million people.',
    *unite('HI', pad=0.85, stg=10), E('big', l1=T('1.700 M', '1.7 BN'), w='mil', we='billion', until=2.4))
S.N('h5', 'Hoy redibujamos el mapa del mundo con una sola regla: cada país se une al país del idioma principal de su gobierno. ¡Vamos!', 'Today we redraw the world map with one rule: every country joins the country of its government\'s main language. Let\'s go!',
    E('cam', x=1915, y=880, z=0.52, d=120),
    *[paint(g, stg=1, p=0.05 + 0.05 * i) for i, g in enumerate(['AR', 'FR', 'PT', 'RU', 'ZH', 'DE', 'MS', 'FA'])],
    E('rules', items=[{'e': '1f30d', 't': T('Cada país...', 'Every country...')}, {'e': '1f5e3', 't': T('...con el idioma de su gobierno...', "...with its government's language...")}, {'e': '1f91d', 't': T('...se une en uno solo', '...merges into one')}], w='regla', we='rule', until='h5'),
    E('reset', w='vamos', we='let', mute=True), E('flash', w='vamos', we='let'))
# ---------------- ALEMAN ----------------
S.sec('de')
S.N('d1', 'Empezamos con el alemán. Alemania, Austria, Suiza y Liechtenstein se juntan en un solo país: Germania.', 'We start with German. Germany, Austria, Switzerland and Liechtenstein merge into one country: Germania.',
    *unite('DE', pad=0.8, stg=18, w='alemania', we='germany'), card('DE', w='germania', we='germania'))
S.N('d2', 'Tiene menos territorio que España... pero más del doble de gente: ciento dos millones.', 'It has less land than Spain... but more than double the people: one hundred and two million.')
S.N('d2b', 'Y su selección de fútbol partiría con cuatro Mundiales, todos alemanes.', 'And its football team would start with four World Cups, all of them German.', E('big', l1=T('4 🏆'), w='cuatro', we='four', until=2.4))
S.C('d3', 'DEU', '[serio] Perfecto. A partir de ahora, todos los trenes saldrán puntuales.', '[serious] Perfect. From now on, every train will leave on time.', mood='happy')
S.C('d4', 'CHE', '[preocupado] ¿Y qué hago yo con mis otros tres idiomas?', '[worried] And what do I do with my other three languages?', mood='sad')
S.N('d5', 'Porque en Suiza la mayoría habla alemán... pero también hay francés, italiano y romanche. En este mapa, gana la mayoría.', 'Because in Switzerland most people speak German... but there\'s also French, Italian and Romansh. On this map, the majority wins.')
# ---------------- CHINO ----------------
S.sec('zh')
S.N('z1', 'El chino es rápido: China y Taiwán, pintados del mismo color. Aquí solo manda el idioma, nada de política.', 'Chinese is quick: China and Taiwan, painted the same colour. Here only language matters, no politics.',
    *unite('ZH', pad=0.85, stg=20, w='china'), card('ZH', w='mismo', we='same'))
S.N('z2', 'Mil cuatrocientos treinta millones de personas... aunque ya no sería el país más poblado del mundo. Ahora verás por qué.', 'One billion four hundred and thirty million people... but it would no longer be the most populated country in the world. You\'ll see why.')
S.N('z2b', 'Eso sí: el chino mandarín seguiría siendo el idioma con más hablantes nativos del mundo. Casi mil millones.', 'Still, Mandarin Chinese would remain the language with the most native speakers in the world. Almost a billion.')
S.C('z3', 'CHN', '[sorprendido] ¿Cómo que no soy el primero?', '[surprised] What do you mean I\'m not number one?', mood='shock')
# ---------------- INDOSTANICO ----------------
S.sec('hi')
S.N('i1', 'Porque el hindi y el urdu, hablados en la calle, son prácticamente el mismo idioma: el indostánico. Se escriben distinto... pero se entienden.', 'Because Hindi and Urdu, as spoken on the street, are practically the same language: Hindustani. They\'re written differently... but understood.',
    *unite('HI', pad=0.85, stg=25, w='hindi'), card('HI', w='indostánico', we='hindustani'))
S.N('i2', 'Así que India y Pakistán formarían Indostán: mil setecientos millones de personas. El país más poblado de la Tierra.', 'So India and Pakistan would form Hindustan: one billion seven hundred million people. The most populated country on Earth.',
    E('big', l1=T('1.700 M', '1.7 BN'), l2=T('PERSONAS', 'PEOPLE'), w='mil', we='billion', until=2.6))
S.C('i3', 'IND', '[nervioso] ¿Juntos? Bueno... pero el críquet lo organizo yo.', '[nervous] Together? Fine... but I\'m in charge of the cricket.', mood='curious')
S.C('i4', 'PAK', '[molesto] Ni lo sueñes. El capitán soy yo.', '[annoyed] Dream on. I\'m the captain.', mood='angry')
# ---------------- RUSO ----------------
S.sec('ru')
S.N('r1', 'El ruso une a Rusia, Bielorrusia, Kazajistán y Kirguistán, donde es idioma oficial.', 'Russian unites Russia, Belarus, Kazakhstan and Kyrgyzstan, where it\'s an official language.',
    *unite('RU', pad=0.9, stg=20, w='rusia'), card('RU', w='kazajistán', we='kazakhstan'))
S.N('r2', 'Veinte millones de kilómetros cuadrados: todavía más grande que la Rusia de hoy. Pero con solo ciento ochenta millones de habitantes... casi todo es tundra y estepa.', 'Twenty million square kilometres: even bigger than today\'s Russia. But with only one hundred and eighty million people... it\'s mostly tundra and steppe.',
    E('big', l1=T('20 M km²'), w='veinte', we='twenty', until=2.4))
S.C('r3', 'RUS', '[orgulloso] Todavía más grande. Me gusta.', '[proud] Even bigger. I like it.', mood='happy')
# ---------------- ARABE ----------------
S.sec('ar')
S.N('a1', 'El árabe crea un gigante desde el Atlántico hasta el golfo Pérsico: una veintena de países, de Marruecos a Omán.', 'Arabic creates a giant from the Atlantic to the Persian Gulf: some twenty countries, from Morocco to Oman.',
    *unite('AR', pad=0.85, stg=6, w='gigante', we='giant'), card('AR', w='veintena', we='twenty'))
S.N('a2', 'Casi trece millones de kilómetros cuadrados y cuatrocientos setenta millones de personas. Sería el tercer país más grande del nuevo mapa.', 'Almost thirteen million square kilometres and four hundred and seventy million people. It would be the third largest country on the new map.')
S.C('a3', 'SAU', '[contento] Tranquilos, que el café lo pongo yo.', '[happy] Relax, the coffee is on me.', mood='happy')
S.C('a3b', 'MAR', '[sonriente] Y yo pongo el cuscús y el té con menta.', '[smiling] And I\'ll bring the couscous and the mint tea.', mood='happy')
S.C('a4', 'EGY', '[orgulloso] Y la capital, El Cairo. La ciudad más grande del mundo árabe.', '[proud] And the capital is Cairo. The biggest city in the Arab world.', mood='happy')
# ---------------- FRANCES ----------------
S.sec('fr')
S.N('f1', 'El francés junta a Francia con media África: de Senegal al Congo, pasando por Madagascar, Haití y Luxemburgo.', 'French joins France with half of Africa: from Senegal to the Congo, plus Madagascar, Haiti and Luxembourg.',
    *unite('FR', pad=0.6, stg=6, w='francés', we='french'), card('FR', w='senegal'))
S.N('f2', '¿Bélgica? No: allí la mayoría habla neerlandés. Ahora iremos a por ella.', 'Belgium? No: most people there speak Dutch. We\'ll get to it.',
    E('cam', **fitcam(['BEL', 'FRA'], 0.7), d=60), E('lift', iso='BEL', until='f2'), E('q', iso='BEL', w='bélgica', we='belgium', until='f2'))
S.N('f3', 'Veintidós países, diez millones de kilómetros cuadrados y cuatrocientos sesenta y cinco millones de personas. Y lo más curioso: más del ochenta por ciento viviría en África.', 'Twenty-two countries, ten million square kilometres and four hundred and sixty-five million people. And the funny part: over eighty percent would live in Africa.',
    E('cam', **fitcam(ks('FR'), 0.6), d=70), E('big', l1=T('+80 %'), l2=T('EN ÁFRICA', 'IN AFRICA'), w='ochenta', we='eighty', until=2.6))
S.C('f4', 'FRA', '[sorprendido] Attendez... ¿entonces la capital ya no es París?', '[surprised] Attendez... so Paris is no longer the capital?', mood='shock')
S.C('f5', 'COD', '[riendo] ¡La capital es Kinsasa, amigo! Somos más.', '[laughing] The capital is Kinshasa, my friend! There are more of us.', mood='happy')
S.C('f5b', 'SEN', '[riendo] ¡Y el fútbol africano también va a mandar aquí!', '[laughing] And African football is going to rule here too!', mood='happy')
S.N('f6', 'Y tiene razón: Kinsasa ya es la ciudad francófona más grande del mundo, más que París.', 'And he\'s right: Kinshasa is already the biggest French-speaking city in the world, bigger than Paris.')
# ---------------- PORTUGUES ----------------
S.sec('pt')
S.N('p1', 'El portugués une a Brasil, Portugal, Angola, Mozambique y cuatro países más, hasta Timor Oriental.', 'Portuguese unites Brazil, Portugal, Angola, Mozambique and four more countries, all the way to East Timor.',
    *unite('PT', pad=0.55, stg=14, w='brasil'), card('PT', w='angola'))
S.N('p2', 'Diez millones setecientos mil kilómetros cuadrados y trescientos millones de personas. Y aquí el jefe... no es Portugal.', 'Ten million seven hundred thousand square kilometres and three hundred million people. And here the boss... is not Portugal.')
S.C('p3', 'BRA', '[alegre] ¡Claro que no! ¡Yo soy más de dos tercios del país!', '[cheerful] Of course not! I\'m more than two thirds of the country!', mood='happy')
S.C('p4', 'PRT', '[resignado] Yo inventé el idioma... y ahora soy el pequeño.', '[resigned] I invented the language... and now I\'m the little one.', mood='sad')
S.N('p5', 'Eso sí, Lusofonía ya tendría cinco Mundiales... todos de Brasil.', 'Still, Lusophonia would already have five World Cups... all from Brazil.', E('big', l1=T('5 🏆'), w='cinco', we='five', until=2.4))
# ---------------- PEQUEÑOS ----------------
S.sec('mini')
S.N('m1', 'Hay uniones más pequeñas, pero muy curiosas. El malayo y el indonesio son casi el mismo idioma: Indonesia, Malasia y Brunéi formarían Nusantara, con trescientos veinte millones de personas.', 'There are smaller but very curious unions. Malay and Indonesian are almost the same language: Indonesia, Malaysia and Brunei would form Nusantara, with three hundred and twenty million people.',
    *unite('MS', pad=0.85, stg=20, w='indonesia'), card('MS', w='nusantara'))
S.N('m2', 'El persa juntaría a Irán, Afganistán y Tayikistán: la Gran Persia.', 'Persian would bring together Iran, Afghanistan and Tajikistan: Greater Persia.',
    *unite('FA', pad=0.85, stg=20, w='irán', we='iran'), card('FA', w='gran', we='greater'))
S.C('m3', 'IRN', '[orgulloso] Como en los viejos tiempos del imperio.', '[proud] Just like the old days of the empire.', mood='happy')
S.N('m4', 'Y el neerlandés uniría a los Países Bajos, a Bélgica... y a Surinam, al otro lado del océano.', 'And Dutch would unite the Netherlands, Belgium... and Suriname, across the ocean.',
    *unite('NL', pad=0.35, stg=20, w='países', we='netherlands'), card('NL', w='surinam', we='suriname'))
S.N('m5', 'Y luego están los solitarios: Japón, Corea, Grecia, Italia o Turquía, que se quedan prácticamente igual.', 'And then there are the loners: Japan, Korea, Greece, Italy or Turkey, which stay pretty much the same.',
    E('cam', x=2350, y=560, z=0.8, d=90), E('tags', items=[{'iso': k, 't': T('SOLO', 'ALONE'), 'c': '#cfd6e0'} for k in ['JPN', 'KOR', 'GRC', 'ITA', 'TUR', 'THA', 'VNM']], stg=14, w='japón', we='japan'))
S.C('m6', 'JPN', '[tranquilo] Mejor. Así nadie me desordena nada.', '[calm] Good. That way nobody messes anything up.', mood='happy')
S.sec('balk')
S.N('b1', 'En los Balcanes pasa algo curioso: el serbio, el croata, el bosnio y el montenegrino se entienden perfectamente entre sí. Para los lingüistas, son variantes de una misma lengua.', 'In the Balkans something funny happens: Serbian, Croatian, Bosnian and Montenegrin are perfectly mutually understandable. For linguists, they\'re variants of one language.',
    *unite('SH', pad=0.8, stg=18, w='serbio', we='serbian'), card('SH', w='lingüistas', we='linguists'))
S.N('b2', 'Así que, en este mapa, los cuatro volverían a estar juntos.', 'So, on this map, all four would be together again.')
S.C('b3', 'HRV', '[incómodo] ¿Otra vez juntos? Bueno... pero el mar es mío.', '[awkward] Together again? Fine... but the coast is mine.', mood='curious')
S.N('b4', 'Rumanía y Moldavia, que hablan rumano, también se unirían. Y las dos Coreas... compartirían, al menos, el mismo color.', 'Romania and Moldova, which speak Romanian, would merge too. And the two Koreas... would at least share the same colour.',
    *unite('RO', pad=0.8, stg=20, w='rumanía', we='romania'), paint('KO', stg=20, w='coreas', we='koreas'), E('cam', **fitcam(ks('KO'), 0.8), w='coreas', we='koreas', d=70))
S.N('b5', 'E Italia se quedaría con San Marino y el Vaticano... que ya tenía dentro.', 'And Italy would absorb San Marino and the Vatican... which were already inside it.',
    *unite('IT', pad=0.8, stg=20, w='italia', we='italy'))
S.C('b6', 'ITA', '[feliz] ¡Perfecto! Nada cambia, pero ahora es oficial.', '[happy] Perfect! Nothing changes, but now it\'s official.', mood='happy')
S.N('b7', 'Y hay idiomas enormes que se quedarían sin país: el kurdo, con decenas de millones de hablantes repartidos entre Turquía, Irak, Irán y Siria. O el quechua, con unos ocho millones en los Andes.', 'And some huge languages would be left without a country: Kurdish, with tens of millions of speakers spread across Turkey, Iraq, Iran and Syria. Or Quechua, with about eight million in the Andes.',
    E('cam', **fitcam(['TUR', 'IRQ', 'IRN', 'SYR'], 0.8), d=70), E('pin', at=ne(43.5, 37.0), t=T('KURDO', 'KURDISH'), w='kurdo', we='kurdish', until='b7'),
    E('cam', **fitcam(['PER', 'BOL', 'ECU'], 0.8), w='quechua', d=70), E('pin', at=ne(-72.0, -13.5), t=T('QUECHUA'), w='quechua', until='b7'))
# ---------------- CTA ----------------
S.N('cta', 'Y antes de llegar a los dos gigantes, si te está gustando el vídeo, suscríbete. Es gratis y ayuda muchísimo.', 'And before we get to the two giants, if you\'re enjoying the video, subscribe. It\'s free and it helps a lot.', E('cta', p=0.15, until='cta'))
# ---------------- ESPAÑOL ----------------
S.sec('es')
S.N('e1', 'Y llegamos al español. Veinte países y Puerto Rico: de México a la Patagonia, el Caribe, España... y hasta Guinea Ecuatorial, en África.', 'And now, Spanish. Twenty countries plus Puerto Rico: from Mexico to Patagonia, the Caribbean, Spain... and even Equatorial Guinea, in Africa.',
    *unite('ES', pad=0.6, stg=8, w='veinte', we='twenty'), card('ES', w='méxico', we='mexico'), E('lift', iso='GNQ', w='guinea', until='e1'))
S.N('e2', 'Doce millones de kilómetros cuadrados y cuatrocientos ochenta millones de personas. Más grande que Estados Unidos, que Brasil y que China.', 'Twelve million square kilometres and four hundred and eighty million people. Bigger than the United States, Brazil and China.',
    E('cam', **fitcam(ks('ES')[:-2], 0.75), d=70), E('big', l1=T('12 M km²'), w='doce', we='twelve', until=2.4))
S.N('e3', 'La gran pregunta: ¿dónde estaría la capital? Ciudad de México es la ciudad hispanohablante más grande del mundo.', 'The big question: where would the capital be? Mexico City is the largest Spanish-speaking city in the world.',
    E('pin', at=ne(-99.13, 19.43), t=T('CDMX'), w='ciudad', we='mexico', until='e6'))
S.C('e4', 'MEX', '[emocionado] ¡Pues la capital aquí, güey! ¡Ya tenemos el Zócalo listo!', '[excited] Then the capital is here, dude! The Zócalo is ready!', mood='happy')
S.C('e5', 'ARG', '[indignado] ¡Ni loco! La capital es Buenos Aires, la más linda.', '[outraged] No way! The capital is Buenos Aires, the most beautiful.', mood='angry')
S.C('e6', 'ESP', '[ofendido] Perdonad, pero el idioma se llama castellano por algo.', '[offended] Excuse me, but the language is called Castilian for a reason.', mood='angry')
S.N('e7', 'Y en fútbol sería imparable: sumando Argentina, Uruguay y España, tendría siete Copas del Mundo.', 'And in football it would be unstoppable: adding up Argentina, Uruguay and Spain, it would have seven World Cups.',
    E('big', l1=T('7 🏆'), l2=T('MUNDIALES', 'WORLD CUPS'), w='siete', we='seven', until=2.8), E('cam', **fitcam(['ARG', 'URY', 'ESP'], 0.5), d=70))
S.C('e7b', 'COL', '[orgulloso] Y el café de la capital, sea cual sea, lo pongo yo.', '[proud] And wherever the capital ends up, the coffee is on me.', mood='happy')
S.C('e7c', 'CHL', '[ofendido] ¿Y a mí nadie me pregunta nada, po?', '[offended] And nobody asks me anything, huh?', mood='sad')
S.N('e7d', 'Además, el español es el segundo idioma con más hablantes nativos del mundo, solo por detrás del chino mandarín.', 'Plus, Spanish is the language with the second most native speakers in the world, behind only Mandarin Chinese.')
S.C('e8', 'URY', '[orgulloso] Y la primera de la historia fue mía, ¿eh?', '[proud] And the very first one was mine, alright?', mood='happy')
# ---------------- INGLES ----------------
S.sec('en')
S.N('n1', 'Y ahora, el monstruo: el inglés.', 'And now, the monster: English.', E('cam', x=1915, y=900, z=0.5, d=80), E('flash', p=0.1))
S.N('n2', 'Estados Unidos, el Reino Unido, Canadá, Australia, Nueva Zelanda... y gran parte de África, donde el inglés es el idioma oficial.', 'The United States, the United Kingdom, Canada, Australia, New Zealand... and a big part of Africa, where English is the official language.',
    *unite('EN', pad=0.4, stg=6, w='estados', we='united'), card('EN', w='áfrica', we='africa'))
S.N('n3', 'Cuarenta y cuatro países, contando las islas del Caribe y del Pacífico. Treinta y cinco millones de kilómetros cuadrados: el doble que Rusia. Y más de mil millones de personas.', 'Forty-four countries, counting the Caribbean and Pacific islands. Thirty-five million square kilometres: twice the size of Russia. And over one billion people.',
    E('big', l1=T('35 M km²'), l2=T('x2 RUSIA', 'x2 RUSSIA'), w='treinta', we='thirty', dt=60, until=2.8))
S.N('n3b', 'Normal: el inglés es el idioma más hablado del planeta. Según Ethnologue, unos mil quinientos millones de personas lo hablan, como primera o segunda lengua.', 'Makes sense: English is the most spoken language on the planet. According to Ethnologue, about one point five billion people speak it, as a first or second language.')
S.C('n4', 'USA', '[orgulloso] ¡Por fin! ¡El país más grande del mundo! ¡Y la capital, Washington!', '[proud] Finally! The biggest country in the world! And the capital is Washington!', mood='happy')
S.C('n5', 'GBR', '[aristocrático] Disculpa, querido... el idioma lo inventamos nosotros.', '[aristocratic] Excuse me, darling... we invented the language.', mood='curious')
S.C('n6', 'AUS', '[riendo] Tranquilos, que yo pongo las playas.', '[laughing] Relax, I\'ll bring the beaches.', mood='happy')
S.C('n7', 'NGA', '[calmado] Y ojo, que más de la mitad de la gente de este país viviría en África.', '[calm] And careful: more than half of this country\'s people would live in Africa.', mood='happy')
S.N('n8', 'Y es verdad: Nigeria, Kenia o Sudáfrica sumarían más de quinientos treinta millones de personas.', 'And it\'s true: Nigeria, Kenya, South Africa and the rest would add over five hundred and thirty million people.',
    E('cam', x=2150, y=1080, z=0.95, d=80))
S.C('n9', 'CAN', '[amable] ¿Y Quebec? Lo siento, pero Quebec se va con Francofonía.', '[polite] And Quebec? Sorry, but Quebec would rather join Francophonia.', mood='sad')
S.sec('duel')
S.N('x1', 'Y la gran pregunta: ¿qué pasaría en un cara a cara entre Hispania y Anglolandia?', 'And the big question: what would happen in a head-to-head between Hispania and Angloland?',
    E('cam', x=1500, y=900, z=0.55, d=80), E('vsmini', a='MEX', b='USA', t=T('HISPANIA vs ANGLOLANDIA', 'HISPANIA vs ANGLOLAND'), w='cara', we='head', until='x5'))
S.N('x2', 'En territorio y en población, gana Anglolandia de calle: casi el triple de tierra y más del doble de gente.', 'In land and population, Angloland wins easily: almost three times the land and more than twice the people.',
    E('duel', rows=[{'l': T('TERRITORIO', 'LAND'), 'a': T('12 M km²'), 'b': T('35 M km²'), 'w': 'b'}, {'l': T('POBLACIÓN', 'PEOPLE'), 'a': T('481 M'), 'b': T('1.049 M', '1,049 M'), 'w': 'b'}], ca='#ffd23f', cb='#e63946', w='territorio', we='land', until='x5'))
S.N('x3', 'Pero en fútbol... Hispania tendría siete Mundiales. Anglolandia, solo uno: el de Inglaterra en mil novecientos sesenta y seis.', 'But in football... Hispania would have seven World Cups. Angloland, just one: England\'s in nineteen sixty-six.',
    E('duel', rows=[{'l': T('TERRITORIO', 'LAND'), 'a': T('12 M km²'), 'b': T('35 M km²'), 'w': 'b'}, {'l': T('POBLACIÓN', 'PEOPLE'), 'a': T('481 M'), 'b': T('1.049 M', '1,049 M'), 'w': 'b'}, {'l': T('MUNDIALES', 'WORLD CUPS'), 'a': T('7'), 'b': T('1'), 'w': 'a'}], ca='#ffd23f', cb='#e63946', w='siete', we='seven', until='x5'))
S.C('x4', 'ARG', '[burlón] ¡Siete a uno! ¡Andá a jugar con la pelota ovalada!', '[mocking] Seven to one! Go play with your oval ball!', mood='happy')
S.C('x5', 'GBR', '[digno] Bueno... nosotros inventamos el fútbol, querido.', '[dignified] Well... we did invent football, darling.', mood='curious')
# ---------------- FINAL ----------------
S.sec('final')
S.N('end1', 'Así quedaría el nuevo mapa del mundo. Anglolandia, el más grande. Indostán, el más poblado. Y Gran Rusia, la que más tundra tiene.', 'This is the new world map. Angloland, the biggest. Hindustan, the most populated. And Greater Russia, with the most tundra.',
    E('cam', x=1915, y=900, z=0.5, d=110),
    E('board', title=T('LOS MÁS GRANDES', 'THE BIGGEST'), rows=[{'c': G[g][1], 'lbl': T(G[g][2], G[g][3]), 'v': area(g), 't': T(fm(area(g)) + ' km²', fm(area(g), True) + ' km²')} for g in sorted(G, key=lambda g: -area(g))[:6]], w='anglolandia', we='angloland', until='end1'),
    E('board', title=T('LOS MÁS POBLADOS', 'THE MOST POPULATED'), rows=[{'c': G[g][1], 'lbl': T(G[g][2], G[g][3]), 'v': pop(g), 't': T(fm(pop(g)), fm(pop(g), True))} for g in sorted(G, key=lambda g: -pop(g))[:6]], w='indostán', we='hindustan', until='end1b'))
S.N('end1b', 'De casi doscientos países, el mundo pasaría a tener menos de setenta.', 'From almost two hundred countries, the world would go down to fewer than seventy.', E('big', l1=T('196 → 68'), w='setenta', we='seventy', until=2.6))
S.N('end1c', 'Y en número de países, ganaría también el inglés, con cuarenta y cuatro. Luego el francés, con veintidós, el español con veintiuno... y el árabe con veinte.', 'And in number of countries, English would win too, with forty-four. Then French with twenty-two, Spanish with twenty-one... and Arabic with twenty.',
    E('board', title=T('MÁS PAÍSES UNIDOS', 'MOST COUNTRIES MERGED'), rows=[{'c': G[g][1], 'lbl': T(G[g][2], G[g][3]), 'v': len(ks(g)), 't': T(str(len(ks(g))))} for g in ['EN', 'FR', 'ES', 'AR', 'PT']], p=0.05, until='end1c'))
S.N('end1d', 'Aunque, si cada uno de los más de siete mil idiomas vivos del mundo tuviera su propio país... el mapa sería un caos de siete mil colores.', 'Although, if each of the world\'s more than seven thousand living languages had its own country... the map would be a chaos of seven thousand colours.',
    E('confetti', p=0.4, until='end1d'))
S.N('end2', 'Y Hispania... la única con siete Mundiales.', 'And Hispania... the only one with seven World Cups.', E('cam', **fitcam(ks('ES')[:-2], 0.65), d=80))
S.N('end3', 'Y tú, ¿en qué país-idioma te tocaría vivir? ¿Y cuál crees que sería el más fuerte? Te leo en los comentarios.', 'And you, which language-country would you live in? And which one would be the strongest? Tell me in the comments.',
    E('cam', x=1915, y=900, z=0.5, d=90), E('end', l1=T('¿Y TÚ DÓNDE VIVIRÍAS?', 'WHERE WOULD YOU LIVE?'), l2=T('Déjalo en los comentarios 👇', 'Tell me in the comments 👇'), until=99999))
S.music = [('hook', 'Investigations'), ('de', 'Carefree'), ('ar', 'Fluffing_a_Duck'), ('mini', 'Carefree'), ('es', 'Hyperfun'), ('en', 'Investigations'), ('final', 'Carefree')]
