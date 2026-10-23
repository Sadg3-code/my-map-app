import { useEffect, useState } from "react";
import { Platform } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { CollapsibleList } from "@/components/collapsible-list";
import { BottomTabInset, Spacing } from "@/constants/theme";

<<<<<<< HEAD
import * as mod from "@/components/collapsible-list";
console.log(Object.keys(mod));


import { getLounaat, getRavintolat, initDatabase } from "../../data/database";
=======
import { getRavintolat, initDatabase } from "../../data/database";

import * as mod from "@/components/collapsible-list";
console.log(Object.keys(mod));

import { useLocalSearchParams } from "expo-router";
>>>>>>> d369961a64724458e100e1462d0ca923218e061c

export default function ListPage() {
  /**type Ravintola = {
    id: number;
    koordinaatit: string;
    osoite: string;
    nimi: string;
    url: string;
  };*/

  const [ravintolat, setRavintolat] = useState<any[]>([]);

  useEffect(() => {
    async function data() {
      //async funktio, jotta voidaan käyttää await
      try {
        //try catch, jotta sain virheet näkymään
        await initDatabase();

        const ravintolat = await getRavintolat();
        setRavintolat(ravintolat);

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
