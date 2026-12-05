import { router } from 'expo-router';
import { useEffect, useState } from "react";
import { Modal, Platform, Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { distanceInKm, parseCoords } from "@/components/distance-calculator";
import useLocation from "@/components/location";

import KaupunkiValikko from "@/components/city-selection";
import { CollapsibleList } from "@/components/collapsible-list";
import { BottomTabInset, Spacing } from "@/constants/theme";

import { getAukiolot, getLounaat, getRavintolat } from "../../data/database";

import { InfoFooter } from "@/components/info";

import * as mod from "@/components/collapsible-list";
console.log(Object.keys(mod));

import { useLocalSearchParams } from "expo-router";

//import { Ionicons } from "@expo/vector-icons";

  function weekdayOf(pvm: string) {
  return new Date(pvm.slice(0, 10) + "T00:00:00Z").getUTCDay();
}


function parseHours(h?: string) {
  if (!h) return null;
  const m = h.match(/(\d{1,2})[.:](\d{2})\s*[–—-]\s*(\d{1,2})[.:](\d{2})/);
  if (!m) return null;
  const open = Number(m[1]) * 60 + Number(m[2]);
  let close = Number(m[3]) * 60 + Number(m[4]);
  if (close <= open) close += 24 * 60; // sulkeutuu yli keskiyön
  return { open, close };
}

function openStatus(h: string | undefined, nowMin: number) {
  const p = parseHours(h);
  if (!p) return { group: 2, key: 0 };
  if (nowMin >= p.open && nowMin < p.close) return { group: 0, key: -p.close };
  if (nowMin < p.open) return { group: 1, key: p.open };
  return { group: 2, key: 0 };
}

  type Jarjestys = "aakkos" | "kaanteinen" | "aukiolo" | "sijainti";

export default function ListPage() {

  const [ravintolat, setRavintolat] = useState<any[]>([]);

  const [haku, setHaku] = useState("");

  const { location } = useLocation();

  const [jarjestys, setJarjestys] = useState<Jarjestys>("aakkos");
  const [valikkoAuki, setValikkoAuki] = useState(false);

  function haeKaupunki(osoite: string): string {
  const osat = osoite.split(" ");
  return osat[osat.length - 1];
  }


  const [valittuKaupunki, setValittuKaupunki] = useState<string | null>(null);

  function handleValitseKaupunki(arvo: string | null) {
    setValittuKaupunki(arvo);
    router.setParams({ kaupunki: arvo || "" });
  }

  const suodatetut = ravintolat.filter((r) => {
      const vastaaHakua = r.RestaurantName.toLowerCase().includes(haku.trim().toLowerCase()) || r.osoite.toLowerCase().includes(haku.trim().toLowerCase());
      
      const kaupunki = haeKaupunki(r.osoite);

      const vastaaKaupunkia = !valittuKaupunki || kaupunki === valittuKaupunki;

      return vastaaHakua && vastaaKaupunkia;
    })
    .sort((a, b) => {

    const kaupunkiVertailu = haeKaupunki(a.osoite).localeCompare(
    haeKaupunki(b.osoite),
    "fi"
    );

    if (kaupunkiVertailu !== 0) return kaupunkiVertailu;

    if (jarjestys === "aakkos") {
      return a.RestaurantName.localeCompare(b.RestaurantName, "fi");
    }
    if (jarjestys === "kaanteinen") {
      return b.RestaurantName.localeCompare(a.RestaurantName, "fi");
    }
    if (jarjestys === "aukiolo") {
      const nowMin = new Date().getHours() * 60 + new Date().getMinutes();
      const sa = openStatus(a.OpeningHours, nowMin);
      const sb = openStatus(b.OpeningHours, nowMin);
      if (sa.group !== sb.group) return sa.group - sb.group;
      if (sa.key !== sb.key) return sa.key - sb.key;
      return a.RestaurantName.localeCompare(b.RestaurantName, "fi");
    }
    if (jarjestys === "sijainti") {
      const ca = parseCoords(a.koordinaatit);
      const cb = parseCoords(b.koordinaatit);
      
      if (location && ca && cb) {
        return distanceInKm(location, ca) - distanceInKm(location, cb);
      }
      if (ca && !cb) return -1; // ilman koordinaatteja loppuun
      if (!ca && cb) return 1;
      return a.RestaurantName.localeCompare(b.RestaurantName, "fi");
    }
    return 0;
  });
  
  const osiot = suodatetut.reduce<{ title: string; data: any[] }[]>((acc, r) => {
  const kaupunki = haeKaupunki(r.osoite);
  const viimeinen = acc[acc.length - 1];

  if (viimeinen && viimeinen.title === kaupunki) {
    viimeinen.data.push(r);
  } else {
    acc.push({ title: kaupunki, data: [r] });
  }
  return acc;
  }, []);

//console.log(osiot);

  const onAktiivinen = jarjestys !== "aakkos";


  
useEffect(() => {
  async function data() {
    try {
      //haetaan Ravintolat, aukiolot ja Lounaat databasesta.
      const [rows, aukiolot, lounaat] = await Promise.all([
        getRavintolat(),
        getAukiolot(),
        getLounaat(),
      ]);


      const today = new Date().getDay(); // today's weekday on the device

      // Tallennetaan tämän päivän aukioloajat ravintolan id:n perusteella.
      // Avaimena on ravintolan id ja arvona kyseisen päivän aukioloaika.
      const hoursById = new Map<number, string>();
      for (const a of aukiolot) {
        if (a.pvm && a.aukiolo && weekdayOf(a.pvm) === today) {
          hoursById.set(a.ravintola_id, a.aukiolo);
        }
      }

      // Map, jossa jokaisella ravintolalla on oma lounaslistansa.
      // Avaimena ravintolan id ja arvona kyseiseen ravintolaan kuuluvat lounaat.
      const lounaatById = new Map<number, any[]>();
      for (const l of lounaat as any[]) {
        const list = lounaatById.get(l.ravintola_id) ?? [];
         list.push(l);
         lounaatById.set(l.ravintola_id, list);
       }

      //Lisätään ravintolat listaan kullekkin ravintolalle lista sen lounaista (ei päiväerotteluja yms.)
      setRavintolat(
        (rows as any[]).map((r) => ({
          ...r,
          OpeningHours: hoursById.get(r.id), // undefined if none for today
          Lounaat: lounaatById.get(r.id) ?? [],
        })),
      );
      } catch (error) {
        console.error("Tietokantavirhe:", error);
      }
    }

    data();
  }, []);

  const safeAreaInsets = useSafeAreaInsets();
  const { open } = useLocalSearchParams<{ open?: string }>();
  
  useEffect(() => {
  if (open) setHaku("");
  }, [open]);
  
  const insets = {
    ...safeAreaInsets,
    bottom: safeAreaInsets.bottom + BottomTabInset + Spacing.three,
  };

   const searchPlatformStyle = { paddingTop: insets.top + 8 };

  const contentPlatformStyle = Platform.select({
    android: {
      //paddingTop: insets.top,
      paddingLeft: insets.left,
      paddingRight: insets.right,
      paddingBottom: insets.bottom,
    },
    web: {
      paddingTop: Spacing.six,
      paddingBottom: Spacing.four,
    },
  });

return (
  <View style={{ flex: 1 }}>
      <Modal
        visible={valikkoAuki}
        transparent
        animationType="fade"
        onRequestClose={() => setValikkoAuki(false)}
      >
        <Pressable style={styles.backdrop} onPress={() => setValikkoAuki(false)}>
          <View style={[styles.menu, { top: insets.top + 60 }]}>
            <Text style={styles.menuTitle}>Lajittele</Text>

            <Pressable
              style={styles.menuItem}
              onPress={() => {
                setJarjestys("aakkos");
                setValikkoAuki(false);
              }}
            >
              <Text style={styles.menuText}>Aakkosjärjestys (A–Ö)</Text>
              {jarjestys === "aakkos" && (
                <Text style={{ color: "#2f80ed", fontSize: 18 }}>✓</Text>
              )}
            </Pressable>
              <Pressable
                style={styles.menuItem}
                onPress={() => {
                  setJarjestys("kaanteinen");
                  setValikkoAuki(false);
                }}
              >
                <Text style={styles.menuText}>Käänteinen (Ö–A)</Text>
                {jarjestys === "kaanteinen" && (
                  <Text style={{ color: "#2f80ed", fontSize: 18 }}>✓</Text>
                )}
              </Pressable>
              <Pressable
                style={styles.menuItem}
                onPress={() => {
                  setJarjestys("aukiolo");
                  setValikkoAuki(false);
                }}
              >
                <Text style={styles.menuText}>Aukiolo</Text>
                {jarjestys === "aukiolo" && (
                  <Text style={{ color: "#2f80ed", fontSize: 18 }}>✓</Text>
                )}
              </Pressable>
              <Pressable
                style={styles.menuItem}
                onPress={() => {
                  setJarjestys("sijainti");
                  setValikkoAuki(false);
                }}
              >
                <Text style={styles.menuText}>Sijainti</Text>
                {jarjestys === "sijainti" && (
                  <Text style={{ color: "#2f80ed", fontSize: 18 }}>✓</Text>
                )}
              </Pressable>
          </View>
        </Pressable>
      </Modal>
    <View style={[styles.searchBox, searchPlatformStyle]}>
      <TextInput
        value={haku}
        onChangeText={setHaku}
        placeholder="Hae ravintolaa..."
        placeholderTextColor="#888"
        autoCorrect={false}
        autoCapitalize="none"
        spellCheck={false}
        clearButtonMode="while-editing"
        style={styles.searchInput}
      />
      <Pressable
        onPress={() => setValikkoAuki(true)}
        hitSlop={8}
        accessibilityRole="button"
        accessibilityLabel="Valitse lajittelu"
        style={[
          styles.filterButton,
          onAktiivinen && { borderColor: "#2f80ed", backgroundColor: "#e8f1fd" },
        ]}
      >
        <Text style={{ fontSize: 22, color: onAktiivinen ? "#2f80ed" : "#888" }}>
          ≡
        </Text>
      </Pressable>
      <KaupunkiValikko 
        valittuKaupunki={valittuKaupunki} 
        onValitseKaupunki={handleValitseKaupunki} 
      />
    </View>

    <CollapsibleList
      sections={osiot}
      openName={open}
      contentInset={insets}
      contentContainerStyle={[contentPlatformStyle, { padding: 16 }]}
      ListFooterComponent={<InfoFooter />}
    />
  </View>
);
}
const styles = StyleSheet.create({
  searchBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 16,
    paddingBottom: 8,
  },
  searchInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: "#888",
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 8,
    fontSize: 16,
    color: "#333",
  },
  filterButton: {
    width: 44,
    height: 44,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#888",
    alignItems: "center",
    justifyContent: "center",
  },
  backdrop: { flex: 1, backgroundColor: "rgba(0,0,0,0.25)" },
  menu: {
    position: "absolute",
    right: 16,
    minWidth: 220,
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 8,
    elevation: 6,
    shadowColor: "#000",
    shadowOpacity: 0.2,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
  },
  menuTitle: { fontWeight: "600", fontSize: 14, color: "#666", padding: 8 },
  menuItem: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 12,
  },
  menuText: { fontSize: 16, color: "#222" },
});
