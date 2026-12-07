import { useState } from "react";
import { router } from "expo-router";
import { Page, Card, Txt, Button, Chips, Sheet } from "../components/ui";
import { useSession, money } from "../lib/session";

export default function Pago() {
  const { event, entries, transact } = useSession(),
    [method, set] = useState("Tarjeta"),
    [leave, ask] = useState(false);
  const [busy, setBusy] = useState(false), [error, fail] = useState("");
  async function confirm() {
    setBusy(true);
    try {
      await transact({ type: "register", id: event.id, method });
      router.replace("/dorsal");
    } catch (e) { fail(e.message); } finally { setBusy(false); }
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
            items={["Tarjeta", "Transferencia"]}
            value={method}
            onChange={set}
          />
        </Card>
      )}
      <Txt>Esta inscripción no realiza cargos.</Txt>
      {!!error && <Txt>{error}</Txt>}
      <Button disabled={busy} onPress={confirm}>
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
