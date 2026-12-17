"""guion del minuto de prueba (narrador + paises que hablan) -> data/script.json + trabajo de voces pa la nube"""
import json
NARR = 'w495jEjc73YEWOkc3VLu'   # el faraon, x1.18
ARV = ('QK4xDwo9ESPHA4JNUpX3', 'c6f68092886bf0a8789a060049e645ea8b1fedd862cc9bc81a674a717a91eb92')  # tomas, argentino
CLV = ('ClNifCEVq1smkl4M3aTk', '6a293afcea2392ba30f4ff6fc8b488d8ac4a29bfacd75a65372655e642b32029')  # cristian cornejo, chileno
ECV = ('pUMGuUt2CdIr0gdKAupW', '41f6602581087cb36cff037119b9e4c07e937551f84a0147cc3bdd275521da8c')  # fausto orellana, ecuatoriano
PEV = ('I9uZPOVoQkQEhHPStmJz', 'SHARED')  # jair solano, peruano
# (id, quien, texto). quien = narr o iso3 del pais que habla
L = [
 ('n1', 'narr', '¿Y si cada país fuera tan alto como su montaña más alta?'),
 ('n2', 'narr', 'Cada país se levanta hasta la altura de su techo. Vamos a recorrer medio mundo... y empezamos por Sudamérica, donde viven los gigantes.'),
 ('n3', 'narr', 'Argentina se dispara: seis mil novecientos sesenta y un metros. El Aconcagua, la montaña más alta del planeta fuera de Asia.'),
 ('k_arg', 'ARG', '¡Miren, che! ¡Desde acá arriba veo hasta Brasil!'),
 ('n4', 'narr', 'Chile se queda a un paso: seis mil ochocientos noventa y tres metros, con el Ojos del Salado... el volcán más alto del mundo.'),
 ('k_chl', 'CHL', 'Sesenta y ocho metros más bajo... ¡pero el volcán es mío, po!'),
 ('n5', 'narr', 'Perú sube hasta seis mil setecientos sesenta y ocho metros, con el Huascarán: la montaña más alta de todo el trópico.'),
 ('k_per', 'PER', '¡Asu mare, qué tal vista, causa!'),
 ('n6', 'narr', 'Bolivia: seis mil quinientos cuarenta y dos, con el nevado Sajama. Y juega con ventaja: su sede de gobierno, La Paz, ya está a más de tres mil seiscientos metros.'),
 ('n7', 'narr', 'Ecuador llega a seis mil doscientos sesenta y tres, con el Chimborazo. Parece poco al lado de sus vecinos... pero tiene un truco.'),
 ('n8', 'narr', 'La Tierra no es una bola perfecta: es más ancha por el ecuador. Así que, medido desde el centro del planeta, la cima del Chimborazo está más lejos que la del Everest. Unos dos kilómetros más.'),
 ('k_ecu', 'ECU', '¡Soy el punto más cercano a las estrellas!'),
]
V = {'ARG': ARV, 'CHL': CLV, 'PER': PEV, 'ECU': ECV}
json.dump({'lines': [{'id': i, 'who': w, 'text': t} for i, w, t in L]}, open('/home/claude/mont/data/script.json', 'w'), ensure_ascii=False, indent=1)
job = {'model': 'eleven_v4', 'plain': True, 'lines': []}
for i, w, t in L:
    if w == 'narr': job['lines'].append({'id': i, 'voice': NARR, 'name': 'El Faraon', 'text': t, 'stability': 0.5, 'language': 'es', 'strict': False})
    else: job['lines'].append({'id': i, 'voice': V[w][0], 'owner': V[w][1], 'name': i, 'text': t, 'stability': 0.5, 'language': 'es', 'strict': False})
json.dump(job, open('/home/claude/claude-render/geodoc/qt/voices_mont1.json', 'w'), ensure_ascii=False, indent=0)
print(len(job['lines']), 'tomas,', sum(len(l['text']) for l in job['lines']), 'caracteres')
