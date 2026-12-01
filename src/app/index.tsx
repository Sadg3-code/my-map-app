import { useFocusEffect, useGlobalSearchParams, useRouter } from "expo-router";
import { StyleSheet, View } from "react-native";
import MapView, { Marker, PROVIDER_GOOGLE } from "react-native-maps";

import { useCallback, useEffect, useState } from "react";
import { getRavintolat } from "../../data/database";
import useLocation from "../components/location";

export default function App() {
  const [ravintolat, setRavintolat] = useState<any[]>([]);
  const { location } = useLocation();
  const { kaupunki } = useGlobalSearchParams<{ kaupunki?: string }>();
  const [ tallennettuHaku, setTallennettuHaku ] = useState("");

  //kun vaihdetaan sivua haku on ihan pienen hetken se arvo mikä saadaan listpagesta
  //siks tallennetaan se tallennettuHakuun. 
  // useFocusEffect ajetaan kun sivu tulee aktiiviseksi
  useFocusEffect(
    useCallback(() => {
      if (kaupunki !== undefined) {
        console.log("Sivulle tultiin, kaupunki on:", kaupunki);
        setTallennettuHaku(kaupunki);
      }
    }, [kaupunki])
  );
  
  useEffect(() => {
    async function data() {
      try {
        const ravintolat = await getRavintolat();
        setRavintolat(ravintolat);
      } catch (error) {
        console.error("Tietokantavirhe:", error);
      }
    }
  
    data();
  }, []);


  const router = useRouter();
  return (
    <View style={styles.container}>
      <MapView
        style={styles.map}
        provider={PROVIDER_GOOGLE}
        initialRegion={{
          latitude: location?.latitude || 62.2322,
          longitude: location?.longitude || 25.7368,
          latitudeDelta: 0.05,
          longitudeDelta: 0.05,
        }}
      >
        <Marker
            title="olet tässä"
            coordinate={{ longitude: location?.longitude  || 25.7368, latitude: location?.latitude || 62.2322 }}
            pinColor="blue"
          />
        {ravintolat.map((ravintola) => (
          <Marker
            key={ravintola.id}
            coordinate={{ latitude: parseFloat(ravintola.Latitude), longitude: parseFloat(ravintola.Longitude) }}
            title={ravintola.RestaurantName}
            description={ravintola.osoite}
            onCalloutPress={() => 
              router.push({pathname: '/listpage', params: {open: ravintola.RestaurantName}})
            }
          />
        ))}
      </MapView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  map: { width: "100%", height: "100%" },
});