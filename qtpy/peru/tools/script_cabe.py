"""guion del video (narrador + cameos) -> data/script.json + trabajos de voz pa la nube"""
import json
P = '/home/claude/peru/'
NARR = 'w495jEjc73YEWOkc3VLu'  # El Faraón (narrador fijo de El Mapa Curioso / Atlas Loco), se acelera x1,18
NARR_CHRIS = 'iP95p4xoKVk53GoZ742B'  # Chris (premade, ingles americano, conversacional) hablando en español; antes David Martin
NARR_OLD = 'Nh2zY9kknu6z4pZy6FhD'; NARR_OWN = 'e9a6840c69b79812b77ea81fa11d55aaf80dcf1938fa0137bf7f514f67f75c99'   # David Martin (castellano, el mas clonado)
JOHNNY = ('d5UAjYhvzEX3wkRfxPTM', None)   # voz ES ya probada en la skill       # voz de la cara de españa
MEXV = ('qKiF0EEU7wtRm1G2mLMh', None)
LUIZ = ('BECjFqjKpX1jVslC0trK', None); MARCEL = ('Pu9MMuPx0BqjFaVxHf8W', None); LORD = ('erjfZbWOeOlXoejyglLN', None)
# (id, ancla, texto).  ancla: 'h'=intro, ('r',ri)=ronda, ('c',ri,j)=pais, ('s',ri)=cierre, 'cta', ('f',k)
N = [
 ('h1', 'h', '¿Cuántos países caben dentro de Perú?'),
 ('h2', 'h', 'Perú: un millón doscientos ochenta y cinco mil kilómetros cuadrados. Lo convertimos en hexágonos de mil kilómetros cuadrados cada uno... y le salen mil doscientos ochenta y cinco.'),
 ('h3', 'h', 'La regla: un país cabe si su superficie entra en el hueco libre. ¿Cuántos crees que caben? Déjalo en los comentarios, que al final lo comprobamos.'),
 ('r0', ('r', 0), 'Ronda uno: los vecinos.'),
 ('c0_0', ('c', 0, 0), 'Ecuador, el vecino del norte: entra sin problema. Veintidós por ciento.'),
 ('c0_1', ('c', 0, 1), 'Chile, con sus cuatro mil kilómetros de largo... ¡también entra! Ochenta y uno por ciento.'),
 ('c0_2', ('c', 0, 2), 'Bolivia... no cabe. Le sobran más de ochocientos cincuenta mil kilómetros cuadrados.'),
 ('c0_3', ('c', 0, 3), '¿Y Colombia? Tampoco.'),
 ('c0_4', ('c', 0, 4), 'Brasil, ni de broma: Perú cabe dentro de Brasil más de seis veces y media.'),
 ('s0', ('s', 0), 'Dos vecinos dentro, y Perú ya al ochenta y uno por ciento.'),
 ('r1', ('r', 1), 'Ronda dos: Europa.'),
 ('c1_0', ('c', 1, 0), 'España, la madre patria... ¡entra entera! Treinta y nueve por ciento.'),
 ('c1_1', ('c', 1, 1), 'Y Francia, el país más grande de la Unión Europea, también. ¡Ochenta y dos por ciento!'),
 ('c1_2', ('c', 1, 2), '¿Alemania? Ya no cabe.'),
 ('c1_3', ('c', 1, 3), 'El Reino Unido... ¡por solo dieciséis mil kilómetros cuadrados! No cabe.'),
 ('c1_4', ('c', 1, 4), 'Italia, tampoco.'),
 ('c1_5', ('c', 1, 5), 'Pero Portugal sí,'),
 ('c1_6', ('c', 1, 6), 'Países Bajos,'),
 ('c1_7', ('c', 1, 7), 'Suiza,'),
 ('c1_8', ('c', 1, 8), 'Bélgica,'),
 ('c1_9', ('c', 1, 9), 'y Eslovenia: ¡noventa y nueve coma nueve por ciento!'),
 ('c1_10', ('c', 1, 10), '¿Luxemburgo? ¡No cabe por mil cien kilómetros cuadrados!'),
 ('c1_11', ('c', 1, 11), 'Andorra sí,'),
 ('c1_12', ('c', 1, 12), 'y el Vaticano, que no llega ni a un kilómetro cuadrado.'),
 ('s1', ('s', 1), 'Nueve países europeos dentro de Perú, y quedan solo mil dieciséis kilómetros cuadrados.'),
 ('r2', ('r', 2), 'Ronda tres: Norteamérica, Centroamérica y el Caribe.'),
 ('c2_0', ('c', 2, 0), 'México, el gigante del norte... no cabe. Perú entra en México una vez y media.'),
 ('c2_1', ('c', 2, 1), 'Guatemala, entra.'),
 ('c2_2', ('c', 2, 2), 'Honduras,'),
 ('c2_3', ('c', 2, 3), 'Nicaragua,'),
 ('c2_4', ('c', 2, 4), 'Costa Rica,'),
 ('c2_5', ('c', 2, 5), 'Panamá, con canal y todo,'),
 ('c2_6', ('c', 2, 6), 'El Salvador,'),
 ('c2_7', ('c', 2, 7), 'y Belice: toda Centroamérica junta... y solo llega al cuarenta por ciento.'),
 ('c2_8', ('c', 2, 8), 'Ahora el Caribe: Cuba,'),
 ('c2_9', ('c', 2, 9), 'República Dominicana,'),
 ('c2_10', ('c', 2, 10), 'Haití,'),
 ('c2_11', ('c', 2, 11), 'y Jamaica.'),
 ('s2', ('s', 2), 'Once países, toda Centroamérica y medio Caribe... y Perú, solo al cincuenta y seis por ciento. ¡Todavía sobra casi la mitad!'),
 ('cta', 'cta', '¿Te está gustando? Cada vídeo nos lleva muchísimo trabajo. Si te gusta, suscríbete: es gratis y nos ayuda un montón.'),
 ('r3', ('r', 3), 'Ronda cuatro: Asia.'),
 ('c3_0', ('c', 3, 0), 'China... ni lo intentes. Perú cabe dentro de China siete veces y media.'),
 ('c3_1', ('c', 3, 1), 'Japón, en cambio, entra: veintinueve por ciento.'),
 ('c3_2', ('c', 3, 2), 'Corea del Sur, también.'),
 ('c3_3', ('c', 3, 3), 'Filipinas, siete mil islas: sesenta y uno por ciento.'),
 ('c3_4', ('c', 3, 4), 'Tailandia... ¡no cabe por seis mil kilómetros cuadrados!'),
 ('c3_5', ('c', 3, 5), 'Pero Malasia sí: ochenta y seis.'),
 ('c3_6', ('c', 3, 6), 'Nepal, con el Everest incluido: noventa y ocho por ciento.'),
 ('c3_7', ('c', 3, 7), 'Taiwán, ya no.'),
 ('c3_8', ('c', 3, 8), 'Israel, sí.'),
 ('c3_9', ('c', 3, 9), 'Catar, el del Mundial... no cabe.'),
 ('c3_10', ('c', 3, 10), 'Brunéi, entra,'),
 ('c3_11', ('c', 3, 11), 'Singapur, una ciudad entera,'),
 ('c3_12', ('c', 3, 12), 'y Maldivas tapa el último hueco: quedan solo trescientos veinte kilómetros cuadrados.'),
 ('r4', ('r', 4), 'Ronda cinco: África.'),
 ('c4_0', ('c', 4, 0), 'Egipto, con pirámides y todo... ¡entra! Setenta y ocho por ciento.'),
 ('c4_1', ('c', 4, 1), 'Marruecos, ya no.'),
 ('c4_2', ('c', 4, 2), 'Nigeria, el país más poblado de África, tampoco.'),
 ('c4_3', ('c', 4, 3), 'Túnez, sí: noventa y uno por ciento.'),
 ('c4_4', ('c', 4, 4), 'Y Malaui, por los pelos: ¡noventa y nueve coma nueve!'),
 ('c4_5', ('c', 4, 5), 'Gambia, no.'),
 ('c4_6', ('c', 4, 6), 'Cabo Verde, tampoco.'),
 ('c4_7', ('c', 4, 7), 'Santo Tomé y Príncipe, sí,'),
 ('c4_8', ('c', 4, 8), 'y Seychelles: quedan doscientos cincuenta y un kilómetros cuadrados.'),
 ('r5', ('r', 5), 'Ronda seis: islas del mundo.'),
 ('c5_0', ('c', 5, 0), 'Indonesia, diecisiete mil islas... no cabe.'),
 ('c5_1', ('c', 5, 1), 'Madagascar, en cambio, sí: casi la mitad de Perú.'),
 ('c5_2', ('c', 5, 2), 'Nueva Zelanda, entra.'),
 ('c5_3', ('c', 5, 3), 'Islandia, hielo y volcanes,'),
 ('c5_4', ('c', 5, 4), 'Irlanda,'),
 ('c5_5', ('c', 5, 5), 'Sri Lanka,'),
 ('c5_6', ('c', 5, 6), 'y Taiwán: ochenta y ocho por ciento.'),
 ('c5_7', ('c', 5, 7), 'Papúa Nueva Guinea, no cabe.'),
 ('c5_8', ('c', 5, 8), 'Cuba, sí: noventa y siete.'),
 ('c5_9', ('c', 5, 9), 'Bahamas,'),
 ('c5_10', ('c', 5, 10), 'Jamaica,'),
 ('c5_11', ('c', 5, 11), '¿Fiyi? ¡No cabe por cuatrocientos kilómetros cuadrados!'),
 ('c5_12', ('c', 5, 12), 'Chipre, sí,'),
 ('c5_13', ('c', 5, 13), 'y Trinidad y Tobago cierra la ronda: noventa y nueve coma siete por ciento.'),
 ('r7x', ('r', 6), 'Ronda siete: los que hablan español.'),
 ('c7x_0', ('c', 6, 0), 'Argentina, el gigante del sur: Perú cabe dentro más de dos veces. No cabe.'),
 ('c7x_1', ('c', 6, 1), '¿Colombia? ¡Entra entera! Ochenta y nueve por ciento.'),
 ('c7x_2', ('c', 6, 2), 'Venezuela, ya no.'),
 ('c7x_3', ('c', 6, 3), 'Ecuador, que antes entraba, ahora no.'),
 ('c7x_4', ('c', 6, 4), 'Uruguay, tampoco.'),
 ('c7x_5', ('c', 6, 5), 'Panamá, sí: noventa y cuatro por ciento.'),
 ('c7x_6', ('c', 6, 6), 'Costa Rica, también: ¡noventa y ocho!'),
 ('c7x_7', ('c', 6, 7), 'República Dominicana, no.'),
 ('c7x_8', ('c', 6, 8), 'Y El Salvador... ¡no cabe por mil doscientos kilómetros cuadrados!'),
 ('s7x', ('s', 6), 'Tres países que hablan español, y quedan casi veinte mil kilómetros cuadrados.'),
 ('r6', ('r', 7), 'Ronda final: del más pequeño al más grande. ¿Hasta dónde llegamos?'),
 ('c6_0', ('c', 7, 0), 'Empezamos con el Vaticano, Mónaco, Nauru y Tuvalu: cuatro países, y no se ve ni un hexágono.'),
 ('c6_8', ('c', 7, 8), 'Maldivas y Malta, dos puntitos en el mar.'),
 ('c6_12', ('c', 7, 12), 'El Caribe en miniatura: Barbados, Antigua y Barbuda...'),
 ('c6_19', ('c', 7, 19), 'Singapur: una ciudad entera en menos de un hexágono.'),
 ('c6_25', ('c', 7, 25), 'Veinticinco países... y Perú, al uno por ciento.'),
 ('c6_31', ('c', 7, 31), 'Brunéi, Palestina, Chipre...'),
 ('c6_36', ('c', 7, 36), 'Jamaica, Gambia, Catar...'),
 ('c6_41', ('c', 7, 41), 'Cuarenta y dos países, y solo un once por ciento. Y tú, ¿cuántos dijiste?'),
 ('c6_45', ('c', 7, 45), 'Fiyi, Eslovenia, El Salvador...'),
 ('c6_49', ('c', 7, 49), 'Belice, Yibuti, Macedonia del Norte...'),
 ('c6_52', ('c', 7, 52), 'Ruanda, Haití, Burundi... un tercio de Perú.'),
 ('c6_57', ('c', 7, 57), 'Islas Salomón, Armenia, Lesoto...'),
 ('c6_61', ('c', 7, 61), 'Con Moldavia, llegamos a la mitad.'),
 ('c6_63', ('c', 7, 63), 'Taiwán, Bután, Suiza, Países Bajos...'),
 ('c6_67', ('c', 7, 67), 'Dinamarca, Estonia... Perú empieza a sudar.'),
 ('c6_71', ('c', 7, 71), 'Costa Rica: ochenta y tres por ciento.'),
 ('c6_73', ('c', 7, 73), 'Croacia, noventa y dos...'),
 ('c6_74', ('c', 7, 74), 'Togo... ¡noventa y seis! Quedan cuarenta y nueve mil kilómetros cuadrados.'),
 ('c6_75', ('c', 7, 75), 'Último intento: Letonia... ¡no cabe! Por menos de dieciséis mil.'),
 ('f1', ('f', 1), 'La respuesta: setenta y cinco países caben dentro de Perú.'),
 ('f2', ('f', 2), 'Europa, la que más, con veintidós. Luego América, África, Asia y Oceanía.'),
 ('f3', ('f', 3), '¿Y cuántas veces cabe en tu país? Ecuador entra en Perú cuatro veces y media. España, dos veces y media. Chile, casi dos. Costa Rica, ¡veinticinco veces! Y al revés: Perú cabe una vez y media en México... y más de seis veces y media en Brasil.'),
 ('f4', ('f', 4), '¿Qué país rellenamos ahora? Coméntalo.'),
]
# cameos con voz propia: (id, ancla, texto en pantalla, texto tts, voz, quien habla)
ARV = ('D09EpJbk4um1HKSpeTSc', None)
PEV = ('I9uZPOVoQkQEhHPStmJz', 'SHARED')   # Jair Solano, voz peruana popular de la libreria
K = [
 ('k_pe1', ('c', 0, 1), '¡Asu mare, esto aprieta!', '¡Asu mare, esto aprieta!', PEV, 'host', 'es'),
 ('k_bra', ('c', 0, 4), 'Desculpa, amigo... sou grande demais!', 'Desculpa, amigo... sou grande demais!', LUIZ, 'BRA', 'pt'),
 ('k_esp', ('c', 1, 0), '¡Anda, cuánto sitio!', '¡Anda, cuánto sitio!', JOHNNY, 'ESP', 'es'),
 ('k_gbr', ('c', 1, 3), 'Sorry... ¿puedo pasar?', 'Sorry... ¿puedo pasar?', LORD, 'GBR', 'es'),
 ('k_mex', ('c', 2, 0), '¡Órale, qué chiquito, compadre!', '¡Órale, qué chiquito, compadre!', MEXV, 'MEX', 'es'),
 ('k_pe2', ('c', 3, 0), '¿Siete veces y media? ¡Asu!', '¿Siete veces y media? ¡Asu!', PEV, 'host', 'es'),
 ('k_pe3', ('c', 3, 12), '¡Causa, ya no entra ni un alfiler!', '¡Causa, ya no entra ni un alfiler!', PEV, 'host', 'es'),
 ('k_arg', ('c', 6, 0), '¡Che! ¿Y yo dónde me meto?', '¡Che! ¿Y yo dónde me meto?', ARV, 'ARG', 'es'),
 ('k_pe4', ('c', 7, 74), '¡Oe, ya no hay espacio!', '¡Oe, ya no hay espacio!', PEV, 'host', 'es'),
]
lines = {}
for i, a, txt in N: lines[i] = {'id': i, 'anchor': a, 'text': txt, 'who': 'narr'}
for i, a, show, tts, v, who, lang in K: lines[i] = {'id': i, 'anchor': a, 'text': show, 'tts': tts, 'who': who, 'lang': lang, 'voice': v[0]}
json.dump({'lines': lines, 'order': [x[0] for x in N] + [x[0] for x in K]}, open(P + 'data/script.json', 'w'), ensure_ascii=False, indent=1)
# trabajos de voz
job = {'model': 'eleven_v4', 'plain': True, 'lines': []}
for i, a, txt in N:
    for k in range(1):
        job['lines'].append({'id': f'{i}__{k}', 'voice': NARR, 'owner': None, 'name': 'El Faraon', 'text': txt,
                             'stability': 0.5, 'language': 'es', 'strict': False})
for i, a, show, tts, v, who, lang in K:
    for k in range(1):
        job['lines'].append({'id': f'{i}__{k}', 'voice': v[0], 'owner': v[1], 'name': i, 'text': tts,
                             'stability': 0.5, 'language': lang, 'strict': False})
for l in job['lines']:
    if l['owner'] is None: l.pop('owner')
json.dump(job, open('/home/claude/claude-render/geodoc/qt/voices_peru2.json', 'w'), ensure_ascii=False, indent=0)
print(len(job['lines']), 'tomas,', sum(len(l['text']) for l in job['lines']), 'caracteres')
