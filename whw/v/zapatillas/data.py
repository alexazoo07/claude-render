# Las marcas de zapatillas más famosas de cada país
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
      items=it([('Nike', 'nike', -113, 41.5), ('Converse', 'converse', -99, 36.5), ('Vans', 'vans', -87, 42), ('New Balance', 'newbalance', -81.5, 34)])),
 dict(iso='MEX', name='México', say='México tiene', col=(215, 190, 35), bbox=(-117.5, -86.5, 14.3, 32.8), iw=16,
      items=it([('Panam', 'panam', -102, 23.5)])),
 dict(iso='BRA', name='Brasil', say='Brasil tiene', col=(60, 190, 90), bbox=(-74, -34.5, -34, 5.5), iw=24,
      items=it([('Olympikus', 'olympikus', -51, -10)])),
 dict(iso='ARG', name='Argentina', say='Argentina tiene', col=(110, 180, 235), bbox=(-73.6, -53.6, -55, -21.8), iw=18,
      items=it([('Topper', 'topper', -65, -34)])),
 dict(iso='GBR', name='Reino Unido', say='Reino Unido tiene', col=(205, 40, 38), bbox=(-9, 2.5, 49.8, 59), iw=7.5,
      items=it([('Reebok', 'reebok', -2.6, 55.6), ('Gola', 'gola', -1.4, 52.4)])),
 dict(iso='FRA', name='Francia', say='Francia tiene', col=(40, 120, 230), bbox=(-5.2, 8.3, 42.3, 51.1), iw=9,
      items=it([('Le Coq Sportif', 'lecoq', 2.0, 48.8), ('Veja', 'veja', 1.2, 45.0)])),
 dict(iso='ESP', name='España', say='España tiene', col=(235, 120, 40), bbox=(-9.6, 3.6, 35.8, 44), iw=8.5,
      items=it([('Joma', 'joma', -6.6, 42.8), ('Munich', 'munich', 1.4, 41.8), ('Victoria', 'victoria', -4.0, 38.5)])),
 dict(iso='ITA', name='Italia', say='Italia tiene', col=(60, 195, 90), bbox=(6.5, 18.6, 36.6, 47.1), iw=9,
      items=it([('Fila', 'fila', 8.0, 45.3), ('Kappa', 'kappa', 12.4, 45.6), ('Diadora', 'diadora', 13.4, 42.0), ('Lotto', 'lotto', 16.2, 40.3)])),
 dict(iso='DEU', name='Alemania', say='Alemania tiene', col=(95, 60, 210), bbox=(5.8, 15.1, 47.2, 55.1), iw=8.5,
      items=it([('Adidas', 'adidas', 9.5, 52.2), ('Puma', 'puma', 11.6, 48.9)])),
 dict(iso='CHE', name='Suiza', say='Suiza tiene', col=(220, 50, 60), bbox=(5.9, 10.5, 45.8, 47.8), iw=6,
      items=it([('On', 'on', 8.2, 46.8)])),
 dict(iso='DNK', name='Dinamarca', say='Dinamarca tiene', col=(200, 70, 150), bbox=(8, 12.8, 54.5, 57.8), iw=5,
      items=it([('Hummel', 'hummel', 9.4, 56.1)])),
 dict(iso='CHN', name='China', say='China tiene', col=(225, 60, 70), bbox=(73.5, 134.8, 18, 53.6), iw=26,
      items=it([('Li-Ning', 'lining', 116.5, 35.5), ('Anta', 'anta', 112, 26.0)])),
 dict(iso='JPN', name='Japón', say='Japón tiene', col=(214, 40, 160), bbox=(128, 146, 30.5, 45.6), iw=9,
      items=it([('Asics', 'asics', 135.4, 34.9), ('Mizuno', 'mizuno', 139.9, 36.6), ('Onitsuka Tiger', 'onitsuka', 141.0, 40.2)])),
 dict(iso='AUS', name='Australia', say='Australia tiene', col=(160, 200, 80), bbox=(112.5, 154, -39.5, -10.5), iw=26,
      items=it([('Volley', 'volley', 134, -25.5)])),
]
