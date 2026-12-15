# ¿Quien ganaria un campeonato de cocina entre paises? (solo es) - notas TasteAtlas 2025/26
import json, os, sys
sys.path.insert(0, os.path.dirname(__file__))
from lib import *
D = os.path.dirname(__file__)
CO = json.load(open(f'{D}/countries.json'))
SC = {'ITA': 4.64, 'GRC': 4.60, 'PER': 4.54, 'PRT': 4.53, 'ESP': 4.53, 'JPN': 4.49, 'TUR': 4.49, 'CHN': 4.48, 'FRA': 4.48, 'IDN': 4.48, 'MEX': 4.46, 'SRB': 4.45, 'IND': 4.43,
      'POL': 4.42, 'USA': 4.42, 'VNM': 4.36, 'BRA': 4.36, 'HRV': 4.35, 'KOR': 4.34, 'LBN': 4.34, 'GEO': 4.32, 'HUN': 4.32, 'COL': 4.31, 'THA': 4.29, 'PHL': 4.28, 'ARG': 4.27,
      'DEU': 4.27, 'RUS': 4.27, 'MYS': 4.26, 'MAR': 4.25, 'ROU': 4.25, 'CHL': 4.25}
RK = {k: i + 1 for i, k in enumerate(SC)}
DISH = {'ITA': ('1f355', 'Pizza napolitana'), 'HRV': ('1f372', 'Pašticada'), 'ARG': ('1f969', 'Asado'), 'CHL': ('1f33d', 'Pastel de choclo'), 'MEX': ('1f32e', 'Tacos al pastor'),
        'COL': ('1f373', 'Bandeja paisa'), 'USA': ('1f354', 'Hamburguesa'), 'RUS': ('1f95f', 'Pelmeni'), 'ESP': ('1f958', 'Paella'), 'MAR': ('1f372', 'Tajín'),
        'FRA': ('1f950', 'Cruasán'), 'DEU': ('1f32d', 'Bratwurst'), 'JPN': ('1f363', 'Sushi'), 'VNM': ('1f35c', 'Pho'), 'KOR': ('1f35a', 'Bibimbap'), 'PHL': ('1f357', 'Adobo'),
        'GRC': ('1f959', 'Gyros'), 'SRB': ('1f356', 'Ćevapi'), 'TUR': ('1f959', 'Kebab'), 'GEO': ('1f9c0', 'Jachapuri'), 'CHN': ('1f95f', 'Jiaozi'), 'THA': ('1f35b', 'Curri verde'),
        'IND': ('1f35b', 'Pollo tikka masala'), 'LBN': ('1f9c6', 'Hummus y falafel'), 'PER': ('1f41f', 'Ceviche'), 'HUN': ('1f372', 'Gulash'), 'BRA': ('1fad8', 'Feijoada'),
        'MYS': ('1f35a', 'Nasi lemak'), 'PRT': ('1f967', 'Pastel de nata'), 'POL': ('1f95f', 'Pierogi'), 'IDN': ('1f35b', 'Rendang'), 'ROU': ('1f96c', 'Sarmale')}
R32 = [('ITA', 'HRV'), ('ARG', 'CHL'), ('MEX', 'COL'), ('USA', 'RUS'), ('ESP', 'MAR'), ('FRA', 'DEU'), ('JPN', 'VNM'), ('KOR', 'PHL'),
       ('GRC', 'SRB'), ('TUR', 'GEO'), ('CHN', 'THA'), ('IND', 'LBN'), ('PER', 'HUN'), ('BRA', 'MYS'), ('PRT', 'POL'), ('IDN', 'ROU')]
def win(a, b): return a if (SC[a], -RK[a]) > (SC[b], -RK[b]) else b
R16 = [(win(*R32[i]), win(*R32[i + 1])) for i in range(0, 16, 2)]
QF = [(win(*R16[i]), win(*R16[i + 1])) for i in range(0, 8, 2)]
SF = [(win(*QF[i]), win(*QF[i + 1])) for i in range(0, 4, 2)]
FIN = (win(*SF[0]), win(*SF[1]))
TER = tuple(x for m in SF for x in m if x != win(*m))
def nm(k): return CO['GBR' if k == 'GBR' else k]['es']
def bracket(stage, **kw):
    rr = [R32, R16, QF, SF, [FIN]]
    out = []
    for i, r in enumerate(rr[:stage + 1]):
        out.append([[a, b, win(a, b) if i < stage else None] for a, b in r])
    return E('bracket', rounds=out, **kw)
def vs(a, b, id, **kw):
    return [E('vs', id=id, a=a, b=b, an=T(nm(a)), bn=T(nm(b)), da={'e': DISH[a][0], 'n': T(DISH[a][1])}, db={'e': DISH[b][0], 'n': T(DISH[b][1])}, sa=SC[a], sb=SC[b], win=win(a, b), **kw),
            E('cam', **fitcam([a, b], 0.75), **{k: v for k, v in kw.items() if k in ('w', 'p')}, d=70), E('lift', iso=a, **{k: v for k, v in kw.items() if k in ('w', 'p', 'until')}), E('lift', iso=b, **{k: v for k, v in kw.items() if k in ('w', 'p', 'until')})]
def score(id, **kw): return E('vss', id=id, **kw)
def winner(id, **kw): return E('vsw', id=id, **kw)
def fl(ks, **kw): return E('flags', iso=list(ks), until=99999, **kw)
ALL = [x for m in R32 for x in m]

S = Spec('chef', ('es',))
S.sec('hook')
S.N('h1', '¿Qué país tiene la mejor comida del mundo?', None, E('title', l1=T('¿QUIÉN GANARÍA UN MUNDIAL'), l2=T('DE COCINA?'), until='h1'), E('cam', x=1915, y=900, z=0.5, d=1))
S.N('h2', 'Italia con su pizza. México con sus tacos. Perú con su ceviche. España con su paella.', None,
    E('dish', iso='ITA', e='1f355', w='italia', until=1.6), E('dish', iso='MEX', e='1f32e', w='méxico', until=1.6), E('dish', iso='PER', e='1f41f', w='perú', until=1.6), E('dish', iso='ESP', e='1f958', w='españa', until=1.6),
    fl(['ITA', 'MEX', 'PER', 'ESP'], stg=20, p=0.0))
S.C('h3', 'ARG', '[indignado] ¿Y el asado qué? ¡El asado es lo mejor del mundo!', None, mood='angry')
S.N('h4', 'Hoy lo decidimos de verdad: treinta y dos países, un torneo a eliminatoria directa... y un solo campeón.', None,
    fl(ALL, stg=3, w='treinta'), E('cam', x=1915, y=820, z=0.55, d=90), E('big', l1=T('32'), l2=T('PAÍSES'), w='treinta', until=2.2))
S.N('h5', 'Y ojo, porque el resultado no lo decido yo.', None)
S.sec('reglas')
S.N('l1', 'Las notas salen de TasteAtlas, la guía gastronómica que puntúa las cocinas del mundo con cientos de miles de valoraciones de usuarios.', None,
    E('rules', items=[{'e': '2b50', 't': T('Nota TasteAtlas 2025/26 (sobre 5)')}, {'e': '1f465', 't': T('590.000 valoraciones')}], stg=[0, 'cientos'], until='l2'))
S.N('l2', 'Entran las treinta y dos mejores cocinas de su ranking de dos mil veinticinco. En cada cruce, gana la que tiene mejor nota. Sin trampas.', None)
S.N('l3', 'Así queda el cuadro. ¡Que empiece el campeonato!', None, bracket(0, p=0.0, until='l3'))
# ---------------- DIECISEISAVOS ----------------
S.sec('r32')
S.N('a1', 'Dieciseisavos de final. Abre el torneo la gran favorita: Italia, con su pizza napolitana... contra Croacia y su pašticada.', None,
    E('region', t=T('DIECISEISAVOS'), until=99999), *vs('ITA', 'HRV', 'm1', w='italia', until='a2'))
S.N('a2', 'Cuatro sesenta y cuatro contra cuatro treinta y cinco. Italia pasa sin despeinarse.', None, score('m1', w='cuatro'), winner('m1', w='italia'))
S.N('a2b', 'Dato: el arte del pizzero napolitano es Patrimonio Cultural Inmaterial de la Unesco desde dos mil diecisiete.', None, E('big', l1=T('UNESCO'), l2=T('2017'), w='patrimonio', until=2.4))
S.C('a2c', 'HRV', '[resignado] Bueno... me vuelvo a la playa de Dubrovnik.', None, mood='sad')
S.N('a3', 'Y el primer clásico: Argentina contra Chile. Asado contra pastel de choclo.', None, *vs('ARG', 'CHL', 'm2', w='argentina', until='a6'))
S.C('a4', 'CHL', '[confiado] Esta vez sí te gano, po.', None, mood='happy')
S.N('a5', 'Cuatro veintisiete... contra cuatro veinticinco. ¡Por dos centésimas! Argentina pasa.', None, score('m2', w='cuatro'), winner('m2', w='argentina'))
S.C('a6', 'ARG', '[burlón] ¡Dos centésimas, pero gané igual, eh!', None, mood='happy')
S.N('a7', 'México y sus tacos al pastor contra Colombia y su bandeja paisa: cuatro cuarenta y seis contra cuatro treinta y uno. México, adentro.', None,
    *vs('MEX', 'COL', 'm3', w='méxico', until='a7'), score('m3', w='cuatro'), winner('m3', w='adentro'))
S.N('a7b', 'Y no es casualidad: la cocina tradicional mexicana fue la primera cocina nacional reconocida por la Unesco, en dos mil diez, junto a la comida gastronómica de los franceses.', None, E('big', l1=T('UNESCO'), l2=T('2010'), w='unesco', until=2.4))
S.C('a7c', 'COL', '[triste] Pues con la bandeja paisa yo quedo lleno para tres días, parce.', None, mood='sad')
S.N('a8', 'Estados Unidos contra Rusia, hamburguesa contra pelmeni. Gana la hamburguesa.', None, *vs('USA', 'RUS', 'm4', w='estados', until='a9'), score('m4', w='hamburguesa', dt=40), winner('m4', w='gana'))
S.C('a9', 'USA', '[orgulloso] ¡Ja! ¡Con extra de queso!', None, mood='happy')
S.C('a9b', 'RUS', '[serio] En Siberia, los pelmeni se congelan solos. Eso también es tecnología.', None, mood='sad')
S.N('a10', 'España, con su paella, contra Marruecos y su tajín. Cuatro cincuenta y tres para España. No hay color.', None,
    *vs('ESP', 'MAR', 'm5', w='españa', until='a10'), score('m5', w='cuatro'), winner('m5', w='color'))
S.N('a11', 'Francia contra Alemania: el cruasán contra la salchicha. Francia, cuatro cuarenta y ocho. Alemania, cuatro veintisiete. Fuera Alemania.', None,
    *vs('FRA', 'DEU', 'm6', w='francia', until='a12'), score('m6', w='cuatro'), winner('m6', w='fuera'))
S.C('a12', 'DEU', '[serio] La salchicha merecía más respeto.', None, mood='sad')
S.N('a13', 'Japón gana al pho de Vietnam con su sushi, y Corea del Sur supera a Filipinas por solo seis centésimas.', None,
    *vs('JPN', 'VNM', 'm7', w='japón', until=2.6), score('m7', w='sushi'), winner('m7', w='sushi', dt=30),
    *vs('KOR', 'PHL', 'm8', w='corea', until='a13'), score('m8', w='seis'), winner('m8', w='centésimas'))
S.N('a13b', 'Por cierto, la cocina tradicional japonesa, el washoku, también es patrimonio de la Unesco. Y Corea tiene en esa lista su tradición de preparar kimchi.', None, E('cam', **fitcam(['JPN', 'KOR'], 0.8), d=60))
S.C('a13c', 'KOR', '[emocionado] ¡Y con kimchi en cada comida, eh!', None, mood='happy')
S.N('a14', 'Grecia aplasta a Serbia con su gyros, y Turquía se lleva el duelo del kebab contra el jachapuri de Georgia.', None,
    *vs('GRC', 'SRB', 'm9', w='grecia', until=2.6), score('m9', w='aplasta'), winner('m9', w='gyros'),
    *vs('TUR', 'GEO', 'm10', w='turquía', until='a14'), score('m10', w='kebab'), winner('m10', w='georgia'))
S.N('a15', 'China pasa con sus jiaozi contra el curri de Tailandia. Y la India se impone al Líbano.', None,
    *vs('CHN', 'THA', 'm11', w='china', until=2.4), score('m11', w='jiaozi'), winner('m11', w='tailandia'),
    *vs('IND', 'LBN', 'm12', w='india', until='a15'), score('m12', w='impone'), winner('m12', w='líbano'))
S.N('a16', 'Y llega uno de los favoritos: Perú, con su ceviche, contra Hungría y su gulash.', None, *vs('PER', 'HUN', 'm13', w='perú', until='a18'))
S.N('a17', 'Cuatro cincuenta y cuatro. La tercera mejor nota de todo el torneo. Perú, a octavos.', None, score('m13', w='cuatro'), winner('m13', w='octavos'))
S.N('a17b', 'Y desde dos mil veintitrés, la tradición del ceviche peruano también es patrimonio de la Unesco.', None, E('big', l1=T('UNESCO'), l2=T('2023'), w='unesco', until=2.4))
S.C('a18', 'PER', '[orgulloso] ¡Y esto recién empieza, causa!', None, mood='happy')
S.N('a19', 'Brasil gana a Malasia con su feijoada, Portugal deja fuera a Polonia con el pastel de nata... e Indonesia, con su rendang, elimina a Rumanía.', None,
    *vs('BRA', 'MYS', 'm14', w='brasil', until=2.4), score('m14', w='malasia'), winner('m14', w='feijoada'),
    *vs('PRT', 'POL', 'm15', w='portugal', until=2.6), score('m15', w='polonia'), winner('m15', w='nata'),
    *vs('IDN', 'ROU', 'm16', w='indonesia', until='a19'), score('m16', w='rendang'), winner('m16', w='rumanía'))
S.C('a19b', 'POL', '[resignado] Mis pierogi no se merecían esto.', None, mood='sad')
S.N('a20', 'Así queda el cuadro de octavos.', None, E('cam', x=1915, y=820, z=0.55, d=60), bracket(1, p=0.0, until='a20'))
S.N('cta', 'Y si ya tienes hambre... suscríbete, que es gratis y no engorda.', None, E('cta', p=0.1, until='cta'))
# ---------------- OCTAVOS ----------------
S.sec('r16')
S.N('b1', 'Octavos de final. Italia contra Argentina.', None, E('region', t=T('OCTAVOS'), until=99999), *vs('ITA', 'ARG', 'n1', w='italia', until='b4'))
S.C('b2', 'ARG', '[confiado] Tranquilo, que mi asado no le teme a nadie.', None, mood='happy')
S.C('b3', 'ITA', '[burlón] Mamma mia... ¿y mi abuela te enseñó a hacer la milanesa o no?', None, mood='happy')
S.N('b4', 'Cuatro sesenta y cuatro contra cuatro veintisiete. Italia gana... y muchos dicen que la cocina argentina tiene más de italiana de lo que parece.', None, score('n1', w='cuatro'), winner('n1', w='gana'))
S.N('b5', 'Y el gran derbi de Norteamérica: México contra Estados Unidos. Tacos contra hamburguesa.', None, *vs('MEX', 'USA', 'n2', w='méxico', until='b8'))
S.C('b6', 'MEX', '[emocionado] ¡Órale, aquí no hay competencia, güey!', None, mood='happy')
S.N('b7', 'Cuatro cuarenta y seis contra cuatro cuarenta y dos. México se queda con el derbi.', None, score('n2', w='cuatro'), winner('n2', w='queda'))
S.C('b8', 'USA', '[enfadado] Okay... pero el kétchup lo pongo yo.', None, mood='angry')
S.N('b9', 'España contra Francia: paella contra cruasán. Cuatro cincuenta y tres contra cuatro cuarenta y ocho. España, a cuartos.', None,
    *vs('ESP', 'FRA', 'n3', w='españa', until='b10'), score('n3', w='cuatro'), winner('n3', w='cuartos'))
S.C('b10', 'FRA', '[ofendido] ¡Esto es un escándalo! ¡Inventamos la alta cocina!', None, mood='angry')
S.N('b11', 'Japón contra Corea del Sur. Sushi contra bibimbap. Gana Japón, cuatro cuarenta y nueve.', None, *vs('JPN', 'KOR', 'n4', w='japón', until='b11'), score('n4', w='gana'), winner('n4', w='nueve'))
S.N('b12', 'Grecia contra Turquía: dos vecinos que llevan siglos discutiendo de quién es cada plato. Gana Grecia, con cuatro sesenta.', None,
    *vs('GRC', 'TUR', 'n5', w='grecia', until='b13'), score('n5', w='gana'), winner('n5', w='sesenta'))
S.C('b13', 'TUR', '[indignado] ¡Ese gyros se parece mucho a mi kebab!', None, mood='angry')
S.N('b14', 'China contra India, el choque de los gigantes: cuatro cuarenta y ocho contra cuatro cuarenta y tres. Pasa China.', None, *vs('CHN', 'IND', 'n6', w='china', until='b14'), score('n6', w='cuatro'), winner('n6', w='pasa'))
S.N('b15', 'Perú contra Brasil: ceviche contra feijoada. Perú gana con claridad: cuatro cincuenta y cuatro contra cuatro treinta y seis.', None, *vs('PER', 'BRA', 'n7', w='perú', until='b16'), score('n7', w='claridad'), winner('n7', w='gana'))
S.C('b16', 'BRA', '[triste] Bueno... me vuelvo a la playa con mi feijoada.', None, mood='sad')
S.N('b17', 'Y Portugal contra Indonesia. Pastel de nata contra rendang. Portugal, cuatro cincuenta y tres. A cuartos.', None, *vs('PRT', 'IDN', 'n8', w='portugal', until='b17'), score('n8', w='nata', dt=40), winner('n8', w='cuartos'))
S.C('b17b', 'IDN', '[sorprendido] ¿Por cinco centésimas? ¡El rendang lleva ocho horas cocinándose!', None, mood='shock')
S.N('b18', 'Ya tenemos los ocho mejores.', None, E('cam', x=1915, y=820, z=0.55, d=60), bracket(2, p=0.0, until='b18'))
# ---------------- CUARTOS ----------------
S.sec('qf')
S.N('c1', 'Cuartos de final. Italia contra México. La pizza contra los tacos.', None, E('region', t=T('CUARTOS'), until=99999), *vs('ITA', 'MEX', 'q1', w='italia', until='c4'))
S.C('c2', 'MEX', '[confiado] Con el picante que traigo, te vas a enchilar, compadre.', None, mood='happy')
S.N('c3', 'Pero Italia tiene la mejor nota del mundo: cuatro sesenta y cuatro. México se despide con la cabeza alta.', None, score('q1', w='cuatro'), winner('q1', w='despide'))
S.C('c4', 'ITA', '[feliz] Grazie, amico. ¡Pero esos tacos estaban buonissimi!', None, mood='love')
S.N('c5', 'España contra Japón. Paella contra sushi: el arroz, en las dos esquinas.', None, *vs('ESP', 'JPN', 'q2', w='españa', until='c7'))
S.N('c6', 'Cuatro cincuenta y tres contra cuatro cuarenta y nueve. España, a semifinales.', None, score('q2', w='cuatro'), winner('q2', w='semifinales'))
S.C('c7', 'ESP', '[emocionado] ¡Y sin echarle chorizo, eh!', None, mood='happy')
S.N('c8', 'Grecia contra China. Cuatro sesenta contra cuatro cuarenta y ocho. Grecia sigue intratable.', None, *vs('GRC', 'CHN', 'q3', w='grecia', until='c8'), score('q3', w='cuatro'), winner('q3', w='intratable'))
S.N('c9', 'Y el cruce más ajustado del torneo: Perú contra Portugal.', None, *vs('PER', 'PRT', 'q4', w='perú', until='c13'))
S.C('c10', 'PRT', '[confiado] Tengo trescientas sesenta y cinco recetas de bacalao. Una para cada día.', None, mood='happy')
S.C('c11', 'PER', '[nervioso] Y yo tengo el ceviche, ¿ah?', None, mood='curious')
S.N('c12', 'Cuatro cincuenta y cuatro... contra cuatro cincuenta y tres. ¡Por una centésima! ¡Perú está en semifinales!', None, score('q4', w='cuatro'), winner('q4', w='perú'), E('flash', w='perú'))
S.C('c13', 'PER', '[eufórico] ¡Arriba Perú, carajo!', None, mood='love')
S.N('c14', 'Las semifinales están servidas.', None, E('cam', x=1915, y=820, z=0.55, d=60), bracket(3, p=0.0, until='c14'))
# ---------------- SEMIS ----------------
S.sec('sf')
S.N('d1', 'Primera semifinal: Italia contra España. El Mediterráneo, partido en dos.', None, E('region', t=T('SEMIFINALES'), until=99999), *vs('ITA', 'ESP', 's1', w='italia', until='d5'))
S.C('d2', 'ESP', '[desafiante] Pizza, pasta, sí... pero yo tengo el jamón ibérico.', None, mood='happy')
S.C('d3', 'ITA', '[orgulloso] ¿Y yo qué? ¡El parmesano, la mozzarella, el prosciutto!', None, mood='angry')
S.N('d4', 'Cuatro sesenta y cuatro contra cuatro cincuenta y tres. Italia, a la final.', None, score('s1', w='cuatro'), winner('s1', w='italia'))
S.C('d5', 'ESP', '[resignado] Bueno... al menos queda el partido por el tercer puesto.', None, mood='sad')
S.N('d6', 'Segunda semifinal: Grecia contra Perú. La cocina mediterránea contra la gran potencia de Sudamérica.', None, *vs('GRC', 'PER', 's2', w='grecia', until='d9'))
S.C('d7', 'PER', '[emocionado] ¡Vamos, que todo Sudamérica está conmigo!', None, mood='happy')
S.N('d8', 'Cuatro sesenta... contra cuatro cincuenta y cuatro. Grecia gana. Perú cae, pero se va como la mejor cocina de toda América.', None, score('s2', w='cuatro'), winner('s2', w='gana'))
S.C('d9', 'GRC', '[sonriente] Bien jugado, amigo. Tu ceviche es una maravilla.', None, mood='happy')
# ---------------- TERCER PUESTO ----------------
S.sec('ter')
S.N('t1', 'Partido por el tercer puesto: España contra Perú. La madre patria contra el alumno aventajado.', None, E('region', t=T('3.er PUESTO'), until=99999), *vs('ESP', 'PER', 't1', w='españa', until='t4'))
S.N('t2', 'Cuatro cincuenta y tres para España... cuatro cincuenta y cuatro para Perú. ¡Otra vez por una centésima! ¡Perú, bronce del mundo!', None, score('t1', w='cuatro'), winner('t1', w='bronce'), E('medal', iso='PER', c='#cd7f32', w='bronce', until=99999))
S.C('t3', 'PER', '[feliz] ¡Bronce mundial! ¡Esto lo celebro con un pisco!', None, mood='love')
S.C('t4', 'CHL', '[molesto] Oye, el pisco es chileno.', None, mood='angry')
# ---------------- FINAL ----------------
S.sec('final')
S.N('f1', 'Y llega la gran final del Mundial de cocina. Italia contra Grecia. La pizza contra el gyros. Las dos mejores notas del planeta.', None,
    E('region', t=T('LA FINAL'), until=99999), *vs('ITA', 'GRC', 'fi', w='italia', until='f6'), E('flash', p=0.0))
S.N('f2', 'Grecia fue campeona de este mismo ranking el año pasado.', None, E('big', l1=T('#1'), l2=T('EN 2024/25'), w='campeona', until=2.4))
S.C('f3', 'GRC', '[confiado] Ya gané una vez. Puedo hacerlo otra.', None, mood='happy')
S.N('f4', 'Pero esta vez la nota de Italia es cuatro sesenta y cuatro... y la de Grecia, cuatro sesenta.', None, score('fi', w='cuatro'))
S.N('f5', '¡Italia es campeona del mundo de la cocina!', None, winner('fi', w='italia'), E('crown', iso='ITA', w='italia', until=99999), E('confetti', w='italia', until=99999), E('flash', w='italia'))
S.C('f6', 'ITA', '[eufórico] ¡Campioni del mondo! ¡Pizza para todos, invito yo!', None, mood='love')
S.N('f7', 'Así queda el podio: Italia, oro. Grecia, plata. Y Perú, bronce, la mejor cocina de América.', None,
    E('podium', a='ITA', b='GRC', c='PER', p=0.05, until=99999), E('cam', x=1700, y=700, z=0.7, d=90))
S.C('f8', 'ARG', '[indignado] Yo sigo diciendo que el asado era campeón...', None, mood='angry')
S.N('f9', 'Y tú, ¿qué cocina habría puesto en la final? ¿Estás de acuerdo con el podio? Te leo en los comentarios.', None,
    E('end', l1=T('¿Y TU CAMPEÓN?'), l2=T('Déjalo en los comentarios 👇'), p=0.0, until=99999))
S.music = [('hook', 'Quirky_Dog'), ('r32', 'Monkeys_Spinning_Monkeys'), ('r16', 'Hyperfun'), ('qf', 'Sneaky_Snitch'), ('sf', 'Investigations'), ('final', 'Hyperfun')]
# un respiro despues de cada ganador
for i, l in enumerate(S.lines[:-1]):
    if any(e.get('type') in ('vsw', 'bracket') for e in l['ev']) and S.lines[i + 1]['gap'] is None: S.lines[i + 1]['gap'] = 0.9
