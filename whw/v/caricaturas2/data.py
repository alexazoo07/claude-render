# ES ¿Qué Tiene? — Las caricaturas más famosas de cada país (formato del vídeo de ropa)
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
      items=it([('Los Simpson','simpsons',-113,41.5),('Tom y Jerry','tomjerry',-99,36.5),('Hora de Aventura','horadeaventura',-87,42),('Bob Esponja','bobesponja',-81.5,34)])),
 dict(iso='CAN', name='Canadá', say='Canadá tiene', col=(150,210,40), bbox=(-140,-52,41.5,70), iw=40,
      items=it([('Isla del Drama','totaldrama',-110,57.5),('Caillou','caillou',-83,50.5)])),
 dict(iso='BRA', name='Brasil', say='Brasil tiene', col=(200,140,30), bbox=(-74,-34.5,-34,5.5), iw=24,
      items=it([('Mónica y su pandilla','monica',-51,-10)])),
 dict(iso='ESP', name='España', say='España tiene', col=(235,205,40), bbox=(-9.6,3.6,35.8,44), iw=8.5,
      items=it([('Pocoyó','pocoyo',-6.6,42.8),("D'Artacán",'dartacan',1.4,41.8),('Willy Fog','willyfog',-4.4,39.8),('Las tres mellizas','tresmellizas',-2.6,37.5)])),
 dict(iso='FRA', name='Francia', say='Francia tiene', col=(130,60,200), bbox=(-5.2,8.3,42.3,51.1), iw=9,
      items=it([('Miraculous','miraculous',1.8,48.9),('Oggy','oggy',-0.3,45.2),('Totally Spies','totallyspies',4.7,45.0)])),
 dict(iso='ITA', name='Italia', say='Italia tiene', col=(60,170,80), bbox=(6.5,18.6,36.6,47.1), iw=9,
      items=it([('Winx Club','winx',9.8,45.4),('Geronimo Stilton','geronimo',12.8,42.7),('Calimero','calimero',16.0,40.6)])),
 dict(iso='GBR', name='Reino Unido', say='Reino Unido tiene', col=(205,40,38), bbox=(-9,2.5,49.8,59), iw=7.5,
      items=it([('Peppa Pig','peppa',-2.6,55.6),('Gumball','gumball',-1.4,52.4)])),
 dict(iso='IRL', name='Irlanda', say='Irlanda tiene', col=(50,150,90), bbox=(-10.7,-5.9,51.3,55.5), iw=5.5,
      items=it([('Puffin Rock','puffin',-8.0,53.3)])),
 dict(iso='NLD', name='Países Bajos', say='Países Bajos tiene', col=(235,130,40), bbox=(3.3,7.3,50.7,53.6), iw=4.5,
      items=it([('Miffy','miffy',5.6,52.2)])),
 dict(iso='DEU', name='Alemania', say='Alemania tiene', col=(95,60,210), bbox=(5.8,15.1,47.2,55.1), iw=8.5,
      items=it([('La abeja Maya','maya',10.3,51.2)])),
 dict(iso='DNK', name='Dinamarca', say='Dinamarca tiene', col=(210,50,80), bbox=(8,12.8,54.5,57.8), iw=5,
      items=it([('Ninjago','ninjago',9.4,56.1)])),
 dict(iso='SWE', name='Suecia', say='Suecia tiene', col=(40,90,200), bbox=(11,24.2,55.2,69.1), iw=10,
      items=it([('Pippi Calzaslargas','pippi',15.5,61.8)])),
 dict(iso='NOR', name='Noruega', say='Noruega tiene', col=(60,170,170), bbox=(4.5,31.2,57.9,71.2), iw=12,
      items=it([('Capitán Diente de Sable','sabeltann',9.6,61.6)])),
 dict(iso='POL', name='Polonia', say='Polonia tiene', col=(180,140,100), bbox=(14,24.2,49,55), iw=7,
      items=it([('Lolek y Bolek','bolek',19.2,52.0)])),
 dict(iso='TUR', name='Turquía', say='Turquía tiene', col=(230,100,40), bbox=(25.6,44.8,35.8,42.1), iw=13,
      items=it([('Rafadan Tayfa','rafadan',31.5,39.3),('Pepee','pepee',39.8,39.0)])),
 dict(iso='CHN', name='China', say='China tiene', col=(220,130,190), bbox=(73.5,135,18,53.6), iw=30,
      items=it([('Pleasant Goat','pleasantgoat',100,36),('Boonie Bears','boonie',113,27.5)])),
 dict(iso='JPN', name='Japón', say='Japón tiene', col=(214,40,160), bbox=(128,146,30.5,45.6), iw=9,
      items=it([('Doraemon','doraemon',140.6,38.6),('Dragon Ball','dragonball',136.6,35.3),('Pokémon','pokemon',142.8,43.3)])),
 dict(iso='AUS', name='Australia', say='Australia tiene', col=(160,200,80), bbox=(112.5,154,-39.5,-10.5), iw=26,
      items=it([('Bluey','bluey',129,-24),('Blinky Bill','blinkybill',143,-29.5)])),
]
