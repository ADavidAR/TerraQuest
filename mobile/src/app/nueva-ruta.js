import { useState } from "react";
import { Switch } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { Page, Card, Row, Txt, Button, Chips, Field, Sheet } from "../components/ui";
import { useSession, forest } from "../lib/session";
import ElevationCard from "../routing/ElevationCard";
import { calculateProfile } from "../routing/elevation";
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
  const [checkpoints, setCheckpoints] = useState([]);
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
    setCheckpoints((items) => items.filter((index) => index < next.length));
    setResult(null);
    fail("");
  }
  async function preview() {
    setBusy(true);
    fail("");
    try {
      const route = await calculate(points);
      const profile = await calculateProfile(route.geometry.coordinates);
      setResult({ ...route, ...profile });
    } catch (e) {
      fail(e.message);
    } finally {
      setBusy(false);
    }
  }
  async function save() {
    if (!result || !name.trim()) return;
    setBusy(true);
    fail("");
    try {
      const r = {
        ...result,
        checkpoints: result.waypoints.filter((_, i) => checkpoints.includes(i)),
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
          <Row>
            <Switch accessibilityLabel={"Checkpoint del punto " + (i + 1)}
              value={checkpoints.includes(i)}
              onValueChange={(enabled) => setCheckpoints((current) =>
                enabled ? [...current, i] : current.filter((index) => index !== i)
              )} />
            <Txt>Marcar como checkpoint</Txt>
          </Row>
        </Card>
      ))}
      <Txt>Las paradas del perfil altimétrico se calculan automáticamente. Los checkpoints aparecen en el mapa y permiten registrar visitas.</Txt>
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
      {result && <ElevationCard route={result} />}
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
