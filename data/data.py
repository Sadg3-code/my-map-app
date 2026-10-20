import requests
import json

urls = [
    "https://www.semma.fi/menuapi/feed/json?costNumber=1408&language=fi",
    "https://www.semma.fi/menuapi/feed/json?costNumber=1419&language=fi",
    "https://www.semma.fi/menuapi/feed/json?costNumber=1405&language=fi",
    "https://www.semma.fi/menuapi/feed/json?costNumber=1413&language=fi",
    "https://www.semma.fi/menuapi/feed/json?costNumber=1404&language=fi",
    "https://www.semma.fi/menuapi/feed/json?costNumber=1401&language=fi",
    "https://www.semma.fi/menuapi/feed/json?costNumber=1414&language=fi",
    "https://www.semma.fi/menuapi/feed/json?costNumber=140301&language=fi",
    "https://www.semma.fi/menuapi/feed/json?costNumber=1403&language=fi",
    "https://www.semma.fi/menuapi/feed/json?costNumber=1416&language=fi",
    "https://www.semma.fi/menuapi/feed/json?costNumber=1411&language=fi",
    "https://www.compass-group.fi/menuapi/feed/json?costNumber=0301&language=fi",
    "https://www.compass-group.fi/menuapi/feed/json?costNumber=0301&language=fi",
    "https://www.compass-group.fi/menuapi/feed/json?costNumber=3081&language=fi"
]

all_data = []

for url in urls:
    try:
        response = requests.get(url)
        response.raise_for_status()

        data = response.json()

        # Jos sivu palauttaa listan lisätään myös kullekin listalle oma id
        if isinstance(data, list):
            all_data.extend(data)
        else:
            all_data.append(data)

        print(f"Haettu: {url}")

    except Exception as e:
        print(f"Virhe: {url} -> {e}")


with open("combined.json", "w", encoding="utf-8") as file:
    json.dump(all_data, file, ensure_ascii=False, indent=4)

print("combined.json luotu!")
