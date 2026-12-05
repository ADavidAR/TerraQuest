import { useState } from "react";
import { router } from "expo-router";
import { Page, Card, Txt, Button, Hero, Sheet } from "../components/ui";
import { useSession, money } from "../lib/session";

export default function Resumen() {
  const { event, profile, entries } = useSession(),
    [leaving, ask] = useState(false);
  const joined = entries.some((e) => e.id === event.id);
  return (
    <Page
      title="Resumen de expedición"
      kicker="Inscripción · Paso 1 de 2"
      tabsVisible={false}
      onBack={() => ask(true)}
    >
      <Hero
        source={event.trail.photo}
        title={event.name}
        tag="EXPEDICIÓN OFICIAL"
        detail={event.date}
      />
      <Card>
        <Txt bold size={20}>
          {event.trail.name}
        </Txt>
        <Txt>
          {event.trail.km} km · {event.trail.level} · {event.trail.time}
        </Txt>
      </Card>
      <Card blue>
        <Txt bold>Atleta titular</Txt>
        <Txt>
          {profile.name} · @{profile.alias}
        </Txt>
      </Card>
      <Card>
        <Txt bold size={23}>
          Total {money(event.price)}
        </Txt>
        <Button onPress={() => router.push(joined ? "/dorsal" : "/pago")}>
          {joined ? "Ver mi dorsal" : "Continuar a la confirmación"}
        </Button>
      </Card>
      {leaving && (
        <Sheet title="¿Salir de la inscripción?" onClose={() => ask(false)}>
          <Button onPress={() => router.replace("/catalogo")}>
            Volver al catálogo
          </Button>
        </Sheet>
      )}
    </Page>
  );
}
