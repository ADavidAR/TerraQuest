import { useState } from "react";
import { router } from "expo-router";
import { Share } from "react-native";
import { Page, Card, Txt, Button, Hero } from "../lib/ui";
import { useSession } from "../lib/session";

export default function Dorsal() {
  const { event, profile, entries, update } = useSession(),
    [error, fail] = useState("");
  const ticket = entries.find((e) => e.id === event.id);
  async function share() {
    try {
      await Share.share({
        message: ticket.name + " · " + ticket.bib + " · " + ticket.date,
      });
    } catch {
      fail("No se pudo compartir el dorsal.");
    }
  }
  return (
    <Page
      title={ticket ? "¡Expedición confirmada!" : "Dorsal pendiente"}
      kicker="Dorsal de campaña"
    >
      {ticket ? (
        <>
          <Card blue>
            <Txt bold>ATLETA TITULAR</Txt>
            <Txt size={22} bold>
              {profile.name}
            </Txt>
            <Txt>@{profile.alias}</Txt>
            <Card dark>
              <Txt tone="white">DORSAL DE DEMOSTRACIÓN</Txt>
              <Txt tone="white" bold size={42}>
                {ticket.bib}
              </Txt>
            </Card>
            <Txt>
              {ticket.date} · {ticket.method}
            </Txt>
          </Card>
          <Hero
            source={event.trail.photo}
            tag="OBJETIVO DE CUMBRE"
            title={event.name}
          />
          <Button secondary onPress={share}>
            Compartir dorsal
          </Button>
          {!!error && <Txt>{error}</Txt>}
          <Button
            onPress={() => {
              update({ trail: event.trail, tracking: false, visits: [] });
              router.push("/mapa");
            }}
          >
            Ver mi expedición
          </Button>
        </>
      ) : (
        <Txt>Completa la inscripción para recibir tu dorsal.</Txt>
      )}
      <Button secondary onPress={() => router.replace("/catalogo")}>
        Volver al catálogo
      </Button>
    </Page>
  );
}
