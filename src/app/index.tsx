import { useFocusEffect, useGlobalSearchParams, useRouter } from "expo-router";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Image, StyleSheet, View } from "react-native";
import MapView, { Marker, PROVIDER_GOOGLE } from "react-native-maps";

import { getRavintolat } from "../../data/database";
import { CITIES } from "../../data/kaupungit";
import { hidePoiStyle } from "../../data/mapstyle";
import SearchBar, { SearchItem } from "../components/SearchBar";
import useLocation from "../components/location";

export default function App() {
  const [ravintolat, setRavintolat] = useState<any[]>([]);
  const { location } = useLocation();
  const { kaupunki } = useGlobalSearchParams<{ kaupunki?: string }>();
  const [ tallennettuHaku, setTallennettuHaku ] = useState("");
  const mapRef = useRef<MapView>(null);
  const markerRefs = useRef<Record<number, any>>({});
  const router = useRouter();

  //kun vaihdetaan sivua haku on ihan pienen hetken se arvo mikä saadaan listpagesta
  //siks tallennetaan se tallennettuHakuun. 
  // useFocusEffect ajetaan kun sivu tulee aktiiviseksi
  useFocusEffect(
    useCallback(() => {
      if (kaupunki !== undefined) {
        setTallennettuHaku(kaupunki);
        selectCityByName(kaupunki);
      }
    }, [kaupunki])
  );

  useEffect(() => {
    async function data() {
      try {
        setRavintolat(await getRavintolat());
      } catch (error) {
        console.error("Tietokantavirhe:", error);
      }
    }
    data();
  }, []);


  const selectCityByName = (name: string) => {
    const city = CITIES.find((c) => c.name === name);
    if (!city) return; // not found
    handleSelectItem(toCityItem(city));
  };

  const toCityItem = (c: (typeof CITIES)[number]): SearchItem => ({
    key: `c-${c.name}`,
    kind: "city",
    name: c.name,
    latitude: c.latitude,
    longitude: c.longitude,
    zoom: c.zoom,
  });
 
  // Parsetaan koordinaatit ja filtteröidään ei validit ravintolat haun perusteella
  const mapped = useMemo(
    () =>
      ravintolat.flatMap((r) => {
        const lat = parseFloat(String(r.Latitude).replace(",", "."));
        const lng = parseFloat(String(r.Longitude).replace(",", "."));
        if (isNaN(lat) || isNaN(lng)) return [];
        return [{ ...r, latitude: lat, longitude: lng }];
      }),
    [ravintolat]
  );

  const searchItems: SearchItem[] = useMemo(
    () => [
      ...CITIES.map((c): SearchItem => ({
        key: `c-${c.name}`,
        kind: "city",
        name: c.name,
        latitude: c.latitude,
        longitude: c.longitude,
        zoom: c.zoom,
      })),
      ...mapped.map((r): SearchItem => ({
        key: `r-${r.id}`,
        kind: "restaurant",
        name: r.RestaurantName,
        subtitle: r.osoite,
        latitude: r.latitude,
        longitude: r.longitude,
        restaurantId: r.id,
      })),
    ],
    [mapped]
  );

  const handleSelectItem = (item: SearchItem) => {
    // Wait for the keyboard to close, otherwise Android can cancel the animation
    setTimeout(() => {
      mapRef.current?.animateCamera(
        {
          center: { latitude: item.latitude, longitude: item.longitude },
          zoom: item.kind === "city" ? item.zoom ?? 12 : 16,
        },
        { duration: 800 }
      );

      // Only restaurants have a callout to open
      if (item.kind === "restaurant" && item.restaurantId != null) {
        setTimeout(() => markerRefs.current[item.restaurantId!]?.showCallout(), 900);
      }
    }, 300);
  };


  return (
    <View style={styles.container}>
      <MapView
        ref={mapRef}
        style={styles.map}
        provider={PROVIDER_GOOGLE}
        customMapStyle={hidePoiStyle}
        showsUserLocation={!!location}
        initialRegion={{
          latitude: location?.latitude || 62.2322,
          longitude: location?.longitude || 25.7368,
          latitudeDelta: 0.05,
          longitudeDelta: 0.05,
        }}
      >
        {mapped.map((r) => (
          <Marker
            key={r.id}
            ref={(m) => {
              markerRefs.current[r.id] = m;
            }}
            coordinate={{ latitude: r.latitude, longitude: r.longitude }}
            title={r.RestaurantName}
            description={r.osoite}
            onCalloutPress={() =>
              router.push({ pathname: "/listpage", params: { open: r.RestaurantName } })
            }
          >
            <Image
              source={require("../../assets/images/food-restaurant-icon96px.png")}
              style={styles.markerImage}
            />
          </Marker>
        ))}
      </MapView>

      <SearchBar items={searchItems} onSelectItem={handleSelectItem} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  map: { width: "100%", height: "100%" },
  markerImage: { width: 32, height: 32 }
});