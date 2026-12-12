# Most famous chocolate brands from each country
LANG = 'en'
def it(items):
    n = len(items); out = []
    for i, (txt, key, lo, la) in enumerate(items):
        sv = txt + ('.' if i == n - 1 else ',' if i < n - 2 else '')
        if i == n - 1 and n > 1: sv = 'and ' + sv
        out.append((txt, sv, key, lo, la))
    return out
COUNTRIES = [
 dict(iso='USA', name='The United States', say='The United States has', col=(232, 150, 110), bbox=(-125, -67, 25, 49), iw=24,
      items=it([("Hershey's", 'hersheys', -112, 40), ("M&M's", 'mms', -98, 37), ("Reese's", 'reeses', -84, 39)])),
 dict(iso='GBR', name='The United Kingdom', say='The United Kingdom has', col=(205, 40, 38), bbox=(-9, 2.5, 49.8, 59), iw=7.5,
      items=it([('Cadbury', 'cadbury', -3.6, 56.4), ('Galaxy', 'galaxy', -1.5, 52.6)])),
 dict(iso='BEL', name='Belgium', say='Belgium has', col=(200, 150, 110), bbox=(2.5, 6.45, 49.45, 51.55), iw=5,
      items=it([("Côte d'Or", 'cotedor', 5.0, 50.15)])),
 dict(iso='CHE', name='Switzerland', say='Switzerland has', col=(220, 50, 60), bbox=(5.9, 10.5, 45.8, 47.8), iw=6,
      items=it([('Lindt', 'lindt', 7.6, 47.2), ('Toblerone', 'toblerone', 8.9, 46.05)])),
 dict(iso='DEU', name='Germany', say='Germany has', col=(95, 60, 210), bbox=(5.8, 15.1, 47.2, 55.1), iw=8.5,
      items=it([('Ritter Sport', 'rittersport', 10.2, 51.5)])),
 dict(iso='ITA', name='Italy', say='Italy has', col=(60, 195, 90), bbox=(6.5, 18.6, 36.6, 47.1), iw=9,
      items=it([('Kinder', 'kinder', 11.0, 44.6), ('Ferrero Rocher', 'ferrerorocher', 14.5, 41.0)])),
 dict(iso='NLD', name='The Netherlands', say='The Netherlands has', col=(240, 140, 30), bbox=(3.2, 7.4, 50.6, 53.7), iw=5.5,
      items=it([("Tony's Chocolonely", 'tonys', 5.6, 52.6)])),
 dict(iso='NOR', name='Norway', say='Norway has', col=(200, 60, 70), bbox=(4.5, 31, 57.9, 71.2), iw=10,
      items=it([('Freia', 'freia', 9.5, 61.0)])),
 dict(iso='FIN', name='Finland', say='Finland has', col=(60, 110, 220), bbox=(20, 31.6, 59.7, 70.1), iw=9,
      items=it([('Fazer', 'fazer', 26, 63)])),
 dict(iso='POL', name='Poland', say='Poland has', col=(180, 140, 100), bbox=(14, 24.2, 49, 55), iw=7,
      items=it([('Wedel', 'wedel', 19.2, 52.0)])),
 dict(iso='JPN', name='Japan', say='Japan has', col=(214, 40, 160), bbox=(128, 146, 30.5, 45.6), iw=9,
      items=it([('Meiji', 'meiji', 138.5, 36.5)])),
 dict(iso='AUS', name='Australia', say='And Australia has', col=(160, 200, 80), bbox=(112.5, 154, -39.5, -10.5), iw=26,
      items=it([('Tim Tam', 'timtam', 134, -25)])),
]
