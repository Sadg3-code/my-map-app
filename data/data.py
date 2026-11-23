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
    ["https://www.compass-group.fi/menuapi/feed/json?costNumber=3081&language=fi", "Mattilanniemi 6, 40100 Jyväskylä", "62.23324795889539, 25.73845530975302"],
    ["https://www.compass-group.fi/menuapi/feed/json?costNumber=0436&language=fi", "Yliopistonranta 1 C, 70600 Kuopio", "62.89528473001774, 27.64111552503977"],
    ["https://www.compass-group.fi/menuapi/feed/json?costNumber=043601&language=fi", "Yliopistonrinne 3 70210 Kuopio", "62.895505390986855, 27.641537242328944"],
    ["https://www.compass-group.fi/menuapi/feed/json?costNumber=0437&language=fi", "Yliopistonranta 8 E, 70210 Kuopio", "62.89301678467886, 27.635722185872137"],
    ["https://www.compass-group.fi/menuapi/feed/json?costNumber=0439&language=fi", "Savilahdentie 6, 70210 Kuopio", "62.891008733965705, 27.636581842230115"],
    ["https://www.compass-group.fi/menuapi/feed/json?costNumber=0812&language=fi", "Korkeakoulunkatu 7 33720 Tampere", "61.45083259952387, 23.85854182556098"],
    ["https://www.compass-group.fi/menuapi/feed/json?costNumber=0815&language=fi", "Kanslerinrinne 1 33100 Tampere", "61.49335716213214, 23.78000714235205"]
]

#Tampere:

# https://www.sodexo.fi/ruokalistat/output/weekly_json/116 | Ravintola Linna | Sodexo Linna, Kalevantie 5, 33100 Tampere | 61.49568154879737, 23.777784305110735 (erilainen kun jkl ravintoloilla)
# https://www.sodexo.fi/ruokalistat/output/weekly_json/111 | Ravintola Hertsi | Sodexo Ravintola Hertsi, Korkeakoulunkatu 4, 33720 Tampere | 61.45148150501903, 23.856271986436173 (erilainen kun jkl ravintoloilla)

# EI LÖYDY JSON DATAA
# https://juvenes.fi/konehuone/
# https://juvenes.fi/alakuppila/
# https://juvenes.fi/ylakuppila/
# https://juvenes.fi/yo-ravintola/
# https://juvenes.fi/rata/
# https://juvenes.fi/frenckell/
# https://juvenes.fi/arvo/
# https://juvenes.fi/lea/ | kahvila
# https://pikante.fi/toimipaikka/ravintola-finn-medi/
# https://pikante.fi/lounaslistat-tays-hatanpaa/
# https://pikante.fi/lounaslistat-tays-kampus/
# https://pikante.fi/lounaslistat-pikante-ravintola-kupari/
# https://pikante.fi/lounaslistat-pikante-ravintola-saippuatehdas/
# https://pikante.fi/toimipaikka/ravintola-misteli/
# https://www.campusravita.fi/

#Kuopio:

# https://antell.fi/lounas/kuopio/round/ | Antell Round | Microkatu 1, 70211 Kuopio | ei dataa

#oulu

# https://aromimenu.cgisaas.fi/PPSHPAromieMenus/FI/Default/PPSHP/Apila/Page/Restaurant | Ravintola Apila | Kajaanintie 50, 90029 OYS Oulu |
# https://aromimenu.cgisaas.fi/PPSHPAromieMenus/FI/Default/PPSHP/Kanerva/Page/Restaurant | Ravintola Kanerva | Peltolantie 5 90230 OULU |
# https://juvenes.fi/juve/ | Café Juve | Erkki Koiso-Kanttilankatu, 90570 Oulu |
# https://mealdoo.com/fi/week/uniresta/campus/h2ocampus | H2O Campus | Paavo Havaksen tie 5f Oulun yliopisto, Linnanmaan kampus, 90570 Oulu |
# https://www.compass-group.fi/ravintolat-ja-ruokalistat/foodco/kaupungit/oulu/kantakortteli/ | Kantakortteli | Albertinkatu 16 90100 Oulu |
# https://juvenes.fi/alwari/ | Ravintola Alwari | Kiviharjuntie 4,90220 Oulu
# https://juvenes.fi/foobar/ | Restaurant Foobar | Pentti Kaiteran katu 1, ovi R, 90014 Oulun yliopisto |
# https://www.sodexo.fi/ravintolat/ravintolat-hilla-ja-mustikka | Ravintolat Hilla ja Mustikka | Biologintie 5 90014 Oulu |
# https://aromimenu.cgisaas.fi/PPSHPAromieMenus/FI/Default/PPSHP/Kielo/Page/Restaurant | Ravintola Kielo | Kajaanintie 50, 90029 OYS Oulu |
# https://juvenes.fi/mara/ | Restaurant Mara | Erkki Koiso-Kanttilankatu, 90570 Oulu | 
# https://juvenes.fi/medisiina/ | Ravintola Medisiina | Aapistie 5 A, 90220 Oulu | 
# https://ravintolapekuri.fi/lounas/ | Ravintola Pekuri | Kauppakortteli Pekurin 4. kerros Torikatu 15–17, 90100, Oulu 
# https://www.uniresta.fi/preludi/ | Ravintola Preludi | Leevi Madetojan katu 1-3, PL 4, 90140 Oulu
# https://juvenes.fi/ravintola-kerttu/ | Restaurant Kerttu | Pentti Kaiteran katu 1, 90570 Oulu | 
# https://juvenes.fi/voltti/ | Ravintola Voltti | Erkki Koiso-Kanttilankatu, 90570 Oulu | 



all_data = []

for url in urls:
    try:
        response = requests.get(url[0])
        response.raise_for_status()

        data = response.json()
        if isinstance(data, list):
            for item in data:
                coords = url[2].split(", ")
                lon =  coords[1]
                lat = coords[0]
                item["Latitude"] = lat
                item["Longitude"] = lon
                item["osoite"] = url[1]

            all_data.extend(data)

        else:
            coords = url[2].split(", ")
            lon =  coords[1]
            lat = coords[0]
            data["Latitude"] = lat
            data["Longitude"] = lon
            data["osoite"] = url[1]

            all_data.append(data)

        print(f"Haettu: {url}")

    except Exception as e:
        print(f"Virhe: {url} -> {e}")


with open("data.json", "w", encoding="utf-8") as file:
    json.dump(all_data, file, ensure_ascii=False, indent=4)

print("data.json luotu!")
