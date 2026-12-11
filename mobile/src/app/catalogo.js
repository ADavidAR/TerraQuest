import { useState } from "react";
import { router } from "expo-router";
import { Page, Card, Txt, Button, Chips, Field, Hero, Sheet } from "../components/ui";
import { useSession, money } from "../lib/session";

export default function Catalogo() {
  const { events, entries, update } = useSession(),
    [q, search] = useState(""),
    [filter, set] = useState("Todos"),
    [modal, open] = useState(false);
  const results = events.filter(
    (e) =>
      e.name.toLowerCase().includes(q.trim().toLowerCase()) &&
      (filter === "Todos" ||
        (filter === "Gratuitos" ? e.price === 0 : e.price > 0)),
  );
  return (
    <Page title="Eventos y raids" kicker="Calendario de montaña">
      <Field label="Buscar evento" value={q} onChangeText={search} />
      <Button secondary onPress={() => open(true)}>
        Filtrar · {filter}
      </Button>
      {results.map((e) => {
        const joined = entries.some((x) => x.id === e.id);
        return (
          <Card key={e.id}>
            <Hero
              source={e.trail.photo}
              title={e.name}
              tag={e.date}
              detail={e.trail.place}
            />
            <Txt>
              {e.trail.km} km · {e.seats} cupos · {money(e.price)}
            </Txt>
            <Button
              disabled={!joined && e.seats === 0}
              onPress={() => {
                update({ event: e });
                router.push(joined ? "/dorsal" : "/resumen");
              }}
            >
              {joined ? "Ver mi dorsal" : "Asegurar dorsal"}
            </Button>
          </Card>
        );
      })}
      {!results.length && <Txt>No hay eventos que coincidan.</Txt>}
      {modal && (
        <Sheet title="Filtros de eventos" onClose={() => open(false)}>
          <Chips
            items={["Todos", "Gratuitos", "De pago"]}
            value={filter}
            onChange={set}
          />
        </Sheet>
      )}
    </Page>
  );
}
