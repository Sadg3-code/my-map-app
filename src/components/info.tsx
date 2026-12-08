import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

export function InfoFooter() {
  const [auki, setAuki] = useState(false);

  return (
    <View style={styles.box}>
      <Pressable
        onPress={() => setAuki((v) => !v)}
        accessibilityRole="button"
        accessibilityState={{ expanded: auki }}
      >
        <Text style={styles.toggle}>Tietoja {auki ? "▾" : "▸"}</Text>
      </Pressable>

      {auki && (
        <View style={styles.content}>
          <Text style={styles.text}>
            Ruokalistat ja aukioloajat: Semma Oy, Compass Group Finland (Food & Co) ja Unica Oy
          </Text>
          <Text style={styles.text}>
            Ei kaupalliseen käyttöön
          </Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  box: { marginTop: 16, alignItems: "center" },
  toggle: { fontSize: 14, color: "#666", padding: 8 },
  content: { gap: 8, paddingHorizontal: 8, paddingBottom: 8 },
  text: { fontSize: 14, color: "#444", lineHeight: 20 },
  link: { color: "#2f80ed", textDecorationLine: "underline" },
});