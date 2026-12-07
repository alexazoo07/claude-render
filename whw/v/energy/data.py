# Most famous energy drinks from each country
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
      items=it([('Monster', 'monster', -113, 42.5), ('Rockstar', 'rockstar', -99, 43), ('Celsius', 'celsius', -85, 42), ('Bang', 'bang', -104, 33.5), ('Prime', 'prime', -88, 33)])),
 dict(iso='CAN', name='Canada', say='Canada has', col=(150, 210, 40), bbox=(-140, -52, 41.5, 70), iw=40,
      items=it([('Guru', 'guru', -100, 55)])),
 dict(iso='GBR', name='The United Kingdom', say='The United Kingdom has', col=(205, 40, 38), bbox=(-9, 2.5, 49.8, 59), iw=7.5,
      items=it([('Lucozade', 'lucozade', -3.6, 56.6), ('Relentless', 'relentless', -1.8, 54.0), ('Boost', 'boost', -0.9, 51.9)])),
 dict(iso='AUT', name='Austria', say='Austria has', col=(230, 60, 60), bbox=(9.5, 17.2, 46.4, 49.0), iw=6,
      items=it([('Red Bull', 'redbull', 11.0, 47.6), ('Power Horse', 'powerhorse', 15.3, 47.4)])),
 dict(iso='POL', name='Poland', say='Poland has', col=(180, 140, 100), bbox=(14, 24.2, 49, 55), iw=7,
      items=it([('Tiger', 'tiger', 17.5, 53.3), ('Black Energy', 'blackenergy', 21.5, 52.0), ('Oshee', 'oshee', 19.0, 50.3)])),
 dict(iso='RUS', name='Russia', say='Russia has', col=(70, 130, 200), bbox=(28, 110, 45, 70), iw=30,
      items=it([('Adrenaline Rush', 'adrenaline', 45, 56)])),
 dict(iso='THA', name='Thailand', say='Thailand has', col=(40, 120, 210), bbox=(97.3, 105.7, 5.6, 20.5), iw=9,
      items=it([('Krating Daeng', 'kratingdaeng', 100.3, 18.3), ('Carabao', 'carabao', 102.8, 14.6), ('M-150', 'm150', 99.6, 10.6)])),
 dict(iso='IDN', name='Indonesia', say='Indonesia has', col=(220, 70, 60), bbox=(95, 141, -11, 6), iw=30,
      items=it([('Extra Joss', 'extrajoss', 110, -6)])),
 dict(iso='JPN', name='Japan', say='Japan has', col=(214, 40, 160), bbox=(128, 146, 30.5, 45.6), iw=9,
      items=it([('Lipovitan D', 'lipovitan', 135.8, 35.0), ('Oronamin C', 'oronaminc', 140.0, 38.5)])),
 dict(iso='KOR', name='South Korea', say='South Korea has', col=(0, 170, 200), bbox=(125.8, 129.7, 33.9, 38.7), iw=4.6,
      items=it([('Bacchus', 'bacchus', 127.4, 37.3), ('Hot6', 'hot6', 128.3, 35.6)])),
 dict(iso='NZL', name='New Zealand', say='New Zealand has', col=(60, 160, 200), bbox=(166, 178.6, -47.3, -34.4), iw=9,
      items=it([('V', 'v', 172.5, -41.5)])),
 dict(iso='AUS', name='Australia', say='And Australia has', col=(160, 200, 80), bbox=(112.5, 154, -39.5, -10.5), iw=26,
      items=it([('Mother', 'mother', 134, -25)])),
]
