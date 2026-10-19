import { useRouter } from "expo-router";
import { StyleSheet, View } from "react-native";
import MapView, { Marker, PROVIDER_GOOGLE } from "react-native-maps";

export default function App() {
  const router = useRouter();
  return (
    <View style={styles.container}>
      <MapView
        style={styles.map}
        provider={PROVIDER_GOOGLE}
        initialRegion={{
          latitude: 62.2322,
          longitude: 25.7368,
          latitudeDelta: 0.05,
          longitudeDelta: 0.05,
        }}
      >
        <Marker
          coordinate={{ latitude: 62.2322, longitude:  25.7368}}
          title="Ravintola Piato"
          description="Tähän vaikka aukioloajat"
          onCalloutPress={() => 
            router.push({pathname: '/listpage', params: {open: "Ravintola Piato"}})
          }
        />
      </MapView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  map: { width: "100%", height: "100%" },
});