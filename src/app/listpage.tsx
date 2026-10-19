import { Platform } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { CollapsibleList } from "@/components/collapsible-list";
import { BottomTabInset, Spacing } from "@/constants/theme";
import items from "../../data/data.json";

import * as mod from "@/components/collapsible-list";
console.log(Object.keys(mod));

import { useLocalSearchParams } from "expo-router";


export default function ListPage() {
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
      data={items}
      openName={open}
      contentInset={insets}
      contentContainerStyle={[contentPlatformStyle, { padding: 16 }]}
    />
  );
}