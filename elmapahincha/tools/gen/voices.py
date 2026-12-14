# reparto de voces + jobs de elevenlabs (una sola generacion)
import json, os, sys, importlib
sys.path.insert(0, os.path.dirname(__file__))
NARR = 'w495jEjc73YEWOkc3VLu'
V = {
    'ARG': 'jbWMqMKDKL7X0v1DXTHH', 'CHL': 'ClNifCEVq1smkl4M3aTk', 'COL': 'FA1FBP9TKxnBiw45fHmS', 'URY': '5da4nOCHLuswM3TyAUSo', 'PRY': 'rooCDyI2p1wGjgC5O5lH',
    'BRA': '6SWw02PF6uT1nNAXGqB8', 'BOL': 'w1rsvPqUG3rlqfR8qlTU', 'PER': 'rf1sPkRymUVJ1nQTuNAm', 'ECU': 'DZksvRcjbVkbnIwYVMEQ', 'PAN': 'iLBKOC6fii4qTYKJeaHK',
    'CRI': '4rOzDieCbHQQyo9tzqZv', 'MEX': 'qKiF0EEU7wtRm1G2mLMh', 'CUB': 'hsPqKgfWI5YayyFu0nuN', 'VEN': 'mAzgmxqK7kiysmDNW3vx', 'ESP': 'j1FA2WmkBpQd2hSw1caE',
    'USA': 'PbdeBaBBJTgZkIRcTU1J', 'GBR': 'erjfZbWOeOlXoejyglLN', 'CAN': 'N2lVS1w4EtoT3dr4eOWO', 'AUS': 'dSX8MUEljgxrFygPwhF5', 'IND': 'pnoafjwb2T2zx4YYE60H',
    'CHN': 'XAV9ErNepIMDFPmlJ3pQ', 'RUS': 'XCV7OOxwKwPMAdSwpD4R', 'VAT': 'G0q9AYE8QsarSbMtaIEu', 'JPN': '1naQcvaoaQTXNd36WqlD', 'IRN': 'TXoBVQ9S1J8PyUCOfL3s',
    'NOR': 'tJDFCHyviItsYF1qqToS', 'FRA': 'Xy5q4w05TJGcKXPWeWoz', 'DEU': 'elrPOnQZaau5IoISMrJe', 'ITA': 'uScy1bXtKz8vPzfdFsFw', 'NLD': 'cblS8WYNsiBLGnlV6jjx',
    'BEL': 'sqTHW0pPDMUu2IXfJT0G', 'EGY': 'IES4nrmZdUBHByLBde0P', 'SAU': 'M7K7PORtDHQ4jggWnT0E', 'MAR': 'A9ATTqUUQ6GHu0coCz8t', 'TUR': 'BBDrztZkxBGUtbn7HTXa',
    'GRC': 'n0vzWypeCK1NlWPVwhOc', 'SWE': 'x0u3EW21dbrORJzOq1m9', 'HRV': 'TRnNlYQWHAJwo9K75wNE', 'SRB': 'DAGnQ7r9sMtV0Q44g1Mi', 'KOR': 'srhGhMYcxqeTNVuSRvWg',
    'PAK': 'vH5LP38dcYJ3CIbC2rKX', 'CHE': 'GgV5QStPLpmkN7FOHJtY', 'SEN': '4NXnXTAwm3xM0tMCOn0r', 'COD': 'qGwq3bbZd3aOEpsBcuc6', 'ZAF': 'JbAJPrBwqw2dm8hxfklG',
    'ZWE': 'RpTfxDuMsNoCRCm8CwIo', 'NGA': 'zwbf3iHXH6YGoTCPStfx', 'MLI': 'JpY1JVZYl2cULQ6TRyVj', 'IDN': 'XotCjwyXKZut9iYp5lQ8', 'PHL': 'wfC9TpCSCTGAwxF7hSNi',
    'POL': 'h83JI5fjWWu9AOKOVRYh', 'KEN': 'kIdaq3mPZbYm2kpFTtYI', 'SGP': 'pnoafjwb2T2zx4YYE60H', 'PRT': 'BECjFqjKpX1jVslC0trK', 'GEO': 'Nv45676mL9ReG4hX7uGA',
}
def job(mod, lang):
    S = importlib.import_module(mod).S
    lines = []
    for l in S.lines:
        txt = l['en'] if lang == 'en' else l['es']
        if l['who'] == 'N':
            lines.append({'id': l['id'], 'voice': NARR, 'text': txt, 'stability': 0.5, 'language': lang})
        else:
            assert l['who'] in V, (mod, l['who'])
            lines.append({'id': l['id'], 'voice': V[l['who']], 'text': txt, 'stability': 0.0, 'language': lang})
    return {'model': 'eleven_v4', 'full_audio': False, 'lines': lines}
if __name__ == '__main__':
    out = sys.argv[1]; tot = 0
    for mod, langs in [('cruz', ('es', 'en')), ('lang', ('es', 'en')), ('elim', ('es',)), ('chef', ('es',))]:
        for lg in langs:
            j = job(mod, lg); n = sum(len(x['text']) for x in j['lines']); tot += n
            json.dump(j, open(f'{out}/g_{mod}_{lg}.json', 'w'), ensure_ascii=False, indent=0)
            print(mod, lg, len(j['lines']), n)
    print('total chars', tot)
