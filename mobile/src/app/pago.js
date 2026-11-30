import { useState } from "react";
import { router } from "expo-router";
import { Page, Card, Txt, Button, Chips, Sheet } from "../lib/ui";
import { useSession, money } from "../lib/session";

export default function Pago() {
  const { event, entries, update } = useSession(),
    [method, set] = useState("Tarjeta de prueba"),
    [leave, ask] = useState(false);
  function confirm() {
    update((prev) => {
      if (prev.entries.some((e) => e.id === event.id)) return {};
      return {
        entries: [
          ...prev.entries,
          {
            ...event,
            bib: "TQ-" + String(prev.entries.length + 85).padStart(3, "0"),
            method: event.price ? method : "Gratuita",
          },
        ],
        events: prev.events.map((e) =>
          e.id === event.id ? { ...e, seats: Math.max(0, e.seats - 1) } : e,
        ),
      };
    });
    router.replace("/dorsal");
  }
  return (
    <Page
      title={event.price ? "Método de pago" : "Inscripción gratuita"}
      kicker="Inscripción · Paso 2 de 2"
      tabsVisible={false}
      onBack={() => ask(true)}
    >
      <Card blue>
        <Txt bold size={21}>
          {event.name}
        </Txt>
        <Txt>
          {event.date} · {money(event.price)}
        </Txt>
      </Card>
      {event.price > 0 && (
        <Card>
          <Txt bold>Selecciona tu método</Txt>
          <Chips
            items={["Tarjeta de prueba", "Transferencia de prueba"]}
            value={method}
            onChange={set}
          />
        </Card>
      )}
      <Txt>Inscripción de demostración. No se realizará ningún cargo.</Txt>
      <Button onPress={confirm}>
        {entries.some((e) => e.id === event.id)
          ? "Ver dorsal"
          : "Confirmar inscripción"}
      </Button>
      {leave && (
        <Sheet title="¿Salir de la confirmación?" onClose={() => ask(false)}>
          <Button onPress={() => router.replace("/catalogo")}>
            Salir al catálogo
          </Button>
        </Sheet>
      )}
    </Page>
  );
}
