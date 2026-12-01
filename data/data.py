import requests
import json

urls = [
    # Jyväskylä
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
    # Kuopio
    ["https://www.compass-group.fi/menuapi/feed/json?costNumber=0436&language=fi", "Yliopistonranta 1 C, 70600 Kuopio", "62.89528473001774, 27.64111552503977"],
    ["https://www.compass-group.fi/menuapi/feed/json?costNumber=043601&language=fi", "Yliopistonrinne 3 70210 Kuopio", "62.895505390986855, 27.641537242328944"],
    ["https://www.compass-group.fi/menuapi/feed/json?costNumber=0437&language=fi", "Yliopistonranta 8 E, 70210 Kuopio", "62.89301678467886, 27.635722185872137"],
    ["https://www.compass-group.fi/menuapi/feed/json?costNumber=0439&language=fi", "Savilahdentie 6, 70210 Kuopio", "62.891008733965705, 27.636581842230115"],
    ["https://www.compass-group.fi/ravintolat-ja-ruokalistat/foodco/kaupungit/kuopio/cafe-snellari/", "Yliopistonranta 8 70210 Kuopio", "62.894475654143456, 27.641174013492947", "Cafe Snellari"],
    ["https://antell.fi/lounas/kuopio/round/", "Microkatu 1, 70211 Kuopio", "62.88888424175574, 27.62812878179108", "Antell Round"],
    ["https://antell.fi/lounas/kuopio/highway/", "Viestikatu 7, 70600 Kuopio", "62.89048913952262, 27.64036440322753", "Antell Highway"],
    # Tampere
    ["https://www.compass-group.fi/menuapi/feed/json?costNumber=0812&language=fi", "Korkeakoulunkatu 7 33720 Tampere", "61.45083259952387, 23.85854182556098"],
    ["https://www.compass-group.fi/menuapi/feed/json?costNumber=0815&language=fi", "Kanslerinrinne 1 33100 Tampere", "61.49335716213214, 23.78000714235205"],
    ["https://www.sodexo.fi/ravintolat/ravintola-linna", "Kalevantie 5, 33100 Tampere", "61.49543831770664, 23.777809810508593", "Ravintola Linna"],
    ["https://www.sodexo.fi/ravintolat/ravintola-hertsi", "Korkeakoulunkatu 4, 33720 Tampere", "61.45008672727912, 23.85672402584721", "Ravintola Hertsi"],
    ["https://juvenes.fi/konehuone/", "Korkeakoulunkatu 6 A, 33720 Tampere", "61.4490120141051, 23.8587597977471", "Café Konehuone"],
    ["https://juvenes.fi/alakuppila/", "Kalevantie 4, 33100 Tampere", "61.4941768020496, 23.779757712276233", "Café Alakuppila"],
    ["https://juvenes.fi/ylakuppila/", "Kalevantie 4, 33100 Tampere", "61.49419460094926, 23.779774056760914", "Yläkuppila"],
    ["https://juvenes.fi/yo-ravintola/", "Kalevantie 4, 33100 Tampere", "61.49419460094926, 23.779774056760914", "YO Ravintola"],
    ["https://juvenes.fi/rata/", "Uimalankatu 1 A, 33540 Tampere", "61.50175606186842, 23.802599084681347", "Ravintola Rata"],
    ["https://juvenes.fi/frenckell/", "Frenckellinaukio 2 H, 33210 Tampere", "61.50020234305936, 23.761023513516978", "Ravintola Frenckell"],
    ["https://juvenes.fi/arvo/", "Arvo Ylpön katu 34, 33520 Tampere", "61.50693942199702, 23.822514198175334", "Ravintola Arvo"],
    ["https://juvenes.fi/lea/", "Arvo Ylpön katu 34, 33520 Tampere", "61.50693942199702, 23.822514198175334", "Café Lea"],
    ["https://pikante.fi/toimipaikka/ravintola-finn-medi/", "Arvo Ylpön katu 4, 33520 Tampere", "61.506373160420075, 23.812341755846383", "Pikante Ravintola Pulssi"],
    ["https://pikante.fi/toimipaikka/ravintola-misteli/", "Teiskontie 35, 33520 Tampere", "61.504010237683275, 23.81157285525402", "Ravintola Misteli"],
    ["https://www.campusravita.fi/", "Kuntokatu 3, 33520 Tampere", "61.50395753928296, 23.809120691738833", "Campusravita"],
    #oulu
    ["https://aromimenu.cgisaas.fi/PPSHPAromieMenus/FI/Default/PPSHP/Apila/Page/Restaurant", "Kajaanintie 50, 90029 Oulu", "65.01006991719976, 25.519591444843385", "Ravintola Apila"],
    ["https://aromimenu.cgisaas.fi/PPSHPAromieMenus/FI/Default/PPSHP/Kanerva/Page/Restaurant", "Peltolantie 5, 90230 Oulu", "65.01396762210608, 25.513979422116588", "Ravintola Kanerva"],
    ["https://juvenes.fi/juve/", "Erkki Koiso-Kanttilankatu, 90570 Oulu", "65.05918283322747, 25.46615878226272", "Café Juve"],
    ["https://www.compass-group.fi/ravintolat-ja-ruokalistat/foodco/kaupungit/oulu/kantakortteli/", "Albertinkatu 16, 90100 Oulu", "65.00925315086388, 25.47050373689014", "Kantakortteli"],
    ["https://juvenes.fi/alwari/", "Kiviharjuntie 4, 90220 Oulu", "65.00902630709356, 25.5095060062074", "Ravintola Alwari"],
    ["https://juvenes.fi/foobar/", "Pentti Kaiteran katu 1, 90014 Oulun yliopisto", "65.05829109052121, 25.467647052274216", "Restaurant Foobar"],
    ["https://www.sodexo.fi/ravintolat/ravintolat-hilla-ja-mustikka", "Biologintie 5, 90014 Oulu", "65.06064803477096, 25.4651218575987", "Ravintolat Hilla ja Mustikka"],
    ["https://aromimenu.cgisaas.fi/PPSHPAromieMenus/FI/Default/PPSHP/Kielo/Page/Restaurant", "Kajaanintie 50, 90029 Oulu", "65.00786944556042, 25.514925498817274", "Ravintola Kielo"],
    ["https://juvenes.fi/mara/", "Erkki Koiso-Kanttilankatu, 90570 Oulu", "65.06110900996892, 25.468059316908796", "Restaurant Mara"],
    ["https://juvenes.fi/medisiina/", "Aapistie 5 A, 90220 Oulu", "65.00740184778311, 25.52492107234973", "Ravintola Medisiina"],
    ["https://ravintolapekuri.fi/lounas/", "Torikatu 15-17, 90100 Oulu", "65.01198565698287, 25.46805580123459", "Ravintola Pekuri"],
    ["https://www.uniresta.fi/preludi/", "Leevi Madetojan katu 1-3, 90140 Oulu", "65.00321254059034, 25.480151321693043", "Ravintola Preludi"],
    ["https://juvenes.fi/ravintola-kerttu/", "Pentti Kaiteran katu 1, 90570 Oulu", "65.05932460679318, 25.46617553106987", "Restaurant Kerttu"],
    ["https://juvenes.fi/voltti/", "Erkki Koiso-Kanttilankatu, 90570 Oulu", "65.05829759083036, 25.46673055815405", "Ravintola Voltti"],
    ["https://www.sodexo.fi/ravintolat/ravintolat-hilla-ja-mustikka/kahvila-puolukka", "Biologintie 5, 90014 Oulu", "65.0606186139264, 25.465093935732106", "Kahvila Puolukka"]
]

all_data = []

for url in urls:
    try:

        if "json" not in url[0]:
            coords = url[2].split(", ")

            restaurant = {
                "RestaurantName": url[3],
                "RestaurantUrl": url[0],
                "Latitude": coords[0],
                "Longitude": coords[1],
                "osoite": url[1],
                "Lounaat": []
            }

            if not any(r["RestaurantUrl"] == url[0] for r in all_data):
                all_data.append(restaurant)
                print(f"Lisätty ravintola: {url[3]}")
            else:
                print(f"Ravintola löytyy jo: {url[3]}")
            continue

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
