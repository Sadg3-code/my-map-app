import { useEffect, useState } from "react";
import { Platform, StyleSheet, TextInput, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { CollapsibleList } from "@/components/collapsible-list";
import { BottomTabInset, Spacing } from "@/constants/theme";

import { getAukiolot, getLounaat, getRavintolat } from "../../data/database";

import * as mod from "@/components/collapsible-list";
console.log(Object.keys(mod));

import { useLocalSearchParams } from "expo-router";


export default function ListPage() {
  /**type Ravintola = { 
    id: number;
    koordinaatit: string;
    osoite: string;
    nimi: string;
    url: string;
  };*/

  const [ravintolat, setRavintolat] = useState<any[]>([]);

  const [haku, setHaku] = useState("");

  const suodatetut = ravintolat.filter((r) =>
    r.RestaurantName.toLowerCase().includes(haku.trim().toLowerCase()),
);
  function weekdayOf(pvm: string) {
  return new Date(pvm.slice(0, 10) + "T00:00:00Z").getUTCDay();
}



  
useEffect(() => {
  async function data() {
    try {
      const [rows, aukiolot, lounaat] = await Promise.all([
        getRavintolat(),
        getAukiolot(),
        getLounaat(),
      ]);


      const today = new Date().getDay(); // today's weekday on the device


      // restaurant id -> opening hours for today's weekday
      const hoursById = new Map<number, string>();
      for (const a of aukiolot) {
        if (a.pvm && a.aukiolo && weekdayOf(a.pvm) === today) {
          hoursById.set(a.ravintola_id, a.aukiolo);
        }
      }

      const lounaatById = new Map<number, any[]>();
      for (const l of lounaat as any[]) {
        const list = lounaatById.get(l.ravintola_id) ?? [];
         list.push(l);
         lounaatById.set(l.ravintola_id, list);
       }


      setRavintolat(
        (rows as any[]).map((r) => ({
          ...r,
          OpeningHours: hoursById.get(r.id), // undefined if none for today
          Lounaat: lounaatById.get(r.id) ?? [],
        })),
      );


        //const lounaat = await getLounaat();


        //console.log("Tietokanta toimii");
        //console.log("Ravintoloita:", ravintolat.length);
        //console.log(ravintolat);


        //console.log("Lounaat listattuna: ", lounaat);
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
    </View>

    <CollapsibleList
      data={suodatetut}
      openName={open}
      contentInset={insets}
      contentContainerStyle={[contentPlatformStyle, { padding: 16 }]}
    />
  </View>
);
}
const styles = StyleSheet.create({
  searchBox: { paddingHorizontal: 16, paddingBottom: 8 },
  searchInput: {
    borderWidth: 1,
    borderColor: "#888",
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 8,
    fontSize: 16,
    color: "#888",
  },
});
