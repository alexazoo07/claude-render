# Las marcas de relojes más famosas de cada país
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
      items=it([('Apple', 'apple', -113, 41.5), ('Fossil', 'fossil', -99, 36.5), ('Timex', 'timex', -87, 42), ('Garmin', 'garmin', -81.5, 34)])),
 dict(iso='BRA', name='Brasil', say='Brasil tiene', col=(60, 190, 90), bbox=(-74, -34.5, -34, 5.5), iw=24,
      items=it([('Technos', 'technos', -51, -10)])),
 dict(iso='GBR', name='Reino Unido', say='Reino Unido tiene', col=(205, 40, 38), bbox=(-9, 2.5, 49.8, 59), iw=7.5,
      items=it([('Bremont', 'bremont', -0.9, 52.0), ('Sekonda', 'sekonda', -3.6, 56.6), ('Accurist', 'accurist', -2.0, 54.2)])),
 dict(iso='FRA', name='Francia', say='Francia tiene', col=(40, 120, 230), bbox=(-5.2, 8.3, 42.3, 51.1), iw=9,
      items=it([('Cartier', 'cartier', 2.0, 48.8), ('Lip', 'lip', 1.2, 45.0)])),
 dict(iso='ESP', name='España', say='España tiene', col=(235, 120, 40), bbox=(-9.6, 3.6, 35.8, 44), iw=8.5,
      items=it([('Festina', 'festina', -6.6, 42.8), ('Lotus', 'lotus', 1.4, 41.8), ('Viceroy', 'viceroy', -4.0, 38.5)])),
 dict(iso='ITA', name='Italia', say='Italia tiene', col=(60, 195, 90), bbox=(6.5, 18.6, 36.6, 47.1), iw=9,
      items=it([('Panerai', 'panerai', 11.2, 43.6), ('Bulgari', 'bulgari', 12.6, 41.7), ('Breil', 'breil', 14.9, 40.6)])),
 dict(iso='DEU', name='Alemania', say='Alemania tiene', col=(95, 60, 210), bbox=(5.8, 15.1, 47.2, 55.1), iw=8.5,
      items=it([('Junghans', 'junghans', 8.9, 49.4), ('Glashütte', 'glashutte', 12.9, 51.3)])),
 dict(iso='CHE', name='Suiza', say='Suiza tiene', col=(220, 50, 60), bbox=(5.9, 10.5, 45.8, 47.8), iw=7,
      items=it([('Rolex', 'rolex', 6.3, 47.6), ('Omega', 'omega', 9.7, 47.8), ('Swatch', 'swatch', 6.5, 45.9), ('Tag Heuer', 'tagheuer', 10.0, 46.3), ('Patek Philippe', 'patek', 8.2, 44.8)])),
 dict(iso='DNK', name='Dinamarca', say='Dinamarca tiene', col=(200, 70, 150), bbox=(8, 12.8, 54.5, 57.8), iw=5,
      items=it([('Obaku', 'obaku', 9.4, 56.1)])),
 dict(iso='SWE', name='Suecia', say='Suecia tiene', col=(230, 200, 40), bbox=(10.8, 24.3, 55.2, 69.2), iw=9,
      items=it([('Daniel Wellington', 'dw', 15.5, 61.8)])),
 dict(iso='FIN', name='Finlandia', say='Finlandia tiene', col=(70, 150, 230), bbox=(20, 31.6, 59.7, 70.1), iw=9,
      items=it([('Suunto', 'suunto', 25.0, 61.6), ('Polar', 'polar', 26.5, 65.6)])),
 dict(iso='RUS', name='Rusia', say='Rusia tiene', col=(55, 190, 120), bbox=(27, 95, 42, 70), iw=30,
      items=it([('Vostok', 'vostok', 40, 56.5), ('Raketa', 'raketa', 62, 61.5)])),
 dict(iso='IND', name='India', say='India tiene', col=(240, 150, 40), bbox=(68, 97.5, 7.5, 35.7), iw=18,
      items=it([('Titan', 'titan', 78, 21.5)])),
 dict(iso='CHN', name='China', say='China tiene', col=(225, 60, 70), bbox=(73.5, 134.8, 18, 53.6), iw=26,
      items=it([('Huawei', 'huawei', 112, 26.0), ('Xiaomi', 'xiaomi', 116.5, 35.5)])),
 dict(iso='KOR', name='Corea del Sur', say='Corea del Sur tiene', col=(0, 170, 200), bbox=(125.8, 129.7, 33.9, 38.7), iw=4.6,
      items=it([('Samsung', 'samsung', 127.8, 36.5)])),
 dict(iso='JPN', name='Japón', say='Japón tiene', col=(214, 40, 160), bbox=(128, 146, 30.5, 45.6), iw=9,
      items=it([('Casio', 'casio', 135.8, 35.0), ('Seiko', 'seiko', 139.9, 36.3), ('Citizen', 'citizen', 139.8, 38.9), ('Orient', 'orient', 132.6, 33.5)])),
 dict(iso='AUS', name='Australia', say='Australia tiene', col=(160, 200, 80), bbox=(112.5, 154, -39.5, -10.5), iw=26,
      items=it([('Nixon', 'nixon', 134, -25.5)])),
]
