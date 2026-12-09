## Opiskelijaravintolasovellus
## TÄRKEÄÄ

Ruokalistat ja aukioloajat: Semma Oy, Compass Group Finland (Food & Co) ja Unica Oy

Tämän on prototyyppisovellus. Ei kaupalliseen käyttöön.

Sovellus käyttää sivujen tuottamia json tiedostoja datan keräämiseksi. Jos tiedostoa ei ole saatavilla, niin linkitämme kartalla olevan ravintolan suoraan ravintolan omille verkkosivuille, josta käyttäjä voi katsoa ruokalistan ja aukioloajat.

## Lisäohjeita:

Tehkää .env tiedosto my-map-app kansioon ja lisätkää sen sisällöksi: Kysy Jonathanilta API avainta jos päässyt poistumaan

Sitten ajakaa alla olevat komennot bashissa:

```bash
npm install
```

Ja sen lisäksi android emulaattoria käyttäessä:

```bash
npx expo run:android
```

Databasen toimintaan tarvitsee ajaa:

```bash
npx expo install expo-sqlite
```

Sijaintitoimintoa varten tarvitaan:

```bash
npx expo install expo-location
```


## Miten saan sovelluksen puhelimelle? (Vain android)
Mene kloonatun repon juureen ja kirjoita seuraavat komennot:
```bash
cd android
./gradlew assembleRelease
```

APK tiedosto löytyy polusta android/app/build/outputs/apk/release/app-release.ap
