import { useMemo, useState } from "react";
import { Pressable, Text, View } from "react-native";

type Lounas = {
  lounas_id: number;
  nimi: string | null;
  pvm: string;
  lounas: string | null;
  hinta: number | string | null;
  aukiolo: string | null;
};

function todayKey() {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

function formatDay(key: string) {
  const [y, m, d] = key.split("-").map(Number);
  const date = new Date(y, m - 1, d);
  const wd = ["su", "ma", "ti", "ke", "to", "pe", "la"][date.getDay()];
  return `${wd} ${d}.${m}.`;
}

export function RestaurantMenu({ lounaat }: { lounaat: Lounas[] }) {
  // ryhmitellään päivän mukaan ja järjestetään
  const days = useMemo(() => {
    const map = new Map<string, Lounas[]>();
    for (const l of lounaat) {
      const key = l.pvm.slice(0, 10);
      map.set(key, [...(map.get(key) ?? []), l]);
    }
    return [...map.entries()].sort(([a], [b]) => a.localeCompare(b));
  }, [lounaat]);

  // aloitetaan tämän päivän (tai seuraavan saatavilla olevan) kohdalta
  const [index, setIndex] = useState(() => {
    const t = todayKey();
    const i = days.findIndex(([key]) => key >= t);
    return i === -1 ? Math.max(days.length - 1, 0) : i;
  });

  if (days.length === 0) return <Text>Ei ruokalistaa saatavilla.</Text>;

  const [dayKey, items] = days[index];

  return (
    <View style={{ gap: 8 }}>
      <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
        <Pressable
          onPress={() => setIndex((i) => i - 1)}
          disabled={index === 0}
          hitSlop={12}
          style={{ opacity: index === 0 ? 0.3 : 1 }}
        >
          <Text style={{ fontSize: 24 }}>‹</Text>
        </Pressable>

        <Text style={{ fontWeight: "600" }}>{formatDay(dayKey)}</Text>

        <Pressable
          onPress={() => setIndex((i) => i + 1)}
          disabled={index === days.length - 1}
          hitSlop={12}
          style={{ opacity: index === days.length - 1 ? 0.3 : 1 }}
        >
          <Text style={{ fontSize: 24 }}>›</Text>
        </Pressable>
      </View>

      {items.map((l) => {
        const hintaNum = Number(l.hinta);
        const hintaText =
          l.hinta != null && l.hinta !== "" && !Number.isNaN(hintaNum)
            ? ` (${hintaNum.toFixed(2)} €)`
            : "";

        return (
          <View key={l.lounas_id}>
            <Text style={{ fontWeight: "500" }}>
              {l.nimi}
              {hintaText}
            </Text>
            {l.lounas ? <Text>{l.lounas}</Text> : null}
          </View>
        );
      })}
    </View>
  );
}