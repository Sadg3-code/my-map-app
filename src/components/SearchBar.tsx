import * as Location from "expo-location";
import { useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Keyboard,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export type SearchPlace = {
  latitude: number;
  longitude: number;
  label: string;
  delta: number; // suggested zoom: smaller = closer
};

type Props = {
  onSelectPlace: (place: SearchPlace) => void;
  biasLocation?: { latitude: number; longitude: number } | null;
  placeholder?: string;
};

const formatPlace = (p?: Location.LocationGeocodedAddress) =>
  p ? [p.name, p.city || p.subregion, p.region, p.country].filter(Boolean).join(", ") : null;

export default function SearchBar({
  onSelectPlace,
  biasLocation,
  placeholder = "Hae kaupunkia tai paikkaa",
}: Props) {
  const insets = useSafeAreaInsets();
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchPlace[]>([]);
  const [searching, setSearching] = useState(false);
  const [error, setError] = useState("");

  // Addresses (contain a number) zoom closer than cities
  const zoomFor = (q: string) => (/\d/.test(q) ? 0.01 : 0.15);

  const systemSearch = async (q: string): Promise<SearchPlace[]> => {
    const hits = await Location.geocodeAsync(q);
    return Promise.all(
      hits.slice(0, 5).map(async (h) => {
        let label = q;
        try {
          const [p] = await Location.reverseGeocodeAsync({
            latitude: h.latitude,
            longitude: h.longitude,
          });
          label = formatPlace(p) || q;
        } catch {}
        return { latitude: h.latitude, longitude: h.longitude, label, delta: zoomFor(q) };
      })
    );
  };

    // Fallback for devices where the system geocoder fails
  const photonSearch = async (q: string): Promise<SearchPlace[]> => {
    const bias = biasLocation
      ? `&lat=${biasLocation.latitude}&lon=${biasLocation.longitude}`
      : "";
    const res = await fetch(
      `https://photon.komoot.io/api/?q=${encodeURIComponent(q)}&limit=5${bias}`
    );
    const json = await res.json();
    return (json.features ?? []).map((f: any) => {
      const [lng, lat] = f.geometry.coordinates; // GeoJSON order is [lng, lat]
      const p = f.properties;
      return {
        latitude: lat,
        longitude: lng,
        label: [p.name, p.city, p.state, p.country].filter(Boolean).join(", "),
        delta: zoomFor(q),
      };
    });
  };

  const select = (place: SearchPlace) => {
    Keyboard.dismiss();
    setResults([]);
    onSelectPlace(place);
  };

  const handleSearch = async () => {
    const q = query.trim();
    if (!q) return;

    Keyboard.dismiss();
    setError("");
    setResults([]);
    setSearching(true);

    try {
      let places: SearchPlace[] = [];
      try {
        places = await systemSearch(q);
      } catch {
        // system geocoder unavailable, fall through to Photon
      }
      if (places.length === 0) {
        places = await photonSearch(q);
      }

      if (places.length === 0) setError("Ei tuloksia");
      else if (places.length === 1) select(places[0]);
      else setResults(places);
    } catch {
      setError("Haku epäonnistui, tarkista verkkoyhteys");
    } finally {
      setSearching(false);
    }
  };

  return (
    <View style={[styles.container, { top: insets.top + 12 }]}>
      <View style={styles.inputRow}>
        <TextInput
          style={styles.input}
          placeholder={placeholder}
          value={query}
          onChangeText={setQuery}
          onSubmitEditing={handleSearch}
          returnKeyType="search"
          autoCorrect={false}
        />
        {searching && <ActivityIndicator style={styles.spinner} />}
      </View>

      {!!error && <Text style={styles.error}>{error}</Text>}

      {results.length > 0 && (
        <FlatList
          keyboardShouldPersistTaps="handled"
          data={results}
          keyExtractor={(_, i) => String(i)}
          style={styles.list}
          renderItem={({ item }) => (
            <TouchableOpacity style={styles.row} onPress={() => select(item)}>
              <Text>{item.label}</Text>
            </TouchableOpacity>
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { position: "absolute", width: "90%", alignSelf: "center", zIndex: 1 },
  inputRow: { justifyContent: "center" },
  input: {
    height: 48,
    borderRadius: 10,
    paddingHorizontal: 16,
    paddingRight: 44,
    fontSize: 16,
    backgroundColor: "#fff",
    elevation: 4,
  },
  spinner: { position: "absolute", right: 14 },
  error: { marginTop: 6, color: "#fff", backgroundColor: "#c0392b", padding: 8, borderRadius: 8 },
  list: { backgroundColor: "#fff", borderRadius: 10, marginTop: 4, maxHeight: 260, elevation: 4 },
  row: { padding: 14, borderBottomWidth: StyleSheet.hairlineWidth, borderColor: "#ddd" },
});