# Most famous perfume brands from each country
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
      items=it([('Calvin Klein', 'calvinklein', -112, 40), ('Ralph Lauren', 'ralphlauren', -98, 37), ('Tom Ford', 'tomford', -84, 39)])),
 dict(iso='GBR', name='The United Kingdom', say='The United Kingdom has', col=(205, 40, 38), bbox=(-9, 2.5, 49.8, 59), iw=7.5,
      items=it([('Burberry', 'burberry', -3.6, 56.4), ('Jo Malone', 'jomalone', -1.5, 52.6)])),
 dict(iso='FRA', name='France', say='France has', col=(40, 120, 230), bbox=(-5.2, 8.3, 42.3, 51.1), iw=9,
      items=it([('Chanel', 'chanel', 2.3, 48.0), ('Dior', 'dior', 2.5, 44.5)])),
 dict(iso='ITA', name='Italy', say='Italy has', col=(60, 195, 90), bbox=(6.5, 18.6, 36.6, 47.1), iw=9,
      items=it([('Armani', 'armani', 10.0, 45.2), ('Versace', 'versace', 14.5, 41.0)])),
 dict(iso='ESP', name='Spain', say='Spain has', col=(235, 120, 40), bbox=(-9.6, 3.6, 35.8, 44), iw=8.5,
      items=it([('Zara', 'zara', -3.7, 40.2)])),
 dict(iso='DEU', name='Germany', say='Germany has', col=(95, 60, 210), bbox=(5.8, 15.1, 47.2, 55.1), iw=8.5,
      items=it([('Hugo Boss', 'hugoboss', 10.2, 51.2)])),
 dict(iso='NLD', name='The Netherlands', say='The Netherlands has', col=(240, 140, 30), bbox=(3.2, 7.4, 50.6, 53.7), iw=5.5,
      items=it([('Viktor & Rolf', 'viktorrolf', 5.6, 52.6)])),
 dict(iso='SWE', name='Sweden', say='Sweden has', col=(230, 200, 40), bbox=(10.8, 24.3, 55.2, 69.2), iw=9,
      items=it([('Byredo', 'byredo', 15, 60.5)])),
 dict(iso='BRA', name='Brazil', say='Brazil has', col=(60, 170, 70), bbox=(-74, -34.8, -33.8, 5.3), iw=30,
      items=it([('Natura', 'natura', -55, -6), ('O Boticário', 'boticario', -46, -18)])),
 dict(iso='ARE', name='The United Arab Emirates', say='The United Arab Emirates has', col=(40, 150, 90), bbox=(51.5, 56.4, 22.6, 26.1), iw=5,
      items=it([('Lattafa', 'lattafa', 54.3, 24.0)])),
 dict(iso='JPN', name='Japan', say='And Japan has', col=(214, 40, 160), bbox=(128, 146, 30.5, 45.6), iw=9,
      items=it([('Issey Miyake', 'isseymiyake', 138.5, 36.5)])),
]
