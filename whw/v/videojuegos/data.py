# Los videojuegos más famosos de cada país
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
      items=it([('Fortnite', 'fortnite', -112, 40.5), ('Call of Duty', 'callofduty', -97, 35.5), ('Roblox', 'roblox', -83, 39.5)])),
 dict(iso='GBR', name='Reino Unido', say='Reino Unido tiene', col=(205, 40, 38), bbox=(-9, 2.5, 49.8, 59), iw=7.5,
      items=it([('GTA', 'gta', -3.6, 56.4), ('Tomb Raider', 'tombraider', -1.2, 52.2)])),
 dict(iso='FRA', name='Francia', say='Francia tiene', col=(40, 120, 230), bbox=(-5.2, 8.3, 42.3, 51.1), iw=9,
      items=it([("Assassin's Creed", 'assassins', 2.0, 48.8), ('Rayman', 'rayman', 1.2, 45.0)])),
 dict(iso='ESP', name='España', say='España tiene', col=(235, 120, 40), bbox=(-9.6, 3.6, 35.8, 44), iw=8.5,
      items=it([('Commandos', 'commandos', -3.8, 41.6), ('Gris', 'gris', -3.0, 38.0)])),
 dict(iso='DEU', name='Alemania', say='Alemania tiene', col=(95, 60, 210), bbox=(5.8, 15.1, 47.2, 55.1), iw=8.5,
      items=it([('Crysis', 'crysis', 10.3, 51.2)])),
 dict(iso='NLD', name='Países Bajos', say='Países Bajos tiene', col=(240, 140, 30), bbox=(3.2, 7.4, 50.6, 53.7), iw=5.5,
      items=it([('Horizon', 'horizon', 5.6, 52.9), ('Killzone', 'killzone', 5.6, 51.3)])),
 dict(iso='SWE', name='Suecia', say='Suecia tiene', col=(230, 200, 40), bbox=(10.8, 24.3, 55.2, 69.2), iw=9,
      items=it([('Minecraft', 'minecraft', 16.0, 64.8), ('Battlefield', 'battlefield', 15.0, 61.0), ('Candy Crush', 'candycrush', 14.6, 57.0)])),
 dict(iso='FIN', name='Finlandia', say='Finlandia tiene', col=(70, 150, 230), bbox=(20, 31.6, 59.7, 70.1), iw=9,
      items=it([('Angry Birds', 'angrybirds', 25.8, 68.0), ('Clash of Clans', 'clashofclans', 24.0, 64.4), ('Brawl Stars', 'brawlstars', 26.8, 61.2)])),
 dict(iso='POL', name='Polonia', say='Polonia tiene', col=(180, 140, 100), bbox=(14, 24.2, 49, 55), iw=7,
      items=it([('The Witcher', 'witcher', 17.8, 53.0), ('Cyberpunk', 'cyberpunk', 21.0, 50.4)])),
 dict(iso='RUS', name='Rusia', say='Rusia tiene', col=(55, 190, 120), bbox=(27, 95, 42, 70), iw=30,
      items=it([('Tetris', 'tetris', 45, 57)])),
 dict(iso='CHN', name='China', say='China tiene', col=(225, 60, 70), bbox=(73.5, 134.8, 18, 53.6), iw=26,
      items=it([('Genshin Impact', 'genshin', 104, 33.5), ('Black Myth Wukong', 'wukong', 115, 27)])),
 dict(iso='KOR', name='Corea del Sur', say='Corea del Sur tiene', col=(0, 170, 200), bbox=(125.8, 129.7, 33.9, 38.7), iw=4.6,
      items=it([('PUBG', 'pubg', 127.8, 36.5)])),
 dict(iso='JPN', name='Japón', say='Japón tiene', col=(214, 40, 160), bbox=(128, 146, 30.5, 45.6), iw=9,
      items=it([('Mario', 'mario', 135.8, 35.0), ('Pokémon', 'pokemon', 139.9, 36.3), ('Zelda', 'zelda', 139.8, 38.9), ('Sonic', 'sonic', 132.6, 33.5)])),
 dict(iso='AUS', name='Australia', say='Australia tiene', col=(160, 200, 80), bbox=(112.5, 154, -39.5, -10.5), iw=26,
      items=it([('Hollow Knight', 'hollowknight', 129, -24), ('Fruit Ninja', 'fruitninja', 143, -29.5)])),
]
