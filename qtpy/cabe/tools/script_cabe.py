"""guion del video (narrador + cameos) -> data/script.json + trabajos de voz pa la nube"""
import json
P = '/home/claude/cabe/'
NARR = 'w495jEjc73YEWOkc3VLu'  # El Faraón (narrador fijo de El Mapa Curioso / Atlas Loco), se acelera x1,18
NARR_CHRIS = 'iP95p4xoKVk53GoZ742B'  # Chris (premade, ingles americano, conversacional) hablando en español; antes David Martin
NARR_OLD = 'Nh2zY9kknu6z4pZy6FhD'; NARR_OWN = 'e9a6840c69b79812b77ea81fa11d55aaf80dcf1938fa0137bf7f514f67f75c99'   # David Martin (castellano, el mas clonado)
JOHNNY = ('d5UAjYhvzEX3wkRfxPTM', None)   # voz ES ya probada en la skill       # voz de la cara de españa
MEXV = ('qKiF0EEU7wtRm1G2mLMh', None)
LUIZ = ('BECjFqjKpX1jVslC0trK', None); MARCEL = ('Pu9MMuPx0BqjFaVxHf8W', None); LORD = ('erjfZbWOeOlXoejyglLN', None)
# (id, ancla, texto).  ancla: 'h'=intro, ('r',ri)=ronda, ('c',ri,j)=pais, ('s',ri)=cierre, 'cta', ('f',k)
N = [
 ('h1', 'h', '¿Cuántos países caben dentro de España?'),
 ('h2', 'h', 'España: quinientos cinco mil novecientos noventa kilómetros cuadrados. La convertimos en hexágonos de quinientos kilómetros cuadrados cada uno... y le salen mil doce.'),
 ('h3', 'h', 'La regla: un país cabe si su superficie entra en el hueco libre. ¿Cuántos crees que caben? Déjalo en los comentarios, que al final lo comprobamos.'),
 ('r0', ('r', 0), 'Ronda uno: los vecinos.'),
 ('c0_0', ('c', 0, 0), 'Portugal, noventa y dos mil kilómetros cuadrados. Entra sin problema.'),
 ('c0_1', ('c', 0, 1), 'Andorra: no llena ni un hexágono.'),
 ('c0_2', ('c', 0, 2), '¿Y Francia? Imposible. No cabe: le sobran ciento treinta y ocho mil kilómetros cuadrados.'),
 ('c0_3', ('c', 0, 3), 'Marruecos, al otro lado del Estrecho... no cabe, ¡por solo treinta y tres mil!'),
 ('s0', ('s', 0), 'Solo dos vecinos, y España apenas al dieciocho por ciento.'),
 ('r1', ('r', 1), 'Ronda dos: Europa.'),
 ('c1_0', ('c', 1, 0), 'Alemania, la gran potencia de Europa... ¡entra! Y ya ocupa el setenta por ciento.'),
 ('c1_1', ('c', 1, 1), 'Países Bajos,'),
 ('c1_2', ('c', 1, 2), 'Bélgica,'),
 ('c1_3', ('c', 1, 3), 'y Suiza, con montañas y relojes incluidos: noventa y tres por ciento.'),
 ('c1_4', ('c', 1, 4), '¿Cabrá el Reino Unido? Ni de broma. Sobran más de doscientos mil.'),
 ('c1_5', ('c', 1, 5), 'Italia, tampoco.'),
 ('c1_6', ('c', 1, 6), 'Pero los mini países sí. Luxemburgo,'),
 ('c1_7', ('c', 1, 7), 'Liechtenstein,'),
 ('c1_8', ('c', 1, 8), 'Mónaco,'),
 ('c1_9', ('c', 1, 9), 'San Marino,'),
 ('c1_10', ('c', 1, 10), 'el Vaticano, que no llega ni a un kilómetro cuadrado,'),
 ('c1_11', ('c', 1, 11), 'y Malta.'),
 ('s1', ('s', 1), 'Diez países europeos dentro de España: noventa y cuatro por ciento lleno.'),
 ('r2', ('r', 2), 'Ronda tres: Latinoamérica.'),
 ('c2_0', ('c', 2, 0), 'México, el gigante... no cabe. España entra casi cuatro veces en México.'),
 ('c2_1', ('c', 2, 1), 'Cuba, la isla más grande del Caribe, entra. Veintidós por ciento.'),
 ('c2_2', ('c', 2, 2), 'Guatemala,'),
 ('c2_3', ('c', 2, 3), 'Honduras,'),
 ('c2_4', ('c', 2, 4), 'y Nicaragua: ya vamos por el noventa y uno por ciento.'),
 ('c2_5', ('c', 2, 5), 'Panamá, con canal y todo... no cabe.'),
 ('c2_6', ('c', 2, 6), 'Pero El Salvador sí,'),
 ('c2_7', ('c', 2, 7), 'y Belice tapa el último hueco. ¡Noventa y nueve coma nueve por ciento! Sobran solo trescientos cuarenta y seis kilómetros cuadrados.'),
 ('cta', 'cta', '¿Te está gustando? Cada vídeo nos lleva muchísimo trabajo. Si te gusta, suscríbete: es gratis y nos ayuda un montón.'),
 ('r3', ('r', 3), 'Ronda cuatro: Asia.'),
 ('c3_0', ('c', 3, 0), 'China... ni lo intentes. España cabe casi diecinueve veces.'),
 ('c3_1', ('c', 3, 1), 'Japón, en cambio, entra. Y él solo ya llena tres cuartas partes.'),
 ('c3_2', ('c', 3, 2), 'Corea del Sur: casi noventa y cinco por ciento.'),
 ('c3_3', ('c', 3, 3), 'Israel: casi noventa y nueve.'),
 ('c3_4', ('c', 3, 4), 'Catar, el del Mundial... no cabe.'),
 ('c3_5', ('c', 3, 5), 'Pero Singapur, una ciudad entera, sí.'),
 ('c3_6', ('c', 3, 6), 'Baréin, también,'),
 ('c3_7', ('c', 3, 7), 'y Maldivas: noventa y nueve coma dos por ciento.'),
 ('r4', ('r', 4), 'Ronda cinco: África.'),
 ('c4_0', ('c', 4, 0), 'Argelia, el país más grande de África: casi cinco Españas. No cabe.'),
 ('c4_1', ('c', 4, 1), 'Túnez, entra.'),
 ('c4_2', ('c', 4, 2), 'Senegal también: setenta y uno por ciento.'),
 ('c4_3', ('c', 4, 3), 'Guinea Ecuatorial, el único país de África donde se habla español.'),
 ('c4_4', ('c', 4, 4), 'Ruanda, también entra,'),
 ('c4_5', ('c', 4, 5), 'Burundi, también,'),
 ('c4_6', ('c', 4, 6), 'Yibuti, también,'),
 ('c4_7', ('c', 4, 7), 'y Lesoto, un país entero rodeado por Sudáfrica. Noventa y ocho por ciento.'),
 ('c4_8', ('c', 4, 8), '¿Gambia? Por solo mil cuatrocientos kilómetros cuadrados... no cabe.'),
 ('c4_9', ('c', 4, 9), 'Cabo Verde, sí.'),
 ('r5', ('r', 5), 'Ronda seis: islas del mundo.'),
 ('c5_0', ('c', 5, 0), 'Nueva Zelanda: más de la mitad de España.'),
 ('c5_1', ('c', 5, 1), 'Islandia, hielo y volcanes, adentro.'),
 ('c5_2', ('c', 5, 2), 'Irlanda: ochenta y siete por ciento.'),
 ('c5_3', ('c', 5, 3), 'Sri Lanka... no cabe, ¡por poco más de tres mil kilómetros cuadrados!'),
 ('c5_4', ('c', 5, 4), 'Taiwán, sí.'),
 ('c5_5', ('c', 5, 5), 'Fiyi, también.'),
 ('c5_6', ('c', 5, 6), 'Jamaica... ¡otra vez por los pelos! No cabe.'),
 ('c5_7', ('c', 5, 7), 'Y Chipre cierra la ronda: ¡noventa y nueve coma nueve siete por ciento! Quedan ciento cincuenta y nueve kilómetros cuadrados.'),
 ('r7x', ('r', 6), 'Ronda siete: los que hablan español.'),
 ('c7x_0', ('c', 6, 0), 'Argentina, el país hispanohablante más grande del mundo: España cabe dentro cinco veces y media. No cabe.'),
 ('c7x_1', ('c', 6, 1), 'Paraguay, en cambio, entra entero. Ochenta por ciento.'),
 ('c7x_2', ('c', 6, 2), '¿Cuba? Esta vez no: le sobran diez mil kilómetros cuadrados.'),
 ('c7x_3', ('c', 6, 3), 'República Dominicana, sí. Noventa por ciento.'),
 ('c7x_4', ('c', 6, 4), 'Costa Rica... ¡no cabe por seiscientos doce kilómetros cuadrados!'),
 ('c7x_5', ('c', 6, 5), 'El Salvador, entra.'),
 ('c7x_6', ('c', 6, 6), 'Y Guinea Ecuatorial tapa el hueco: ¡noventa y nueve coma siete por ciento!'),
 ('s7x', ('s', 6), 'Cuatro países que hablan español, y quedan solo mil cuatrocientos setenta y seis kilómetros cuadrados.'),
 ('r6', ('r', 7), 'Ronda final: del más pequeño al más grande. ¿Hasta dónde llegamos?'),
 ('c6_0', ('c', 7, 0), 'Empezamos con el Vaticano, Mónaco, Nauru y Tuvalu: cuatro países, y no se ve ni un hexágono.'),
 ('c6_8', ('c', 7, 8), 'Maldivas y Malta, dos puntitos en el mar.'),
 ('c6_12', ('c', 7, 12), 'El Caribe en miniatura: Barbados, Antigua y Barbuda...'),
 ('c6_19', ('c', 7, 19), 'Singapur: una ciudad entera en hexágono y medio.'),
 ('c6_26', ('c', 7, 26), 'Veintiséis países... y no llegamos ni al tres por ciento.'),
 ('c6_31', ('c', 7, 31), 'Brunéi, Palestina, Chipre...'),
 ('c6_34', ('c', 7, 34), 'Líbano, Kosovo, Jamaica.'),
 ('c6_38', ('c', 7, 38), 'Catar, que antes no cabía, ahora entra de sobra.'),
 ('c6_41', ('c', 7, 41), 'Cuarenta y dos países, y solo un veintinueve por ciento. Y tú, ¿cuántos dijiste?'),
 ('c6_45', ('c', 7, 45), 'Fiyi, Eslovenia...'),
 ('c6_47', ('c', 7, 47), 'Con El Salvador, pasamos de la mitad.'),
 ('c6_50', ('c', 7, 50), 'Yibuti, Macedonia del Norte...'),
 ('c6_52', ('c', 7, 52), 'Ruanda, el país de las mil colinas: setenta y cuatro por ciento.'),
 ('c6_53', ('c', 7, 53), 'Haití, Burundi... España empieza a sudar.'),
 ('c6_55', ('c', 7, 55), 'Guinea Ecuatorial: noventa por ciento.'),
 ('c6_56', ('c', 7, 56), 'Albania... ¡noventa y seis! Quedan dieciocho mil seiscientos kilómetros cuadrados.'),
 ('c6_57', ('c', 7, 57), 'Último intento: las islas Salomón... ¡no caben! Por poco más de diez mil.'),
 ('f1', ('f', 1), 'La respuesta: cincuenta y siete países caben dentro de España.'),
 ('f2', ('f', 2), 'Europa y América, empatadas con trece. Luego África, Asia y Oceanía.'),
 ('f3', ('f', 3), '¿Y cuántas veces cabe en tu país? Portugal entra en España cinco veces y media. Costa Rica, casi diez. Cuba, más de cuatro y media. Uruguay, casi tres. Y al revés: España cabe casi cuatro veces en México... y cinco veces y media en Argentina.'),
 ('f4', ('f', 4), '¿Qué país rellenamos ahora? Coméntalo.'),
]
# cameos con voz propia: (id, ancla, texto en pantalla, texto tts, voz, quien habla)
ARV = ('D09EpJbk4um1HKSpeTSc', None)
K = [
 ('k_arg', ('c', 6, 0), '¡Che! ¿Y yo dónde me meto?', '¡Che! ¿Y yo dónde me meto?', ARV, 'ARG', 'es'),
 ('k_prt', ('c', 0, 0), '¡Com licença, vizinho!', 'Com licença, vizinho!', LUIZ, 'PRT', 'pt'),
 ('k_fra', ('c', 0, 2), 'Oh là là... pardon!', 'Oh là là... pardon!', MARCEL, 'FRA', 'fr'),
 ('k_es1', ('c', 1, 0), 'Uf... esto aprieta', 'Uf... esto aprieta.', JOHNNY, 'host', 'es'),
 ('k_gbr', ('c', 1, 4), 'Sorry... ¿puedo pasar?', 'Sorry... ¿puedo pasar?', LORD, 'GBR', 'es'),
 ('k_mex', ('c', 2, 0), '¡Órale, qué chiquita!', '¡Órale, qué chiquita!', MEXV, 'MEX', 'es'),
 ('k_es2', ('c', 2, 7), '¡Que no respiro!', '¡Que no respiro!', JOHNNY, 'host', 'es'),
 ('k_es3', ('c', 3, 0), '¿Diecinueve veces? ¿En serio?', '¿Diecinueve veces? ¿En serio?', JOHNNY, 'host', 'es'),
 ('k_es4', ('c', 5, 7), '¡No me cabe ni un alfiler!', '¡No me cabe ni un alfiler!', JOHNNY, 'host', 'es'),
 ('k_es5', ('c', 7, 56), 'Ay, ay, ay...', 'Ay, ay, ay...', JOHNNY, 'host', 'es'),
]
lines = {}
for i, a, txt in N: lines[i] = {'id': i, 'anchor': a, 'text': txt, 'who': 'narr'}
for i, a, show, tts, v, who, lang in K: lines[i] = {'id': i, 'anchor': a, 'text': show, 'tts': tts, 'who': who, 'lang': lang, 'voice': v[0]}
json.dump({'lines': lines, 'order': [x[0] for x in N] + [x[0] for x in K]}, open(P + 'data/script.json', 'w'), ensure_ascii=False, indent=1)
# trabajos de voz
job = {'model': 'eleven_v4', 'plain': True, 'lines': []}
for i, a, txt in N:
    for k in range(2):
        job['lines'].append({'id': f'{i}__{k}', 'voice': NARR, 'owner': None, 'name': 'El Faraon', 'text': txt,
                             'stability': 0.5, 'language': 'es', 'strict': False})
for i, a, show, tts, v, who, lang in K:
    for k in range(2):
        job['lines'].append({'id': f'{i}__{k}', 'voice': v[0], 'owner': v[1] if k == 0 else None, 'name': i, 'text': tts,
                             'stability': 0.5, 'language': lang, 'strict': False})
for l in job['lines']:
    if l['owner'] is None: l.pop('owner')
json.dump(job, open('/home/claude/claude-render/geodoc/qt/voices_cabe5.json', 'w'), ensure_ascii=False, indent=0)
print(len(job['lines']), 'tomas,', sum(len(l['text']) for l in job['lines']), 'caracteres')
