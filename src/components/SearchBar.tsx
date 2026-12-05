import { useMemo, useState } from "react";
import {
  FlatList,
  Keyboard,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export type SearchItem = {
  key: string; 
  kind: "restaurant" | "city";
  name: string;
  subtitle?: string | null;
  latitude: number;
  longitude: number;
  zoom?: number; // Kaupungeille
  restaurantId?: number; // Kaupungeille
};

type Props = {
  items: SearchItem[];
  onSelectItem: (item: SearchItem) => void;
  placeholder?: string;
};

// Kirjaimet normalisoitu
const exact = (s: string) => s.normalize("NFC").toLowerCase();


const folded = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();

export default function SearchBar({
  items,
  onSelectItem,
  placeholder = "Hae ravintolaa tai kaupunkia",
}: Props) {
  const insets = useSafeAreaInsets();
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);

  const matches = useMemo(() => {
    const raw = query.trim();
    if (!raw) return [];

    const qExact = exact(raw);
    const qFolded = folded(raw);

    const scored = items
      .map((i) => {
        const text = `${i.name} ${i.subtitle ?? ""}`;
        let score: number;
        if (exact(text).includes(qExact)) score = 0;
        else if (folded(text).includes(qFolded)) score = 2;
        else return null;

        // Kaupunkeja priorisoidaan hakukyselyssä
        if (i.kind === "city" && folded(i.name).startsWith(qFolded)) score -= 0.5;
        return { i, score };
      })
      .filter(Boolean) as { i: SearchItem; score: number }[];

    return scored
      .sort((a, b) => a.score - b.score)
      .slice(0, 6)
      .map((s) => s.i);
  }, [query, items]);

  const select = (item: SearchItem) => {
    Keyboard.dismiss();
    setOpen(false);
    setQuery(item.name);
    onSelectItem(item);
  };

  const handleSubmit = () => {
    if (matches.length > 0) select(matches[0]); // Enter valitsee ylimmän vaihtoehdon
  };

  const noResults = open && query.trim().length > 0 && matches.length === 0;

  return (
    <View style={[styles.container, { top: insets.top + 12 }]}>
      <TextInput
        style={styles.input}
        placeholder={placeholder}
        value={query}
        onChangeText={(t) => {
          setQuery(t);
          setOpen(true);
        }}
        onFocus={() => setOpen(true)}
        onSubmitEditing={handleSubmit}
        returnKeyType="search"
        autoCorrect={false}
        clearButtonMode="while-editing"
      />

      {noResults && <Text style={styles.empty}>Ei tuloksia</Text>}

      {open && matches.length > 0 && (
        <FlatList
          keyboardShouldPersistTaps="handled"
          data={matches}
          keyExtractor={(i) => i.key}
          style={styles.list}
          renderItem={({ item }) => (
            <TouchableOpacity style={styles.row} onPress={() => select(item)}>
              <Text style={styles.name}>
                {item.kind === "city" ? "📍 " : "🍴 "}
                {item.name}
              </Text>
              <Text style={styles.sub}>
                {item.kind === "city" ? "Kaupunki" : item.subtitle ?? "Ravintola"}
              </Text>
            </TouchableOpacity>
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { position: "absolute", width: "90%", alignSelf: "center", zIndex: 1 },
  input: {
    height: 48,
    borderRadius: 10,
    paddingHorizontal: 16,
    fontSize: 16,
    backgroundColor: "#fff",
    elevation: 4,
  },
  empty: {
    marginTop: 6,
    padding: 12,
    borderRadius: 10,
    backgroundColor: "#fff",
    elevation: 4,
  },
  list: { backgroundColor: "#fff", borderRadius: 10, marginTop: 4, maxHeight: 280, elevation: 4 },
  row: { padding: 14, borderBottomWidth: StyleSheet.hairlineWidth, borderColor: "#ddd" },
  name: { fontSize: 16 },
  sub: { fontSize: 13, color: "#666", marginTop: 2 },
});