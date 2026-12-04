# EN channel — Most famous sneaker brands from each country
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
      items=it([('Nike','nike',-113,41.5),('Converse','converse',-99,36.5),('Vans','vans',-87,42),('New Balance','newbalance',-81.5,34)])),
 dict(iso='CAN', name='Canada', say='Canada has', col=(150,210,40), bbox=(-140,-52,41.5,70), iw=40,
      items=it([('Native','native',-100,55)])),
 dict(iso='BRA', name='Brazil', say='Brazil has', col=(60,190,90), bbox=(-74,-34.5,-34,5.5), iw=24,
      items=it([('Olympikus','olympikus',-51,-10)])),
 dict(iso='GBR', name='The United Kingdom', say='The United Kingdom has', col=(205,40,38), bbox=(-9,2.5,49.8,59), iw=7.5,
      items=it([('Reebok','reebok',-3.6,56.6),('Gola','gola',-1.8,54.0),('Hi-Tec','hitec',-0.9,51.9)])),
 dict(iso='FRA', name='France', say='France has', col=(40,120,230), bbox=(-5.2,8.3,42.3,51.1), iw=9,
      items=it([('Le Coq Sportif','lecoq',2.0,48.8),('Veja','veja',1.2,45.0)])),
 dict(iso='ESP', name='Spain', say='Spain has', col=(235,120,40), bbox=(-9.6,3.6,35.8,44), iw=8.5,
      items=it([('Joma','joma',-4.0,41.6),('Munich','munich',-3.0,38.0)])),
 dict(iso='ITA', name='Italy', say='Italy has', col=(60,195,90), bbox=(6.5,18.6,36.6,47.1), iw=9,
      items=it([('Fila','fila',9.4,44.3),('Kappa','kappa',12.6,45.9),('Diadora','diadora',13.4,42.0),('Lotto','lotto',16.2,40.3)])),
 dict(iso='CHE', name='Switzerland', say='Switzerland has', col=(220,50,60), bbox=(5.9,10.5,45.8,47.8), iw=7,
      items=it([('On','on',8.2,46.8)])),
 dict(iso='DEU', name='Germany', say='Germany has', col=(95,60,210), bbox=(5.8,15.1,47.2,55.1), iw=8.5,
      items=it([('Adidas','adidas',9.5,52.2),('Puma','puma',11.6,48.9)])),
 dict(iso='DNK', name='Denmark', say='Denmark has', col=(200,70,150), bbox=(8,12.8,54.5,57.8), iw=5,
      items=it([('Hummel','hummel',9.4,56.6),('Ecco','ecco',10.2,55.4)])),
 dict(iso='FIN', name='Finland', say='Finland has', col=(70,150,230), bbox=(20,31.6,59.7,70.1), iw=9,
      items=it([('Karhu','karhu',25.8,63.5)])),
 dict(iso='CHN', name='China', say='China has', col=(225,60,70), bbox=(73.5,134.8,18,53.6), iw=26,
      items=it([('Li-Ning','lining',116.5,35.5),('Anta','anta',112,26.0)])),
 dict(iso='JPN', name='Japan', say='Japan has', col=(214,40,160), bbox=(128,146,30.5,45.6), iw=9,
      items=it([('Asics','asics',135.8,35.0),('Mizuno','mizuno',139.9,36.3),('Onitsuka Tiger','onitsuka',139.8,39.4)])),
 dict(iso='AUS', name='Australia', say='And Australia has', col=(160,200,80), bbox=(112.5,154,-39.5,-10.5), iw=26,
      items=it([('Volley','volley',134,-25.5)])),
]
