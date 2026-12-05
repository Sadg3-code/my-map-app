import { Coords, distanceInKm, formatDistance } from "@/components/distance-calculator";
import useLocation from "@/components/location";
import { RestaurantMenu } from "@/components/restaurant-menu";
import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { Spacing } from "@/constants/theme";
import { useRouter } from "expo-router";
import { useEffect, useRef, useState } from "react";
import {
  Linking,
  Pressable,
  SectionList,
  SectionListProps,
  StyleSheet,
  View
} from "react-native";

export type Restaurant = {
  RestaurantName: string;
  RestaurantUrl: string;
  OpeningHours?: string; 
  Lounaat?: any[];
  Longitude: string;
  Latitude: string;
};



const router = useRouter();


type RowProps = {
  item: Restaurant;
  expanded: boolean;
  onToggle: () => void;
  userLocation: Coords | null; 
};


function RestaurantRow({ item, expanded, onToggle, userLocation }: RowProps) {
  const restaurantCoords = { latitude: parseFloat(item.Latitude), longitude: parseFloat(item.Longitude) };
  const distance =
    userLocation && restaurantCoords
      ? formatDistance(distanceInKm(userLocation, restaurantCoords))
      : null;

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
      item.OpeningHours ? `Avoinna ${item.OpeningHours}` : null,
      distance ? `${distance} päässä` : "Sijaintitietoja ei saatavilla",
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



type Section = { title: string; data: Restaurant[] };

type Props = Omit<
  SectionListProps<Restaurant, Section>,
  "renderItem" | "keyExtractor"
> & {
  openName?: string;
};


const getKey = (item: Restaurant) => item.RestaurantName ?? item.RestaurantUrl;


export function CollapsibleList({openName, ...props}: Props) {
    const [expandedKey, setExpandedKey] = useState<string | null>(null);
    const listRef = useRef<SectionList<Restaurant, Section>>(null);
    const { location: userLocation } = useLocation();

    useEffect(() => {
    if (!openName || !props.sections) return;

    for (let s = 0; s < props.sections.length; s++) {
    const i = props.sections[s].data.findIndex(
      (r) => r.RestaurantName === openName
    );
    if (i !== -1) {
      setExpandedKey(getKey(props.sections[s].data[i]));
      listRef.current?.scrollToLocation({
        sectionIndex: s,
        itemIndex: i,
        animated: true,
      });
      router.setParams({ open: undefined });
      return;
    }
  }


  }, [openName, props.data]);


  return (
    <SectionList
      ItemSeparatorComponent={() => <View style={styles.separator} />}
      keyExtractor={getKey}
      extraData={[expandedKey, userLocation]}
      renderSectionHeader={({ section }) => (
      <ThemedText style={styles.sectionHeader}>{section.title}</ThemedText>
      )}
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
  sectionHeader: { fontSize: 18, fontWeight: "700", paddingVertical: Spacing.two },
});