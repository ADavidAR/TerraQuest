import { useState } from "react";
import { Switch } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { Page, Card, Row, Txt, Button, Chips, Field, Sheet } from "../lib/ui";
import { useSession, forest } from "../lib/session";
import ElevationCard from "../routing/ElevationCard";
import { distances, elevationProfile } from "../routing/elevation";
import RouteMap from "../routing/RouteMap";
import { calculate, api, isPosition } from "../routing/route";
import { saveRoute } from "../routing/repository";

export default function NuevaRuta() {
  const { update, isOrganizer, catalogToken } = useSession();
  const params = useLocalSearchParams();
  const fromMap = params.from === "mapa";
  const center = [Number(params.lon), Number(params.lat)];
  const [points, setPoints] = useState([]),
    [result, setResult] = useState(null),
    [name, setName] = useState(""),
    [description, describe] = useState(""),
    [level, setLevel] = useState("Moderado"),
    [shared, share] = useState(false),
    [busy, setBusy] = useState(false),
    [error, fail] = useState(""),
    [dialog, open] = useState("");
  const [annotations, setAnnotations] = useState([]);
  const [id] = useState(
    () =>
      "ruta-" +
      Date.now().toString(36) +
      "-" +
      Math.random().toString(36).slice(2),
  );
  function edit(next) {
    if (busy) return;
    setPoints(next);
    setAnnotations((items) => items.slice(0, next.length));
    setResult(null);
    fail("");
  }
  async function preview() {
    setBusy(true);
    fail("");
    try {
      const route = await calculate(points);
      const elevation = await elevationProfile(route.geometry.coordinates);
      setResult({ ...route, elevation });
    } catch (e) {
      fail(e.message);
    } finally {
      setBusy(false);
    }
  }
  function annotate(index, patch) {
    setAnnotations((current) => {
      const next = [...current];
      next[index] = { ...next[index], ...patch };
      return next;
    });
  }
  const meters = result ? distances(result.geometry.coordinates) : [];
  const interestStops = result ? result.waypoints.flatMap((_, i) =>
    annotations[i]?.type === "Punto de interés"
      ? [{ name: annotations[i].name?.trim() || "Parada " + (i + 1), meters: meters[result.waypointIndices[i]] }]
      : []) : [];
  async function save() {
    if (!result || !name.trim()) return;
    setBusy(true);
    fail("");
    try {
      const r = {
        ...result,
        interestStops,
        checkpoints: result.waypoints.filter((_, i) => annotations[i]?.type === "Checkpoint"),
        id,
        name: name.trim(),
        description,
        level,
        place: "Ruta planificada",
        time: Math.max(1, Math.round(result.seconds / 60)) + " min",
        photo: forest,
      };
      await saveRoute(r, shared, { isOrganizer, catalogToken });
      update((p) => ({
        routes: [r, ...p.routes.filter((t) => t.id !== r.id)],
        ...(fromMap ? { trail: r } : { raidTrail: r }),
      }));
      router.dismissTo(fromMap ? "/mapa" : "/crear-raid");
    } catch (e) {
      fail(e.message);
    } finally {
      setBusy(false);
    }
  }
  const [mapTouched, setMapTouched] = useState(false);
  return (
    <Page
      scrollEnabled={!mapTouched}
      title="Nueva ruta"
      kicker="Planificar a pie"
      tabsVisible={false}
      onBack={() => {
        if (!busy) open("Salir sin guardar");
      }}
    >
      <Txt>
        Selecciona los puntos del trazado en orden. El recorrido se
        calcula por caminos peatonales de OpenStreetMap.
      </Txt>
      <RouteMap
        onMapTouch={setMapTouched}
        center={isPosition(center) ? center : undefined}
        points={result?.waypoints || points}
        geometry={result?.geometry}
        onAdd={(p) => edit([...points, p])}
      />
      {points.map((_, i) => (
        <Card key={i}>
          <Txt bold>Punto {i + 1}</Txt>
          <Chips items={["Solo trazado", "Punto de interés", "Checkpoint"]}
            value={annotations[i]?.type || "Solo trazado"}
            onChange={(type) => annotate(i, { type })} />
          {annotations[i]?.type === "Punto de interés" && (
            <Field label="Nombre de la parada en el perfil" value={annotations[i].name || ""}
              onChangeText={(name) => annotate(i, { name })} />
          )}
        </Card>
      ))}
      <Txt>Los puntos de interés señalan paradas en el perfil altimétrico. Los checkpoints aparecen en el mapa y permiten registrar visitas.</Txt>
      <Row>
        <Button
          secondary
          disabled={busy || !points.length}
          onPress={() => edit(points.slice(0, -1))}
        >
          Deshacer punto
        </Button>
        <Button
          secondary
          disabled={busy || !points.length}
          onPress={() => open("Limpiar trazado")}
        >
          Limpiar trazado
        </Button>
      </Row>
      <Button disabled={busy || points.length < 2} onPress={preview}>
        Calcular ruta a pie
      </Button>
      {result && <ElevationCard route={{ ...result, interestStops }} />}
      {result && (
        <Card>
          <Txt bold>
            {result.km.toFixed(2)} km · {Math.round(result.seconds / 60)} min
          </Txt>
          {result.maneuvers.map((m, i) => (
            <Txt key={i}>
              {i + 1}. {m}
            </Txt>
          ))}
        </Card>
      )}
      <Card>
        <Field label="Nombre de la ruta" value={name} onChangeText={setName} />
        <Field
          label="Descripción"
          value={description}
          onChangeText={describe}
        />
        <Chips
          items={["Fácil", "Moderado", "Difícil"]}
          value={level}
          onChange={setLevel}
        />
        {!!api && (
          <Row>
            <Switch value={shared} onValueChange={share} />
            <Txt>Compartir en el catálogo del servidor</Txt>
          </Row>
        )}
      </Card>
      {!!error && <Txt>{error}</Txt>}
      <Button disabled={busy || !result || !name.trim()} onPress={save}>
        {fromMap ? "Guardar y ver en el mapa" : "Guardar y usar en el raid"}
      </Button>
      {!!dialog && (
        <Sheet title={dialog} onClose={() => open("")}>
          <Button
            onPress={() => {
              if (dialog === "Limpiar trazado") edit([]);
              else router.dismissTo(fromMap ? "/mapa" : "/seleccionar-ruta");
              open("");
            }}
          >
            Confirmar
          </Button>
        </Sheet>
      )}
    </Page>
  );
}
