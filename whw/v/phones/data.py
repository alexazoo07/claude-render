# Most famous phone brands from each country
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
      items=it([('Apple', 'apple', -112, 40), ('Google', 'google', -98, 37), ('Motorola', 'motorola', -84, 39)])),
 dict(iso='CAN', name='Canada', say='Canada has', col=(150, 210, 40), bbox=(-140, -52, 41.5, 70), iw=40,
      items=it([('BlackBerry', 'blackberry', -100, 55)])),
 dict(iso='GBR', name='The United Kingdom', say='The United Kingdom has', col=(205, 40, 38), bbox=(-9, 2.5, 49.8, 59), iw=7.5,
      items=it([('Nothing', 'nothing', -3.8, 56.8), ('Vertu', 'vertu', -1.5, 52.6)])),
 dict(iso='FRA', name='France', say='France has', col=(40, 120, 230), bbox=(-5.2, 8.3, 42.3, 51.1), iw=9,
      items=it([('Alcatel', 'alcatel', 1.8, 48.2), ('Wiko', 'wiko', 4.5, 44.3)])),
 dict(iso='ESP', name='Spain', say='Spain has', col=(235, 120, 40), bbox=(-9.6, 3.6, 35.8, 44), iw=8.5,
      items=it([('BQ', 'bq', -3.7, 40.2)])),
 dict(iso='NLD', name='The Netherlands', say='The Netherlands has', col=(240, 140, 30), bbox=(3.2, 7.4, 50.6, 53.7), iw=5.5,
      items=it([('Fairphone', 'fairphone', 5.6, 52.6)])),
 dict(iso='DEU', name='Germany', say='Germany has', col=(95, 60, 210), bbox=(5.8, 15.1, 47.2, 55.1), iw=8.5,
      items=it([('Siemens', 'siemens', 10.2, 52.3), ('Gigaset', 'gigaset', 11.0, 49.0)])),
 dict(iso='FIN', name='Finland', say='Finland has', col=(60, 110, 220), bbox=(20, 31.6, 59.7, 70.1), iw=9,
      items=it([('Nokia', 'nokia', 26, 63)])),
 dict(iso='SWE', name='Sweden', say='Sweden has', col=(230, 200, 40), bbox=(10.8, 24.3, 55.2, 69.2), iw=9,
      items=it([('Ericsson', 'ericsson', 15, 60.5)])),
 dict(iso='JPN', name='Japan', say='Japan has', col=(214, 40, 160), bbox=(128, 146, 30.5, 45.6), iw=9,
      items=it([('Sony', 'sony', 135.5, 35.0), ('Sharp', 'sharp', 139.8, 37.8), ('Panasonic', 'panasonic', 142.5, 43.0)])),
 dict(iso='KOR', name='South Korea', say='South Korea has', col=(0, 170, 200), bbox=(125.8, 129.7, 33.9, 38.7), iw=4.6,
      items=it([('Samsung', 'samsung', 127.4, 37.3), ('LG', 'lg', 128.3, 35.7)])),
 dict(iso='CHN', name='China', say='China has', col=(220, 60, 50), bbox=(73, 135, 18, 53.5), iw=24,
      items=it([('Huawei', 'huawei', 84, 41), ('Xiaomi', 'xiaomi', 100, 41), ('Oppo', 'oppo', 116, 41), ('Vivo', 'vivo', 87, 30), ('OnePlus', 'oneplus', 101, 28.5), ('Honor', 'honor', 118.5, 27)])),
 dict(iso='TWN', name='Taiwan', say='And Taiwan has', col=(60, 180, 120), bbox=(119.9, 122.1, 21.8, 25.4), iw=4,
      items=it([('HTC', 'htc', 121.0, 24.6), ('Asus', 'asus', 120.8, 22.8)])),
]
