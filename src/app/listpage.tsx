import { Platform } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { CollapsibleList } from "@/components/collapsible-list";
import { BottomTabInset, Spacing } from "@/constants/theme";
import { useEffect } from "react";

import * as mod from "@/components/collapsible-list";
console.log(Object.keys(mod));

import { useLocalSearchParams } from "expo-router";

import { getLounaat, getRavintolat, initDatabase } from "../../data/database";

export default function ListPage() {
  let ravintolat;
  let lounaat;
  useEffect(() => {
    async function alusta() { //async funktio, jotta voidaan käyttää await 
      try { //try catch, jotta sain virheet näkymään
        await initDatabase();

        ravintolat = await getRavintolat();
        lounaat = await getLounaat();

        console.log("Tietokanta toimii");
        console.log("Ravintoloita:", ravintolat.length);
        console.log(ravintolat);

        console.log("Lounaat listattuna: ", lounaat);
      } catch (error) {
        console.error("Tietokantavirhe:", error);
      }
    }

    alusta();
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