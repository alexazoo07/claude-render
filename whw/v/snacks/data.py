# Most famous snacks from each country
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
      items=it([('Doritos', 'doritos', -113, 41.5), ('Cheetos', 'cheetos', -99, 36.5), ('Pringles', 'pringles', -87, 42), ("Lay's", 'lays', -81.5, 34)])),
 dict(iso='MEX', name='Mexico', say='Mexico has', col=(215, 190, 35), bbox=(-117.5, -86.5, 14.3, 32.8), iw=16,
      items=it([('Takis', 'takis', -106, 27), ('Sabritas', 'sabritas', -99, 20.5)])),
 dict(iso='GBR', name='The United Kingdom', say='The United Kingdom has', col=(205, 40, 38), bbox=(-9, 2.5, 49.8, 59), iw=7.5,
      items=it([('Walkers', 'walkers', -3.6, 56.6), ('Hula Hoops', 'hulahoops', -1.8, 54.0), ('Monster Munch', 'monstermunch', -0.9, 51.9)])),
 dict(iso='IRL', name='Ireland', say='Ireland has', col=(50, 150, 90), bbox=(-10.7, -5.9, 51.3, 55.5), iw=5.5,
      items=it([('Tayto', 'tayto', -8.0, 53.3)])),
 dict(iso='ESP', name='Spain', say='Spain has', col=(235, 120, 40), bbox=(-9.6, 3.6, 35.8, 44), iw=8.5,
      items=it([('Risi', 'risi', -3.7, 40.0)])),
 dict(iso='ITA', name='Italy', say='Italy has', col=(60, 195, 90), bbox=(6.5, 18.6, 36.6, 47.1), iw=9,
      items=it([('San Carlo', 'sancarlo', 11.5, 44.0)])),
 dict(iso='BEL', name='Belgium', say='Belgium has', col=(200, 150, 110), bbox=(2.5, 6.45, 49.45, 51.55), iw=5,
      items=it([('Croky', 'croky', 4.5, 50.6)])),
 dict(iso='DEU', name='Germany', say='Germany has', col=(95, 60, 210), bbox=(5.8, 15.1, 47.2, 55.1), iw=8.5,
      items=it([('Chio', 'chio', 9.5, 52.2), ('Funny-frisch', 'funnyfrisch', 11.6, 48.9)])),
 dict(iso='POL', name='Poland', say='Poland has', col=(180, 140, 100), bbox=(14, 24.2, 49, 55), iw=7,
      items=it([('Lajkonik', 'lajkonik', 19.2, 52.0)])),
 dict(iso='TUR', name='Turkey', say='Turkey has', col=(200, 40, 80), bbox=(25.5, 45, 35.7, 42.3), iw=11,
      items=it([('Ülker', 'ulker', 33.0, 39.4)])),
 dict(iso='JPN', name='Japan', say='Japan has', col=(214, 40, 160), bbox=(128, 146, 30.5, 45.6), iw=9,
      items=it([('Pocky', 'pocky', 135.8, 35.0), ('Calbee', 'calbee', 139.9, 37.6)])),
 dict(iso='KOR', name='South Korea', say='South Korea has', col=(0, 170, 200), bbox=(125.8, 129.7, 33.9, 38.7), iw=4.6,
      items=it([('Pepero', 'pepero', 127.4, 37.3), ('Honey Butter Chip', 'honeybutter', 128.3, 35.7)])),
 dict(iso='AUS', name='Australia', say='And Australia has', col=(160, 200, 80), bbox=(112.5, 154, -39.5, -10.5), iw=26,
      items=it([("Smith's", 'smiths', 129, -24), ('Shapes', 'shapes', 143, -29.5)])),
]
