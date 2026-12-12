# Las marcas de juguetes más famosas de cada país
LANG = 'es'
def it(items):
    n = len(items); out = []
    for i, (txt, key, lo, la) in enumerate(items):
        sv = txt + ('.' if i == n - 1 else ',' if i < n - 2 else '')
        if i == n - 1 and n > 1: sv = 'y ' + sv
        out.append((txt, sv, key, lo, la))
    return out
COUNTRIES = [
 dict(iso='USA', name='Estados Unidos', say='Estados Unidos tiene', col=(232, 150, 110), bbox=(-125, -67, 25, 49), iw=24,
      items=it([('Mattel', 'mattel', -112, 40), ('Hasbro', 'hasbro', -98, 37), ('Fisher-Price', 'fisherprice', -84, 39)])),
 dict(iso='CAN', name='Canadá', say='Canadá tiene', col=(150, 210, 40), bbox=(-140, -52, 41.5, 70), iw=40,
      items=it([('Spin Master', 'spinmaster', -100, 55)])),
 dict(iso='MEX', name='México', say='México tiene', col=(215, 190, 35), bbox=(-117.5, -86.5, 14.3, 32.8), iw=16,
      items=it([('Mi Alegría', 'mialegria', -102, 23.5)])),
 dict(iso='BRA', name='Brasil', say='Brasil tiene', col=(60, 170, 70), bbox=(-74, -34.8, -33.8, 5.3), iw=30,
      items=it([('Estrela', 'estrela', -50, -10)])),
 dict(iso='ESP', name='España', say='España tiene', col=(235, 120, 40), bbox=(-9.6, 3.6, 35.8, 44), iw=8.5,
      items=it([('Famosa', 'famosa', -3.7, 40.2)])),
 dict(iso='FRA', name='Francia', say='Francia tiene', col=(40, 120, 230), bbox=(-5.2, 8.3, 42.3, 51.1), iw=9,
      items=it([('Smoby', 'smoby', 2.5, 46.8)])),
 dict(iso='GBR', name='Reino Unido', say='Reino Unido tiene', col=(205, 40, 38), bbox=(-9, 2.5, 49.8, 59), iw=7.5,
      items=it([('Meccano', 'meccano', -1.8, 53.5)])),
 dict(iso='ITA', name='Italia', say='Italia tiene', col=(60, 195, 90), bbox=(6.5, 18.6, 36.6, 47.1), iw=9,
      items=it([('Clementoni', 'clementoni', 12.5, 42.8)])),
 dict(iso='DEU', name='Alemania', say='Alemania tiene', col=(95, 60, 210), bbox=(5.8, 15.1, 47.2, 55.1), iw=8.5,
      items=it([('Playmobil', 'playmobil', 10.0, 52.3), ('Ravensburger', 'ravensburger', 10.6, 48.9)])),
 dict(iso='DNK', name='Dinamarca', say='Dinamarca tiene', col=(220, 60, 60), bbox=(8, 15.2, 54.5, 57.8), iw=5.5,
      items=it([('LEGO', 'lego', 9.3, 56.0)])),
 dict(iso='SWE', name='Suecia', say='Suecia tiene', col=(230, 200, 40), bbox=(10.8, 24.3, 55.2, 69.2), iw=9,
      items=it([('Brio', 'brio', 15, 60.5)])),
 dict(iso='HUN', name='Hungría', say='Hungría tiene', col=(80, 160, 80), bbox=(16, 22.9, 45.7, 48.6), iw=6,
      items=it([('Cubo de Rubik', 'rubik', 19.4, 47.1)])),
 dict(iso='CHN', name='China', say='China tiene', col=(220, 60, 50), bbox=(73, 135, 18, 53.5), iw=24,
      items=it([('Pop Mart', 'popmart', 104, 34)])),
 dict(iso='JPN', name='Japón', say='Japón tiene', col=(214, 40, 160), bbox=(128, 146, 30.5, 45.6), iw=9,
      items=it([('Bandai', 'bandai', 135.8, 35.0), ('Takara Tomy', 'takaratomy', 140.0, 38.5)])),
 dict(iso='AUS', name='Australia', say='Y Australia tiene', col=(160, 200, 80), bbox=(112.5, 154, -39.5, -10.5), iw=26,
      items=it([('Moose Toys', 'moosetoys', 134, -25)])),
]
