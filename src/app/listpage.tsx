import { Platform, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Collapsible } from "@/components/ui/collapsible";
import { BottomTabInset, Spacing } from "@/constants/theme";
import items from "../../data/data.json";

export default function ListPage() {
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
        {items.map((item) => (
          <Collapsible title={item.RestaurantName}>
            <Text>{item.RestaurantUrl}</Text>
          </Collapsible>
        ))}
      </View>
    </ScrollView>
  );
}
