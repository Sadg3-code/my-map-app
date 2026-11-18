import { Coords, distanceInKm, formatDistance, parseCoords } from "@/components/distance-calculator";
import useLocation from "@/components/location";
import { RestaurantMenu } from "@/components/restaurant-menu";
import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { Spacing } from "@/constants/theme";
import { useRouter } from "expo-router";
import { useEffect, useRef, useState } from "react";
import {
  FlatList,
  FlatListProps,
  Linking,
  Pressable,
  StyleSheet,
  View,
} from "react-native";

export type Restaurant = {
  RestaurantName: string;
  RestaurantUrl: string;
  OpeningHours?: string; 
  Lounaat?: any[];
  koordinaatit?: string;
};



const router = useRouter();
const { location: userLocation, error } = useLocation();
console.log("LIST hook:", userLocation, error);

type RowProps = {
  item: Restaurant;
  expanded: boolean;
  onToggle: () => void;
  userLocation: Coords | null; 
};


function RestaurantRow({ item, expanded, onToggle, userLocation }: RowProps) {
  //console.log(item.RestaurantName, userLocation, item.koordinaatit, (item as any).koordinaatit);
  const restaurantCoords = parseCoords(item.koordinaatit);
  const distance =
    userLocation && restaurantCoords
      ? formatDistance(distanceInKm(userLocation, restaurantCoords))
      : "location unknown";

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
          {[
      item.OpeningHours ? `Open ${item.OpeningHours}` : null,
      distance ? `${distance} away` : null,
    ]
      .filter(Boolean)
      .join(" · ")}
          </ThemedText>
        </View>
        <ThemedText style={styles.chevron}>{expanded ? "▾" : "▸"}</ThemedText>
      </Pressable>


      {expanded && (
        <View style={styles.details}>
        <Pressable
          onPress={() => Linking.openURL(item.RestaurantUrl)}
          style={styles.details}
        >
          <ThemedText style={styles.link}>{item.RestaurantUrl}</ThemedText>
        </Pressable>

        <RestaurantMenu lounaat={item.Lounaat ?? []} />
        </View>
      )}
    </ThemedView>
  );
}



type Props = Omit<
FlatListProps<Restaurant>, "renderItem" | "keyExtractor"
> & {
  openName?: string;
};


const getKey = (item: Restaurant) => item.RestaurantName ?? item.RestaurantUrl;


export function CollapsibleList({openName, ...props}: Props) {
    const [expandedKey, setExpandedKey] = useState<string | null>(null);
    const listRef = useRef<FlatList<Restaurant>>(null);
    const { location: userLocation } = useLocation();

    useEffect(() => {
    if (!openName || !props.data) return;
    const list = Array.from(props.data);
    const index = list.findIndex((r) => r.RestaurantName === openName);
    if (index === -1) return;


    setExpandedKey(getKey(list[index]));
    listRef.current?.scrollToIndex({ index, animated: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
    router.setParams({ open: undefined });


  }, [openName, props.data]);


  return (
    <FlatList
      ItemSeparatorComponent={() => <View style={styles.separator} />}
      keyExtractor={getKey}
      extraData={[expandedKey, userLocation]}
      renderItem={({ item }) => {
        const key = getKey(item);
        return (
          <RestaurantRow
           item={item}
           userLocation={userLocation}
           expanded={expandedKey === key}
            onToggle={() =>
              setExpandedKey((current) => (current === key ? null : key))
            }
          />
        );
      }}
      ref={listRef}
      onScrollToIndexFailed={({ index }) => {
        setTimeout(() => {
          listRef.current?.scrollToIndex({ index, animated: true });
        }, 300);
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