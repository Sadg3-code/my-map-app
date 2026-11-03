import { useEffect, useState } from "react";
import { Platform } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { CollapsibleList } from "@/components/collapsible-list";
import { BottomTabInset, Spacing } from "@/constants/theme";

import { getAukiolot, getLounaat, getRavintolat } from "../../data/database";

import * as mod from "@/components/collapsible-list";
console.log(Object.keys(mod));

import { useLocalSearchParams } from "expo-router";

export default function ListPage() {

  const [ravintolat, setRavintolat] = useState<any[]>([]);

  function weekdayOf(pvm: string) {
  return new Date(pvm.slice(0, 10) + "T00:00:00Z").getUTCDay();
}



  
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
  const insets = {
    ...safeAreaInsets,
    bottom: safeAreaInsets.bottom + BottomTabInset + Spacing.three,
  };
  const contentPlatformStyle = Platform.select({
    android: {
      paddingTop: insets.top,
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
    <CollapsibleList
      data={ravintolat}
      openName={open}
      contentInset={insets}
      contentContainerStyle={[contentPlatformStyle, { padding: 16 }]}
    />
  );
}
