# Las golosinas más famosas de cada país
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
      items=it([("M&M's", 'mms', -112, 40), ('Jolly Rancher', 'jollyrancher', -98, 37), ('Twizzlers', 'twizzlers', -84, 39)])),
 dict(iso='MEX', name='México', say='México tiene', col=(215, 190, 35), bbox=(-117.5, -86.5, 14.3, 32.8), iw=16,
      items=it([('De la Rosa', 'delarosa', -104, 26), ('Vero', 'vero', -98.5, 19.8)])),
 dict(iso='COL', name='Colombia', say='Colombia tiene', col=(240, 200, 40), bbox=(-79, -66.8, -4.2, 12.5), iw=10,
      items=it([('Colombina', 'colombina', -74, 4.5)])),
 dict(iso='ARG', name='Argentina', say='Argentina tiene', col=(110, 180, 235), bbox=(-73.6, -53.6, -55, -21.8), iw=18,
      items=it([('Arcor', 'arcor', -65, -34)])),
 dict(iso='ESP', name='España', say='España tiene', col=(235, 120, 40), bbox=(-9.6, 3.6, 35.8, 44), iw=8.5,
      items=it([('Chupa Chups', 'chupachups', -4.0, 41.3), ('Fini', 'fini', -1.5, 38.2)])),
 dict(iso='FRA', name='Francia', say='Francia tiene', col=(40, 120, 230), bbox=(-5.2, 8.3, 42.3, 51.1), iw=9,
      items=it([('Carambar', 'carambar', 2.5, 47.0)])),
 dict(iso='GBR', name='Reino Unido', say='Reino Unido tiene', col=(205, 40, 38), bbox=(-9, 2.5, 49.8, 59), iw=7.5,
      items=it([('Skittles', 'skittles', -1.8, 53.5)])),
 dict(iso='NLD', name='Países Bajos', say='Países Bajos tiene', col=(240, 140, 30), bbox=(3.2, 7.4, 50.6, 53.7), iw=5.5,
      items=it([('Mentos', 'mentos', 5.6, 52.6)])),
 dict(iso='DEU', name='Alemania', say='Alemania tiene', col=(95, 60, 210), bbox=(5.8, 15.1, 47.2, 55.1), iw=8.5,
      items=it([('Haribo', 'haribo', 10.2, 51.0)])),
 dict(iso='CHE', name='Suiza', say='Suiza tiene', col=(220, 50, 60), bbox=(5.9, 10.5, 45.8, 47.8), iw=6,
      items=it([('Ricola', 'ricola', 8.2, 46.8)])),
 dict(iso='ITA', name='Italia', say='Italia tiene', col=(60, 195, 90), bbox=(6.5, 18.6, 36.6, 47.1), iw=9,
      items=it([('Tic Tac', 'tictac', 12.5, 42.8)])),
 dict(iso='KOR', name='Corea del Sur', say='Corea del Sur tiene', col=(0, 170, 200), bbox=(125.8, 129.7, 33.9, 38.7), iw=4.6,
      items=it([('Lotte', 'lotte', 127.8, 36.5)])),
 dict(iso='JPN', name='Japón', say='Y Japón tiene', col=(214, 40, 160), bbox=(128, 146, 30.5, 45.6), iw=9,
      items=it([('Hi-Chew', 'hichew', 138.5, 36.5)])),
]
