import { useRouter } from "expo-router";
import { StyleSheet, View } from "react-native";
import MapView, { Marker, PROVIDER_GOOGLE } from "react-native-maps";

import { useEffect, useState, useRef } from "react";
import { getRavintolat } from "../../data/database";
import useLocation from "../components/location";
import SearchBar, { SearchPlace } from "../components/SearchBar";

export default function App() {
  const [ravintolat, setRavintolat] = useState<any[]>([]);
  const [searchMarker, setSearchMarker] = useState<SearchPlace | null>(null);
  const { location } = useLocation();
  const mapRef = useRef<MapView>(null);
  const router = useRouter();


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

  const handleSelectPlace = (place: SearchPlace) => {
    mapRef.current?.animateToRegion(
      {
        latitude: place.latitude,
        longitude: place.longitude,
        latitudeDelta: place.delta,
        longitudeDelta: place.delta,
      },
      800
    );
  };

  return (
    <View style={styles.container}>
      <MapView
        ref={mapRef}
        style={styles.map}
        provider={PROVIDER_GOOGLE}
        initialRegion={{
          latitude: location?.latitude || 62.2322,
          longitude: location?.longitude || 25.7368,
          latitudeDelta: 0.05,
          longitudeDelta: 0.05,
        }}
      >
        {location && (
          <Marker
            title="olet tässä"
            coordinate={{ latitude: location.latitude, longitude: location.longitude }}
            pinColor="blue"
          />
        )}

        {ravintolat.map((ravintola) => {
          const [lat, lng] = String(ravintola.koordinaatit).split(",").map(parseFloat);
          if (isNaN(lat) || isNaN(lng)) return null;
          return (
            <Marker
              key={ravintola.id}
              coordinate={{ latitude: lat, longitude: lng }}
              title={ravintola.RestaurantName}
              description={ravintola.osoite}
              onCalloutPress={() =>
                router.push({
                  pathname: "/listpage",
                  params: { open: ravintola.RestaurantName },
                })
              }
            />
          );
        })}
      </MapView>

      <SearchBar onSelectPlace={handleSelectPlace} biasLocation={location} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  map: { width: "100%", height: "100%" },
});