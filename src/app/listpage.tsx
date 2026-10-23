import { useEffect, useState } from "react";
import { Platform, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Collapsible } from "@/components/ui/collapsible";
import { BottomTabInset, Spacing } from "@/constants/theme";

import * as mod from "@/components/collapsible-list";
console.log(Object.keys(mod));


import { getLounaat, getRavintolat, initDatabase } from "../../data/database";

export default function ListPage() {
  type Ravintola = {
    id: number;
    koordinaatit: string;
    osoite: string;
    nimi: string;
    url: string;
  };

  const [ravintolat, setRavintolat] = useState<Ravintola[]>([]);

  useEffect(() => {
    async function data() {
      //async funktio, jotta voidaan käyttää await
      try {
        //try catch, jotta sain virheet näkymään
        await initDatabase();

        const ravintolat = await getRavintolat();
        setRavintolat(ravintolat);

        const lounaat = await getLounaat();

        console.log("Tietokanta toimii");
        console.log("Ravintoloita:", ravintolat.length);
        console.log(ravintolat);

        console.log("Lounaat listattuna: ", lounaat);
      } catch (error) {
        console.error("Tietokantavirhe:", error);
      }
    }

    data();
  }, []);

  const safeAreaInsets = useSafeAreaInsets();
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
    <ScrollView
      contentInset={insets}
      contentContainerStyle={[contentPlatformStyle, { padding: 16 }]}
    >
      <View>
        {ravintolat.map((item) => (
          <Collapsible title={item.nimi}>
            <Text>{item.url}</Text>
            <Text>{item.osoite}</Text>
            <Text>{item.koordinaatit}</Text>
          </Collapsible>
        ))}
      </View>
    </ScrollView>
  );
}
