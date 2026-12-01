# ES channel ¿Qué Tiene? — Las caricaturas más famosas de cada país
LANG = 'es'
def it(items):
    n = len(items); out = []
    for i, (txt, key, lo, la) in enumerate(items):
        sv = txt + ('.' if i == n - 1 else ',' if i < n - 2 else '')
        if i == n - 1 and n > 1: sv = 'y ' + sv
        out.append((txt, sv, key, lo, la))
    return out
COUNTRIES = [
 dict(iso='USA', name='Estados Unidos', say='Estados Unidos tiene', col=(232,150,110), bbox=(-125,-67,25,49), iw=24,
      items=it([('Los Simpson','simpsons',-112,41),('Bob Esponja','bobesponja',-96,35.5),('Tom y Jerry','tomjerry',-81,39.5)])),
 dict(iso='CAN', name='Canadá', say='Canadá tiene', col=(150,210,40), bbox=(-140,-52,41.5,70), iw=40,
      items=it([('Isla del Drama','totaldrama',-110,57.5),('Caillou','caillou',-83,50.5)])),
 dict(iso='MEX', name='México', say='México tiene', col=(215,190,35), bbox=(-117.5,-86.5,14.3,32.8), iw=16,
      items=it([('El Chavo animado','chavo',-107,28.6),('Villanos','villanos',-101,23.2),('Las Leyendas','leyendas',-94.8,18.0)])),
 dict(iso='COL', name='Colombia', say='Colombia tiene', col=(250,205,40), bbox=(-79.5,-66.8,-4.3,12.5), iw=12,
      items=it([('Guillermina y Candelario','guillermina',-73.6,4.4)])),
 dict(iso='BRA', name='Brasil', say='Brasil tiene', col=(60,190,90), bbox=(-74,-34.5,-34,5.5), iw=24,
      items=it([('Mónica y su pandilla','monica',-53,-5),('El show de Luna','luna',-48,-17)])),
 dict(iso='ARG', name='Argentina', say='Argentina tiene', col=(110,180,235), bbox=(-73.6,-53.6,-55,-21.8), iw=18,
      items=it([('Mafalda','mafalda',-63.5,-27.5),('Hijitus','hijitus',-65.5,-36),('Zamba','zamba',-69,-44.5)])),
 dict(iso='CHL', name='Chile', say='Chile tiene', col=(235,80,80), bbox=(-76,-66,-56,-17.5), iw=12,
      items=it([('Diego y Glot','diegoglot',-70.8,-32)])),
 dict(iso='ESP', name='España', say='España tiene', col=(235,205,40), bbox=(-9.6,3.6,35.8,44), iw=8.5,
      items=it([('Pocoyó','pocoyo',-7.0,42.8),("D'Artacán",'dartacan',1.6,41.7),('La vuelta al mundo de Willy Fog','willyfog',-3.8,38.8)])),
 dict(iso='FRA', name='Francia', say='Francia tiene', col=(40,120,230), bbox=(-5.2,8.3,42.3,51.1), iw=9,
      items=it([('Miraculous','miraculous',1.8,48.9),('Oggy y las cucarachas','oggy',-0.3,45.2),('Totally Spies','totallyspies',4.7,45.0)])),
 dict(iso='GBR', name='Reino Unido', say='Reino Unido tiene', col=(205,40,38), bbox=(-9,2.5,49.8,59), iw=7.5,
      items=it([('Peppa Pig','peppa',-3.9,56.7),('Gumball','gumball',-1.8,54.2),('Thomas y sus amigos','thomas',-1.2,51.9)])),
 dict(iso='BEL', name='Bélgica', say='Bélgica tiene', col=(200,150,110), bbox=(2.5,6.45,49.45,51.55), iw=5,
      items=it([('Los Pitufos','pitufos',3.8,51.0),('Tintín','tintin',5.2,50.1)])),
 dict(iso='ITA', name='Italia', say='Italia tiene', col=(60,195,150), bbox=(6.5,18.6,36.6,47.1), iw=9,
      items=it([('Winx Club','winx',11.3,44.6),('Calimero','calimero',13.6,41.9)])),
 dict(iso='DEU', name='Alemania', say='Alemania tiene', col=(95,60,210), bbox=(5.8,15.1,47.2,55.1), iw=8.5,
      items=it([('La abeja Maya','maya',10.3,51.2)])),
 dict(iso='RUS', name='Rusia', say='Rusia tiene', col=(225,110,60), bbox=(28,110,44,72), iw=38,
      items=it([('Masha y el Oso','masha',45,57),('Los Fixis','fixis',78,62)])),
 dict(iso='KOR', name='Corea del Sur', say='Corea del Sur tiene', col=(60,40,210), bbox=(125.8,129.7,33.9,38.7), iw=4.6,
      items=it([('Larva','larva',127.5,37.3),('Pororo','pororo',128.3,35.7)])),
 dict(iso='JPN', name='Japón', say='Japón tiene', col=(214,40,160), bbox=(128,146,30.5,45.6), iw=9,
      items=it([('Doraemon','doraemon',140.6,38.6),('Dragon Ball','dragonball',136.6,35.3),('Pokémon','pokemon',142.8,43.3)])),
 dict(iso='AUS', name='Australia', say='Australia tiene', col=(80,205,195), bbox=(112.5,154,-39.5,-10.5), iw=26,
      items=it([('Bluey','bluey',134,-25.5)])),
]
