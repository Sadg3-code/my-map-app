import { useState } from "react";
import {
    FlatList,
    FlatListProps,
    Linking,
    Pressable,
    StyleSheet,
    View,
} from "react-native";

import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { Spacing } from "@/constants/theme";

export type Restaurant = {
  RestaurantName: string;
  RestaurantUrl: string;
  OpeningHours?: string; 
};

// Placeholder 
const PLACEHOLDER_HOURS = "10.00–14.00";

type RowProps = {
  item: Restaurant;
  expanded: boolean;
  onToggle: () => void;
};

function RestaurantRow({ item, expanded, onToggle }: RowProps) {
   return (
  
    <ThemedView style={styles.row}>
      <Pressable
        onPress={onToggle}
        accessibilityRole="button"
        accessibilityState={{ expanded }}
        style={styles.header}
      >
        <View style={styles.headerText}>
          <ThemedText style={styles.name}>{item.RestaurantName}</ThemedText>
          <ThemedText style={styles.hours}>
            Open {item.OpeningHours ?? PLACEHOLDER_HOURS}
          </ThemedText>
        </View>
        <ThemedText style={styles.chevron}>{expanded ? "▾" : "▸"}</ThemedText>
      </Pressable>

      {expanded && (
        <Pressable
          onPress={() => Linking.openURL(item.RestaurantUrl)}
          style={styles.details}
        >
          <ThemedText style={styles.link}>{item.RestaurantUrl}</ThemedText>
        </Pressable>
      )}
    </ThemedView>
  );
}

type Props = Omit<
  FlatListProps<Restaurant>,
  "renderItem" | "keyExtractor"
>;

const getKey = (item: Restaurant) => item.RestaurantUrl ?? item.RestaurantName;

export function CollapsibleList(props: Props) {
    const [expandedKey, setExpandedKey] = useState<string | null>(null);
    
  return (
    <FlatList
      ItemSeparatorComponent={() => <View style={styles.separator} />}
      keyExtractor={getKey}
      extraData={expandedKey}
      renderItem={({ item }) => {
        const key = getKey(item);
        return (
          <RestaurantRow
           item={item}
           expanded={expandedKey === key}
            onToggle={() =>
              setExpandedKey((current) => (current === key ? null : key))
            }
          />
        );
      }}
      {...props}
    />
  );
}

const styles = StyleSheet.create({
  row: {
    borderRadius: 12,
    padding: Spacing.three,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  headerText: { flex: 1, gap: 2 },
  name: { fontSize: 16, fontWeight: "600" },
  hours: { fontSize: 14, opacity: 0.6 },
  chevron: { fontSize: 18, marginLeft: Spacing.two },
  details: { marginTop: Spacing.two },
  link: { textDecorationLine: "underline" },
  separator: { height: Spacing.two },
});
