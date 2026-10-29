import requests
import json

urls = [
    ["https://www.semma.fi/menuapi/feed/json?costNumber=1408&language=fi", "Mattilanniemi 2, 40100 Jyväskylä", "62.232523466529535, 25.737143555782566"],
    ["https://www.semma.fi/menuapi/feed/json?costNumber=1419&language=fi", "Keskussairaalantie 2, 40600 Jyväskylä", "62.235124671359195, 25.731022799117525" ],
    ["https://www.semma.fi/menuapi/feed/json?costNumber=1405&language=fi", "Keskussairaalantie 4, 40600 Jyväskylä", "62.23472156083213, 25.7284676981236"],
    ["https://www.semma.fi/menuapi/feed/json?costNumber=1413&language=fi", "Seminaarinkatu 15, 40100 Jyväskylä", "62.237860174261506, 25.735359928635155"],
    ["https://www.semma.fi/menuapi/feed/json?costNumber=1404&language=fi", "Seminaarinkatu 15, 40100 Jyväskylä", "62.236255475616375, 25.732362686459776"],
    ["https://www.semma.fi/menuapi/feed/json?costNumber=1401&language=fi", "Keskussairaalantie 4, 40620 Jyväskylä", "62.23564616618964, 25.731021028800402"],
    ["https://www.semma.fi/menuapi/feed/json?costNumber=1414&language=fi", "Alvar Aallon katu 9, 40600 Jyväskylä", "62.234024663141895, 25.732730171131266"],
    ["https://www.semma.fi/menuapi/feed/json?costNumber=140301&language=fi", "Survontie 9, 40500 Jyväskylä", "62.22956187574303, 25.739578026950536"],
    ["https://www.semma.fi/menuapi/feed/json?costNumber=1403&language=fi", "Survontie 9, 40500 Jyväskylä", "62.23017977707861, 25.741492186488653"],
    ["https://www.semma.fi/menuapi/feed/json?costNumber=1416&language=fi", "Taitoniekantie 9, 40740 Jyväskylä", "62.24844013648593, 25.70939269997115"],
    ["https://www.semma.fi/menuapi/feed/json?costNumber=1411&language=fi", "Pitkäkatu 1, 40100 Jyväskylä", "62.23977245524492, 25.735199026951804"],
    ["https://www.compass-group.fi/menuapi/feed/json?costNumber=0301&language=fi", "Seminaarinkatu 15 B, 40100 Jyväskylä", "62.23803813485137, 25.73555008091931"],
    ["https://www.compass-group.fi/menuapi/feed/json?costNumber=3081&language=fi", "Mattilanniemi 6, 40100 Jyväskylä", "62.23324795889539, 25.73845530975302"]
]

all_data = []

for url in urls:
    try:
        response = requests.get(url[0])
        response.raise_for_status()

        data = response.json()
        if isinstance(data, list):
            for item in data:
                item["koordinaatit"] = url[2]
                item["osoite"] = url[1]

            all_data.extend(data)

        # Jos sivu palauttaa yksittäisen sanakirjan
        else:
            data["Koordinaatit"] = url[2]
            data["osoite"] = url[1]

            all_data.append(data)

        print(f"Haettu: {url}")

    except Exception as e:
        print(f"Virhe: {url} -> {e}")


with open("data.json", "w", encoding="utf-8") as file:
    json.dump(all_data, file, ensure_ascii=False, indent=4)

print("data.json luotu!")
