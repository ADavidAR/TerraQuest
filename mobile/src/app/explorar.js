import { elevationGain } from "../routing/profileMetrics.mjs";
import { useState } from "react";
import { router } from "expo-router";
import { Page, Card, Txt, Button, Chips, Field, Hero, Sheet } from "../components/ui";
import { useSession } from "../lib/session";

export default function Explorar() {
  const { routes, update, isOrganizer } = useSession(),
    [q, search] = useState(""),
    [level, filter] = useState("Todas"),
    [modal, open] = useState(false);
  const results = routes.filter(
    (r) =>
      (level === "Todas" || r.level === level) &&
      (r.name + " " + r.place).toLowerCase().includes(q.trim().toLowerCase()),
  );
  return (
    <Page title="Explorar rutas" kicker="Módulos tácticos">
      <Field
        label="Buscar sendero"
        placeholder="Sendero, macizo o cordillera"
        value={q}
        onChangeText={search}
      />
      <Button secondary onPress={() => open(true)}>
        Dificultad · {level}
      </Button>
      <Card dark>
        <Txt bold size={21} tone="white">
          Eventos y raids
        </Txt>
        <Button onPress={() => router.push("/eventos")}>
          Explorar eventos
        </Button>
      </Card>
      {isOrganizer && (
        <Button secondary onPress={() => router.push("/crear-raid")}>
          ＋ Crear raid
        </Button>
      )}
      {results.map((r) => {
        const gain = elevationGain(r.elevation);
        return (
        <Card key={r.id}>
          <Hero
            source={r.photo}
            tag={r.level}
            title={r.name}
            detail={r.place}
          />
          <Txt>
            {r.km} km{gain !== null ? " · ↑ +" + gain + " m" : ""} ·{" "}
            {r.time}
          </Txt>
          <Button
            secondary
            onPress={() => {
              update({ trail: r });
              router.push("/mapa");
            }}
          >
            Ver sendero
          </Button>
        </Card>
      );})}
      {!results.length && <Txt>No hay rutas con estos criterios.</Txt>}
      {modal && (
        <Sheet title="Filtros de rutas" onClose={() => open(false)}>
          <Chips
            items={["Todas", "Fácil", "Moderado", "Difícil"]}
            value={level}
            onChange={filter}
          />
        </Sheet>
      )}
    </Page>
  );
}
