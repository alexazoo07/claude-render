# Most famous supermarkets from each country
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
      items=it([('Walmart', 'walmart', -113, 41.5), ('Costco', 'costco', -99, 36.5), ('Target', 'target', -87, 42), ('Kroger', 'kroger', -81.5, 34)])),
 dict(iso='CAN', name='Canada', say='Canada has', col=(150, 210, 40), bbox=(-140, -52, 41.5, 70), iw=40,
      items=it([('Loblaws', 'loblaws', -100, 55)])),
 dict(iso='MEX', name='Mexico', say='Mexico has', col=(215, 190, 35), bbox=(-117.5, -86.5, 14.3, 32.8), iw=16,
      items=it([('Oxxo', 'oxxo', -102, 23.5)])),
 dict(iso='GBR', name='The United Kingdom', say='The United Kingdom has', col=(205, 40, 38), bbox=(-9, 2.5, 49.8, 59), iw=7.5,
      items=it([('Tesco', 'tesco', -3.6, 56.6), ("Sainsbury's", 'sainsburys', -1.8, 54.0), ('Asda', 'asda', -0.9, 51.9)])),
 dict(iso='IRL', name='Ireland', say='Ireland has', col=(50, 150, 90), bbox=(-10.7, -5.9, 51.3, 55.5), iw=5.5,
      items=it([('Dunnes Stores', 'dunnes', -8.0, 53.3)])),
 dict(iso='FRA', name='France', say='France has', col=(40, 120, 230), bbox=(-5.2, 8.3, 42.3, 51.1), iw=9,
      items=it([('Carrefour', 'carrefour', 2.0, 48.8), ('Auchan', 'auchan', 0.4, 44.6), ('Leclerc', 'leclerc', 5.4, 45.6)])),
 dict(iso='ESP', name='Spain', say='Spain has', col=(235, 120, 40), bbox=(-9.6, 3.6, 35.8, 44), iw=8.5,
      items=it([('Mercadona', 'mercadona', -3.8, 41.6), ('Dia', 'dia', -3.0, 38.0)])),
 dict(iso='PRT', name='Portugal', say='Portugal has', col=(60, 170, 80), bbox=(-9.6, -6.1, 36.9, 42.2), iw=5,
      items=it([('Pingo Doce', 'pingodoce', -8.0, 39.6)])),
 dict(iso='ITA', name='Italy', say='Italy has', col=(60, 195, 90), bbox=(6.5, 18.6, 36.6, 47.1), iw=9,
      items=it([('Esselunga', 'esselunga', 9.9, 44.45), ('Conad', 'conad', 13.0, 42.0)])),
 dict(iso='DEU', name='Germany', say='Germany has', col=(95, 60, 210), bbox=(5.8, 15.1, 47.2, 55.1), iw=8.5,
      items=it([('Aldi', 'aldi', 8.6, 51.6), ('Lidl', 'lidl', 12.6, 52.6), ('Rewe', 'rewe', 11.0, 48.6)])),
 dict(iso='NLD', name='The Netherlands', say='The Netherlands has', col=(240, 140, 30), bbox=(3.2, 7.4, 50.6, 53.7), iw=5.5,
      items=it([('Albert Heijn', 'albertheijn', 6.0, 53.05), ('Jumbo', 'jumbo', 5.4, 52.15)])),
 dict(iso='BEL', name='Belgium', say='Belgium has', col=(200, 150, 110), bbox=(2.5, 6.45, 49.45, 51.55), iw=5,
      items=it([('Delhaize', 'delhaize', 4.2, 50.75), ('Colruyt', 'colruyt', 5.3, 50.0)])),
 dict(iso='CHE', name='Switzerland', say='Switzerland has', col=(220, 50, 60), bbox=(5.9, 10.5, 45.8, 47.8), iw=6,
      items=it([('Migros', 'migros', 7.6, 47.2), ('Coop', 'coop', 8.9, 46.05)])),
 dict(iso='SWE', name='Sweden', say='Sweden has', col=(230, 200, 40), bbox=(10.8, 24.3, 55.2, 69.2), iw=9,
      items=it([('ICA', 'ica', 15.5, 61.8)])),
 dict(iso='POL', name='Poland', say='Poland has', col=(180, 140, 100), bbox=(14, 24.2, 49, 55), iw=7,
      items=it([('Biedronka', 'biedronka', 19.2, 52.0)])),
 dict(iso='JPN', name='Japan', say='Japan has', col=(214, 40, 160), bbox=(128, 146, 30.5, 45.6), iw=9,
      items=it([('Aeon', 'aeon', 138.5, 36.5)])),
 dict(iso='AUS', name='Australia', say='And Australia has', col=(160, 200, 80), bbox=(112.5, 154, -39.5, -10.5), iw=26,
      items=it([('Woolworths', 'woolworths', 129, -24), ('Coles', 'coles', 143, -29.5)])),
]
