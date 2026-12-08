import * as SQLite from "expo-sqlite";
import varadata from "./data.json"; // mukana oleva varakopio, käytetään vain jos haku epäonnistuu eikä tietokannassa ole mitään

const DATA_URL =
  "https://raw.githubusercontent.com/Sadg3-code/my-map-app/main/data/data.json";

async function haeRavintolat() {
  const res = await fetch(DATA_URL);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const data = await res.json();
  if (!Array.isArray(data) || data.length === 0) throw new Error("Tyhjä data");
  return data;
}

//avataan teitokanta
const dbPromise = SQLite.openDatabaseAsync("database.db");

export async function initDatabase() {
  const db = await dbPromise;

  const cols = await db.getAllAsync("PRAGMA table_info(ravintolat)");
  const names = cols.map((c) => c.name);
  const stale =
    names.length > 0 &&
    !(names.includes("RestaurantName") && names.includes("RestaurantUrl"));

  if (stale) {
    // lounaat ensin, koska siinä on viiteavain ravintolat-tauluun
    await db.execAsync(`
      DROP TABLE IF EXISTS lounaat;
      DROP TABLE IF EXISTS ravintolat;
    `);
  }
  //luodaan ravintolat taulu jos sitä ei vielä ole
  await db.execAsync(`
        CREATE TABLE IF NOT EXISTS ravintolat (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        RestaurantName TEXT NOT NULL,
        osoite TEXT,
        RestaurantUrl TEXT,
        Latitude TEXT,
        Longitude TEXT
        );
    `);

  //luodaan lounaat taulu jos sitä ei vielä ole
  await db.execAsync(`
        CREATE TABLE IF NOT EXISTS lounaat (
        lounas_id INTEGER PRIMARY KEY AUTOINCREMENT,
        ravintola_id INTEGER,
        nimi TEXT,
        pvm TEXT,
        lounas TEXT,
        hinta REAL,
        aukiolo TEXT,
        FOREIGN KEY (ravintola_id) REFERENCES ravintolat(id)
        );
    `);

  const restaurantColumns = await db.getAllAsync("PRAGMA table_info(ravintolat)");
  const restaurantColumnNames = new Set(
    restaurantColumns.map((column) => column.name),
  );

  if (!restaurantColumnNames.has("Latitude")) {
    await db.execAsync("ALTER TABLE ravintolat ADD COLUMN Latitude TEXT");
  }
  if (!restaurantColumnNames.has("Longitude")) {
    await db.execAsync("ALTER TABLE ravintolat ADD COLUMN Longitude TEXT");
  }

  let ravintolat;
  try {
    ravintolat = await haeRavintolat();
  } catch (error) {
    console.warn("Datan haku epäonnistui:", error);
    const rivi = await db.getFirstAsync("SELECT COUNT(*) AS maara FROM ravintolat");
    if (rivi.maara > 0) return;   // vanha data säilyy
    ravintolat = varadata;        // ensimmäinen käynnistys ilman verkkoa
  }
  /**
   * Lisätään JSON tiedot SQLITE tietokantaan.
   */
  try {
  await db.withTransactionAsync(async () => {
    //poistetaan tietokannan taulujen sisältö jotta ei synny duplikaatteja kun päivitetään dataa
    await db.runAsync("DELETE FROM lounaat");
    await db.runAsync("DELETE FROM ravintolat");

    //lisätään kukin ravintola erikseen. Tiedot: ravintolan nimi, Ravintolan osoite, Ravintolan oma Url osoite, ja sen koordinaatit
    for (const ravintola of ravintolat) {
      //tallennetaan luotu alkio result muuttujaan jotta voidaan ottaa ravintolan uniikki id talteen luonaiden tietokantaan
      //sqlitessä siis voi näköjään tehdä itestään uniikit id:t alkioille.
      const result = await db.runAsync(
        `INSERT OR REPLACE INTO ravintolat
                (RestaurantName, osoite, RestaurantUrl, Latitude, Longitude)
                VALUES (?, ?, ?, ?, ?)`,
        ravintola.RestaurantName,
        ravintola.osoite ?? null,
        ravintola.RestaurantUrl ?? null,
        ravintola.Latitude ?? null,
        ravintola.Longitude ?? null,
      );

      //haetaan juuri tehdyn ravintolan id
      const ravintolaId = result.lastInsertRowId;

      //käydään jokaisen ravintolan alla olevat päiväkohtaiset ruokat läpi
      for (const paiva of ravintola.MenusForDays ?? []) {
        for (const ruoka of paiva.SetMenus) {
          //haetaan ruokan nimi, hinta ja lounas
          // ?? null, koska ruokan nimi, hinta ja lounas ovat voi olla tyhjiä
          const nimi = ruoka.Name ?? null;
          const hinta = ruoka.Price ?? null;

          //ruoka.Components on lista JSON tietokannassa joten tehdään siitä tässävaiheessa vain yksi merkkijono jotta saadaan laitettua se tietokantaan
          const lounas = ruoka.Components?.join(", ") ?? null;

          await db.runAsync(
            `INSERT INTO lounaat
                    (ravintola_id, nimi, pvm, lounas, hinta, aukiolo)
                    VALUES (?, ?, ?, ?, ?, ?)`,
            ravintolaId,
            nimi,
            paiva.Date ?? null,
            lounas,
            hinta,
            paiva.LunchTime ?? null,
          );
        }
      }
    }
  });
  } catch (error) {
    console.error("Transaktio epäonnistui:", error);
  }
}

export async function getRavintolat() {
  const db = await dbPromise;

  return db.getAllAsync("SELECT * FROM ravintolat ORDER BY RestaurantName ASC");
}

/**
 * palauttaa kaikki listassa olevat lounaat. voidaan identifioida ravaintolan id:n avulla.
 * esimerkkidata (listan yksi alkio):
 * {"aukiolo": "10:45–16:00",
 *  "hinta": null,
 *  "lounas": "Liha-makaronilaatikkoa (G, M) (M, G, KELA), Igorin kanaa (maidoton) (M, G, KELA)",
 *  "lounas_id": 39,
 *  "nimi": "Gluteeniton lounas 1",
 *  "pvm": "2026-10-14T00:00:00+00:00",
 *  "ravintola_id": 2,
 *  "ravintolan_nimi": "Ravintola Ilokivi"
 * }
 */
export async function getLounaat() {
  const db = await dbPromise;

  return db.getAllAsync(`SELECT * FROM lounaat`);
}

/**
 * kaikki aukiolot
 * DISTRINCT poistaa kaikki duplikaatit, 
 * eli jos on samana päivänä monta lounasta niin ei palauteta jokaisen luonaan aukioloaikaa, koska ne on samat.
 * @returns 
 */
export async function getAukiolot() {
  const db = await dbPromise;
   return db.getAllAsync(`
    SELECT DISTINCT ravintola_id, pvm, aukiolo
    FROM lounaat
    WHERE aukiolo IS NOT NULL
   `);
}

/**
KÄYTTÖ:

//importataan data tiedostosta
import { getLounaat, getRavintolat, initDatabase } from "../../data/database"; //polku pitää vaihtaa oikeaksi!!!

export default function DataBaseTesti() {
  useEffect(() => {
    async function testi() { //async funktio, jotta voidaan käyttää await 
      try { //try catch, jotta sain virheet näkymään
        await initDatabase();

        const ravintolat = await getRavintolat();
        const lounaat = await getLounaat();

        console.log("Tietokanta toimii");
        console.log("Ravintoloita:", ravintolat.length);
        console.log(ravintolat);

        console.log("Lounaat listattuna: ", lounaat);
      } catch (error) {
        console.error("Tietokantavirhe:", error);
      }
    }

    testi();
  }, []); // [] tarkoittaa, että useEffect:n sisällä suoritetaan vain ensimmäisen renderöinnin jälkeen eikä uudestaan

  return (
    <View>
    </View>
  );
}

 */
