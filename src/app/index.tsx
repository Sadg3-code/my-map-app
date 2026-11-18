import { useRouter } from "expo-router";
import { StyleSheet, View } from "react-native";
import MapView, { Marker, PROVIDER_GOOGLE } from "react-native-maps";

import { useEffect, useState } from "react";
import { getRavintolat } from "../../data/database";
import useLocation from "../components/location";

export default function App() {
  const [ravintolat, setRavintolat] = useState<any[]>([]);
  const { location } = useLocation();

    useEffect(() => {
      async function data() {
        //async funktio, jotta voidaan käyttää await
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
            coordinate={{ longitude: location?.longitude  || 62.244810, latitude: location?.latitude || 62.2322 }}
            pinColor="blue"
          />
        {ravintolat.map((ravintola) => (
          <Marker
            key={ravintola.id}
            coordinate={{ latitude: parseFloat(ravintola.koordinaatit.split(',')[0]), longitude: parseFloat(ravintola.koordinaatit.split(',')[1]) }}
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