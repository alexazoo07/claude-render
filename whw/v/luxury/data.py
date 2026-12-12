# Most famous luxury brands from each country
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
      items=it([('Ralph Lauren', 'ralphlauren', -112, 40), ('Tiffany', 'tiffany', -98, 37), ('Coach', 'coach', -84, 39)])),
 dict(iso='GBR', name='The United Kingdom', say='The United Kingdom has', col=(205, 40, 38), bbox=(-9, 2.5, 49.8, 59), iw=7.5,
      items=it([('Burberry', 'burberry', -3.6, 56.4), ('Alexander McQueen', 'mcqueen', -1.5, 52.6)])),
 dict(iso='FRA', name='France', say='France has', col=(40, 120, 230), bbox=(-5.2, 8.3, 42.3, 51.1), iw=9,
      items=it([('Louis Vuitton', 'louisvuitton', 2.3, 48.0), ('Hermès', 'hermes', 2.5, 44.5)])),
 dict(iso='ITA', name='Italy', say='Italy has', col=(60, 195, 90), bbox=(6.5, 18.6, 36.6, 47.1), iw=9,
      items=it([('Gucci', 'gucci', 10.0, 45.2), ('Prada', 'prada', 14.5, 41.0)])),
 dict(iso='ESP', name='Spain', say='Spain has', col=(235, 120, 40), bbox=(-9.6, 3.6, 35.8, 44), iw=8.5,
      items=it([('Loewe', 'loewe', -3.7, 40.2)])),
 dict(iso='CHE', name='Switzerland', say='Switzerland has', col=(220, 50, 60), bbox=(5.9, 10.5, 45.8, 47.8), iw=6,
      items=it([('Rolex', 'rolex', 8.2, 46.8)])),
 dict(iso='DEU', name='Germany', say='Germany has', col=(95, 60, 210), bbox=(5.8, 15.1, 47.2, 55.1), iw=8.5,
      items=it([('Montblanc', 'montblanc', 10.2, 51.2)])),
 dict(iso='BEL', name='Belgium', say='Belgium has', col=(200, 150, 110), bbox=(2.5, 6.45, 49.45, 51.55), iw=5,
      items=it([('Delvaux', 'delvaux', 4.6, 50.6)])),
 dict(iso='DNK', name='Denmark', say='Denmark has', col=(220, 60, 60), bbox=(8, 15.2, 54.5, 57.8), iw=5.5,
      items=it([('Pandora', 'pandora', 9.3, 56.0)])),
 dict(iso='JPN', name='Japan', say='Japan has', col=(214, 40, 160), bbox=(128, 146, 30.5, 45.6), iw=9,
      items=it([('Comme des Garçons', 'commedesgarcons', 138.5, 36.5)])),
 dict(iso='KOR', name='South Korea', say='South Korea has', col=(0, 170, 200), bbox=(125.8, 129.7, 33.9, 38.7), iw=4.6,
      items=it([('Gentle Monster', 'gentlemonster', 127.8, 36.5)])),
 dict(iso='AUS', name='Australia', say='And Australia has', col=(160, 200, 80), bbox=(112.5, 154, -39.5, -10.5), iw=26,
      items=it([('Zimmermann', 'zimmermann', 134, -25)])),
]
