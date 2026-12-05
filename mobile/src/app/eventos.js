import { useState } from "react";
import { router } from "expo-router";
import { Page, Card, Txt, Button, Field, Hero, Sheet } from "../components/ui";
import { useSession, money } from "../lib/session";

import ElevationCard from "../routing/ElevationCard";
export default function Eventos() {
  const { events, update } = useSession(),
    [start, ask] = useState(false),
    [q, search] = useState("");
  const main = events.find((e) => e.id === "volcan") || events[0],
    r = main.trail;
  return (
    <Page title="Eventos y rutas" kicker="Rutas destacadas">
      <Field label="Buscar una salida" value={q} onChangeText={search} />
      <Hero
        source={r.photo}
        title={main.name}
        tag="RUTA DESTACADA"
        detail={r.place}
      />
      {r.geometry && <ElevationCard key={r.id} route={r} />}
      <Card dark>
        <Txt tone="white">
          {r.km} km · {r.time}
        </Txt>
        <Button
          onPress={() => {
            if (r.geometry) ask(true);
            else {
              update({ trail: r });
              router.push("/mapa");
            }
          }}
        >
          {r.geometry ? "Comenzar ruta" : "Ver ubicación"}
        </Button>
      </Card>
      <Txt bold size={21}>
        Próximas salidas
      </Txt>
      {events
        .filter((e) => e.name.toLowerCase().includes(q.toLowerCase()))
        .map((e) => (
          <Card key={e.id}>
            <Txt bold>{e.name}</Txt>
            <Txt>
              {e.date} · {money(e.price)}
            </Txt>
            <Button
              secondary
              onPress={() => {
                update({ event: e });
                router.push("/resumen");
              }}
            >
              Ver inscripción
            </Button>
          </Card>
        ))}
      <Button onPress={() => router.push("/catalogo")}>
        Ver catálogo de eventos
      </Button>
      {start && (
        <Sheet title="Comenzar expedición" onClose={() => ask(false)}>
          <Txt>
            {r.name} · {r.km} km
          </Txt>
          <Button
            onPress={() => {
              update((session) => ({
                trail: r,
                activeTrailId: r.id,
                visitsTrailId: r.id,
                visits: session.activeTrailId === r.id ? session.visits : [],
              }));
              ask(false);
              router.push("/mapa");
            }}
          >
            Iniciar recorrido
          </Button>
        </Sheet>
      )}
    </Page>
  );
}
