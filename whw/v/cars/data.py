# EN channel — Most famous car brands from each country
LANG = 'en'
def it(items):
    n = len(items); out = []
    for i, (txt, key, lo, la) in enumerate(items):
        sv = txt + ('.' if i == n - 1 else ',' if i < n - 2 else '')
        if i == n - 1 and n > 1: sv = 'and ' + sv
        out.append((txt, sv, key, lo, la))
    return out
COUNTRIES = [
 dict(iso='USA', name='The United States', say='The United States has', col=(232,150,110), bbox=(-125,-67,25,49), iw=24,
      items=it([('Ford','ford',-84.8,43.0),('Chevrolet','chevrolet',-97.5,38.3),('Tesla','tesla',-115.5,40.5),('Jeep','jeep',-80.5,35.5)])),
 dict(iso='MEX', name='Mexico', say='Mexico has', col=(215,190,35), bbox=(-117.5,-86.5,14.3,32.8), iw=16,
      items=it([('Mastretta','mastretta',-102,23.5)])),
 dict(iso='GBR', name='The United Kingdom', say='The United Kingdom has', col=(205,40,38), bbox=(-9,2.5,49.8,59), iw=7.5,
      items=it([('Rolls-Royce','rollsroyce',-0.6,51.7),('Aston Martin','astonmartin',-1.7,53.7),('McLaren','mclaren',-3.9,56.5),('Mini','mini',-4.4,52.4)])),
 dict(iso='FRA', name='France', say='France has', col=(40,120,230), bbox=(-5.2,8.3,42.3,51.1), iw=9,
      items=it([('Peugeot','peugeot',5.6,46.0),('Renault','renault',2.0,49.0),('Citroën','citroen',0.4,44.2),('Bugatti','bugatti',1.6,46.7)])),
 dict(iso='ESP', name='Spain', say='Spain has', col=(235,120,40), bbox=(-9.6,3.6,35.8,44), iw=8.5,
      items=it([('SEAT','seat',-1.2,41.8),('Cupra','cupra',-4.3,38.5)])),
 dict(iso='ITA', name='Italy', say='Italy has', col=(60,195,90), bbox=(6.5,18.6,36.6,47.1), iw=9,
      items=it([('Ferrari','ferrari',11.7,45.5),('Lamborghini','lamborghini',13.6,41.9),('Fiat','fiat',8.0,44.0),('Maserati','maserati',16.2,40.3)])),
 dict(iso='DEU', name='Germany', say='Germany has', col=(95,60,210), bbox=(5.8,15.1,47.2,55.1), iw=8.5,
      items=it([('Volkswagen','vw',10.5,53.4),('BMW','bmw',12.4,48.4),('Mercedes','mercedes',8.0,50.9),('Porsche','porsche',8.6,48.3)])),
 dict(iso='NLD', name='The Netherlands', say='The Netherlands has', col=(240,140,30), bbox=(3.2,7.4,50.6,53.7), iw=5.5,
      items=it([('Spyker','spyker',5.6,52.2)])),
 dict(iso='CZE', name='Czechia', say='Czechia has', col=(200,70,150), bbox=(11.8,19.2,48.4,51.3), iw=5.5,
      items=it([('Škoda','skoda',15.2,49.9)])),
 dict(iso='ROU', name='Romania', say='Romania has', col=(90,200,200), bbox=(20.0,30.0,43.5,48.4), iw=7,
      items=it([('Dacia','dacia',24.9,46.0)])),
 dict(iso='SWE', name='Sweden', say='Sweden has', col=(230,200,40), bbox=(10.8,24.3,55.2,69.2), iw=9,
      items=it([('Volvo','volvo',14.2,57.6),('Koenigsegg','koenigsegg',16.6,62.8)])),
 dict(iso='HRV', name='Croatia', say='Croatia has', col=(60,110,230), bbox=(13.3,19.6,42.3,46.7), iw=5.5,
      items=it([('Rimac','rimac',16.0,45.7)])),
 dict(iso='RUS', name='Russia', say='Russia has', col=(55,190,120), bbox=(27,95,42,70), iw=30,
      items=it([('Lada','lada',47.0,55.5)])),
 dict(iso='TUR', name='Turkey', say='Turkey has', col=(200,40,80), bbox=(25.5,45,35.7,42.3), iw=11,
      items=it([('Togg','togg',33.0,39.4)])),
 dict(iso='IND', name='India', say='India has', col=(240,150,40), bbox=(68,97.5,7.5,35.7), iw=18,
      items=it([('Tata','tata',75.0,19.8),('Mahindra','mahindra',78.8,27.8)])),
 dict(iso='CHN', name='China', say='China has', col=(225,60,70), bbox=(73.5,134.8,18,53.6), iw=26,
      items=it([('BYD','byd',112.0,26.0),('Geely','geely',116.5,35.5),('Chery','chery',104.0,33.0)])),
 dict(iso='KOR', name='South Korea', say='South Korea has', col=(0,170,200), bbox=(125.8,129.7,33.9,38.7), iw=4.6,
      items=it([('Hyundai','hyundai',127.4,37.3),('Kia','kia',128.3,35.7)])),
 dict(iso='JPN', name='Japan', say='And Japan has', col=(214,40,160), bbox=(128,146,30.5,45.6), iw=9,
      items=it([('Toyota','toyota',136.4,35.3),('Honda','honda',139.9,36.6),('Nissan','nissan',141.0,39.9),('Mazda','mazda',131.2,32.9)])),
]
