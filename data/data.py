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
    ["https://www.sodexo.fi/ravintolat/ravintolat-hilla-ja-mustikka/kahvila-puolukka", "Biologintie 5, 90014 Oulu", "65.0606186139264, 25.465093935732106", "Kahvila Puolukka"],
    #Turku
    ["https://www.compass-group.fi/menuapi/feed/json?costNumber=0534&language=fi", "Hämeentie 11 20540 Turku", "60.4536203511285, 22.297381071164153"],
    ["https://www.sodexo.fi/ravintolat/flavoria-medisiina-d", "Kiinamyllynkatu 10 D 20520 Turku", "60.45219398639461, 22.293749204878242", "Flavoria Medisiina D"],
    ["https://www.sodexo.fi/ravintolat/turun-amk-lemminkaisenkatu", "Lemminkäisenkatu 30 20520 Turku", "60.44724203418296, 22.29892070059355", "Turun AMK Lemminkäisenkatu"],
    ["https://www.sodexo.fi/ravintolat/ravintola-fiskarholmen-auriga-business-center", "Juhana Herttuan Puistokatu 21 20100 Turku", "60.439633115666496, 22.226555571164155", "Ravintola Fiskarholmen"],
    ["https://juvenes.fi/block/", "Inspehtorinkatu 12, 20540 Turku", "60.46289010264142, 22.28864441534339", "Restaurant Block"],
    ["https://www.unica.fi/menuapi/feed/json?costNumber=1920&language=fi", "Rehtorinpellonkatu 4 a, 20500 Turku", "60.454439886723335, 22.28717935095783"],
    ["https://www.unica.fi/menuapi/feed/json?costNumber=1990&language=fi", "Brahenkatu 2, 20100 Turku", "60.45147982986417, 22.272002593287358"],
    ["https://www.unica.fi/menuapi/feed/json?costNumber=1985&language=fi", "Itäinen Pitkäkatu 4, 20520 Turku", "60.449125021843926, 22.29204297634289"],
    ["https://www.unica.fi/menuapi/feed/json?costNumber=198501&language=fi", "Itäinen Pitkäkatu 4, 20520 Turku", "60.449125021843926, 22.2920429763428"],
    ["https://www.unica.fi/menuapi/feed/json?costNumber=1995&language=fi", "Vesilinnantie 3, 20500 Turku", "60.45585072599174, 22.285629135607216"],
    ["https://www.unica.fi/menuapi/feed/json?costNumber=2000&language=fi", "Joukahaisenkatu 3, 20520 Turku", "60.4492994795801, 22.294898764465657"],
    ["https://www.unica.fi/menuapi/feed/json?costNumber=1900&language=fi", "Joukahaisenkatu 7, 20520 Turku", "60.44847401184955, 22.29657246291497"],
    ["https://www.unica.fi/menuapi/feed/json?costNumber=1965&language=fi", "Linnankatu 60, 20100 Turku", "60.43878678978851, 22.24010603563816"],
    ["https://www.unica.fi/menuapi/feed/json?costNumber=1970&language=fi", "Assistentinkatu 5, 20500 Turku", "60.45824773906696, 22.285528466310353"],
    #Helsnki
    ["https://unicafe.fi/restaurants/chemicum/", "A.I. Virtasen aukio 1, 00560 Helsinki", "60.20572481190547, 24.96392069506093", "UniCafe Chemicum"],
    ["https://unicafe.fi/restaurants/exactum/", "Pietari Kalmin katu 5, 00560 Helsinki", "60.20450719331679, 24.961861086408582", "UniCafe Exactum"],
    ["https://unicafe.fi/restaurants/physicum/", "Gustaf Hällströmin katu 2, 00560 Helsinki", "60.20511645372032, 24.963009544086383", "UniCafe Physicum"],
    ["https://unicafe.fi/restaurants/kaivopiha/", "Mannerheimintie 3, 00100 Helsinki", "60.16960597627828, 24.940867888117253", "UniCafe Kaivopiha"],
    ["https://unicafe.fi/restaurants/kaisa-talo/", "Fabianinkatu 30, 00100 Helsinki", "60.17131777321874, 24.947765157581355", "UniCafe Kaisa-talo"],
    ["https://unicafe.fi/restaurants/metsatalo/", "Fabianinkatu 39, 00170 Helsinki", "60.17260125539809, 24.949235857585762", "UniCafe Metsätalo"],
    ["https://unicafe.fi/restaurants/porthania/", "Yliopistonkatu 3, 00100 Helsinki", "60.170321056414565, 24.94858084224088", "UniCafe Porthania"],
    ["https://unicafe.fi/restaurants/soc-kom/", "Yrjö-Koskisen katu 3, 00170 Helsinki", "60.17320641687462, 24.952343738450306", "UniCafe Soc&Kom"],
    ["https://unicafe.fi/restaurants/meilahti/", "Haartmaninkatu 3, 00290 Helsinki", "60.19070110335342, 24.90894186434232", "UniCafe Meilahti"],
    ["https://unicafe.fi/restaurants/biokeskus/", "Viikinkaari 9, 00790 Helsinki", "60.227378610937976, 25.01390292873353", "UniCafe Biokeskus"],
    ["https://unicafe.fi/restaurants/biokeskus-3/", "Viikinkaari 5, 00790 Helsinki", "60.22621958727884, 25.016229664644577", "UniCafe Biokeskus 2"],
    ["https://unicafe.fi/restaurants/tahka/", "Koetilantie 7, 00790 Helsinki", "60.223061538508524, 25.01932126434445", "UniCafe Tähkä"],
    ["https://unicafe.fi/restaurants/olivia/", "Siltavuorenpenger 5A, 00170 Helsinki", "60.175614938807534, 24.953291693298688", "UniCafe Olivia"],
    ["https://unicafe.fi/restaurants/cafe-portaali/", "Vuorikatu 3, 00100 Helsinki", "60.170542170196086, 24.94781421358487", "UniCafe Portaali"],
    ["https://unicafe.fi/restaurants/cafe-portaali/", "Töölönkatu 37 A, 00260 Helsinki", "60.18218656211181, 24.92288104166995", "UniCafe Serpens"],
    ["https://unicafe.fi/restaurants/pesco-vege-topelias/", "Unioninkatu 38, 00170 Helsinki", "60.17192211505935, 24.949454301909583", "UniCafe Topelias"],
    ["https://unicafe.fi/restaurants/viikuna/", "Agnes Sjöbergin katu 2, 00710 Helsinki", "60.22944011633865, 25.021976162599984", "UniCafe Viikuna"],
    ["https://www.compass-group.fi/menuapi/feed/json?costNumber=3406&language=fi", "Arkadiankatu 22, 00100 Helsinki", "60.17131964229444, 24.924201079696136"],
    ["https://www.compass-group.fi/menuapi/feed/json?costNumber=3003&language=fi", "Jan-Magnus Janssonin aukio 1, 00560 Helsinki", "60.20170060198697, 24.965530093184235"],
    ["https://www.compass-group.fi/menuapi/feed/json?costNumber=3067&language=fi", "Haapaniemenkatu 6 00530 Helsinki", "60.181127710123306, 24.958868258869384"],
    ["https://www.compass-group.fi/menuapi/feed/json?costNumber=3100&language=fi", "Mannerheimintie 13 A 00100 Helsinki", "60.173583482495246, 24.934979873981117"]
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
