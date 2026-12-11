import { useState } from "react";
import { ImageBackground, Pressable, ScrollView, StyleSheet, TextInput, View } from "react-native";
import { router } from "expo-router";
import { Page, Txt, Button, color } from "../components/ui";
import { useSession } from "../lib/session";
import { elevationGain } from "../routing/profileMetrics.mjs";

const filters = [
  ["Todas", null], ["Novato", "Fácil"], ["Avanzada", "Moderado"],
  ["Jefe / Zona Roja", "Difícil"], ["Niebla disipada", "completed"],
];

export default function Explorar() {
  const { routes, update, isOrganizer, completions } = useSession();
  const [query, search] = useState("");
  const [filter, select] = useState(null);
  const visited = new Set(completions.map(entry => entry.trailId));
  const results = routes.filter(route =>
    (!filter || (filter === "completed" ? visited.has(route.id) : route.level === filter)) &&
    (route.name + " " + route.place).toLowerCase().includes(query.trim().toLowerCase())
  );

  return (
    <Page title="Explorar rutas" kicker="Módulos tácticos">
      <TextInput accessibilityLabel="Buscar sendero" placeholder="Buscar sendero, macizo o cordillera…"
        placeholderTextColor={color.muted} value={query} onChangeText={search} style={s.search} />
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.filters}>
        {filters.map(([label, value]) => (
          <Pressable key={label} accessibilityRole="button" accessibilityState={{ selected: filter === value }}
            onPress={() => select(value)} style={({ pressed }) => [s.filter, filter === value && s.selected, pressed && { opacity: 0.72 }]}>
            <Txt bold size={13} tone={filter === value ? color.white : color.ink}>{label}</Txt>
          </Pressable>
        ))}
      </ScrollView>
      <Button secondary onPress={() => router.push("/eventos")}>Explorar eventos y raids</Button>
      {isOrganizer && (
        <View style={s.banner}>
          <View style={s.bannerTitle}>
            <Txt bold size={11} tone={color.orange}>¿ORGANIZAS UNA EXPEDICIÓN?</Txt>
            <Txt bold>Crear raid / evento deportivo</Txt>
          </View>
          <Button onPress={() => router.push("/crear-raid")}>Crear +</Button>
        </View>
      )}
      {results.map(route => {
        const gain = elevationGain(route.elevation);
        return (
          <View key={route.id} style={s.card}>
            <ImageBackground source={route.photo} resizeMode="cover" style={s.cover}>
              <View style={s.badge}><Txt bold size={12} tone={color.white}>{route.level}</Txt></View>
            </ImageBackground>
            <View style={s.body}>
              <Txt bold size={18}>{route.name}</Txt>
              <Txt size={13} tone={color.muted}>{route.place}</Txt>
              <View style={s.metrics}>
                <Txt size={13}>{route.km} km</Txt>
                {gain !== null && <Txt size={13}>↑ +{gain} m</Txt>}
                <Txt size={13}>{route.time}</Txt>
              </View>
              <Button secondary onPress={() => { update({ trail: route }); router.push("/mapa"); }}>
                Ver sendero →
              </Button>
            </View>
          </View>
        );
      })}
      {!results.length && <Txt>{filter === "completed" && !visited.size
        ? "Al completar una ruta, aparecerá aquí." : "No hay rutas con estos criterios."}</Txt>}
    </Page>
  );
}

const s = StyleSheet.create({
  search: { backgroundColor: color.sky, color: color.ink, paddingHorizontal: 16, minHeight: 48, borderRadius: 12 },
  filters: { gap: 8 },
  filter: { minHeight: 44, justifyContent: "center", borderWidth: 1, borderColor: color.controlBorder, borderRadius: 20, paddingHorizontal: 14, paddingVertical: 9, backgroundColor: color.sky },
  selected: { backgroundColor: color.ink },
  banner: { flexDirection: "row", gap: 10, alignItems: "center", padding: 12, borderRadius: 12, backgroundColor: color.sky },
  bannerTitle: { flex: 1, gap: 4 },
  card: { backgroundColor: color.white, borderRadius: 14, overflow: "hidden", borderWidth: 1, borderColor: color.line },
  cover: { height: 144, alignItems: "flex-start", padding: 8 },
  badge: { backgroundColor: color.orange, borderRadius: 7, paddingHorizontal: 8, paddingVertical: 2 },
  body: { padding: 16, gap: 7 },
  metrics: { borderTopWidth: 1, borderColor: color.line, flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between", paddingVertical: 6, gap: 6 },
});
