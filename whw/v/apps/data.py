# Las apps más famosas de cada país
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
      items=it([('WhatsApp', 'whatsapp', -113, 41.5), ('Instagram', 'instagram', -99, 36.5), ('YouTube', 'youtube', -87, 42), ('Netflix', 'netflix', -81.5, 34)])),
 dict(iso='COL', name='Colombia', say='Colombia tiene', col=(250, 205, 40), bbox=(-79.5, -66.8, -4.3, 12.5), iw=12,
      items=it([('Rappi', 'rappi', -73.6, 4.4)])),
 dict(iso='ARG', name='Argentina', say='Argentina tiene', col=(110, 180, 235), bbox=(-73.6, -53.6, -55, -21.8), iw=18,
      items=it([('Mercado Libre', 'mercadolibre', -65, -34)])),
 dict(iso='GBR', name='Reino Unido', say='Reino Unido tiene', col=(205, 40, 38), bbox=(-9, 2.5, 49.8, 59), iw=7.5,
      items=it([('Shazam', 'shazam', -2.6, 55.6), ('Deliveroo', 'deliveroo', -1.4, 52.4)])),
 dict(iso='FRA', name='Francia', say='Francia tiene', col=(40, 120, 230), bbox=(-5.2, 8.3, 42.3, 51.1), iw=9,
      items=it([('BlaBlaCar', 'blablacar', 2.0, 48.8), ('Deezer', 'deezer', 1.2, 45.0)])),
 dict(iso='ESP', name='España', say='España tiene', col=(235, 120, 40), bbox=(-9.6, 3.6, 35.8, 44), iw=8.5,
      items=it([('Glovo', 'glovo', -3.8, 41.6), ('Wallapop', 'wallapop', -3.0, 38.0)])),
 dict(iso='DEU', name='Alemania', say='Alemania tiene', col=(95, 60, 210), bbox=(5.8, 15.1, 47.2, 55.1), iw=8.5,
      items=it([('DeepL', 'deepl', 10.3, 51.2)])),
 dict(iso='NLD', name='Países Bajos', say='Países Bajos tiene', col=(240, 140, 30), bbox=(3.2, 7.4, 50.6, 53.7), iw=5.5,
      items=it([('Booking', 'booking', 5.6, 52.2)])),
 dict(iso='SWE', name='Suecia', say='Suecia tiene', col=(230, 200, 40), bbox=(10.8, 24.3, 55.2, 69.2), iw=9,
      items=it([('Spotify', 'spotify', 15.8, 62.5), ('Klarna', 'klarna', 14.8, 58.0)])),
 dict(iso='EST', name='Estonia', say='Estonia tiene', col=(90, 200, 200), bbox=(21.7, 28.3, 57.5, 59.8), iw=4.5,
      items=it([('Bolt', 'bolt', 25.0, 58.7)])),
 dict(iso='RUS', name='Rusia', say='Rusia tiene', col=(55, 190, 120), bbox=(27, 95, 42, 70), iw=30,
      items=it([('Telegram', 'telegram', 45, 57)])),
 dict(iso='CHN', name='China', say='China tiene', col=(225, 60, 70), bbox=(73.5, 134.8, 18, 53.6), iw=26,
      items=it([('TikTok', 'tiktok', 104, 33.5), ('WeChat', 'wechat', 116.5, 36.0), ('Temu', 'temu', 112, 26.0)])),
 dict(iso='KOR', name='Corea del Sur', say='Corea del Sur tiene', col=(0, 170, 200), bbox=(125.8, 129.7, 33.9, 38.7), iw=4.6,
      items=it([('KakaoTalk', 'kakaotalk', 127.8, 36.5)])),
 dict(iso='JPN', name='Japón', say='Japón tiene', col=(214, 40, 160), bbox=(128, 146, 30.5, 45.6), iw=9,
      items=it([('Line', 'line', 138.5, 36.5)])),
 dict(iso='AUS', name='Australia', say='Australia tiene', col=(160, 200, 80), bbox=(112.5, 154, -39.5, -10.5), iw=26,
      items=it([('Canva', 'canva', 134, -25.5)])),
]
