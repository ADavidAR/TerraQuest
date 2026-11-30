import { useState } from "react";
import { Page, Card, Txt, Button, Chips, Sheet } from "../lib/ui";
import { useSession } from "../lib/session";

import Terrain from "../lib/Terrain";
export default function Mapa() {
  const { trail, visits, tracking, update } = useSession(),
    [layer, setLayer] = useState("Relieve"),
    [modal, open] = useState(""),
    [point, select] = useState(0);
  const names = ["Inicio", "Mirador", "Cumbre"];
  return (
    <Page title={trail.name} kicker="Mapa de expedición">
      <Card blue>
        <Txt bold>
          {trail.km} km · ↑ {trail.gain} m · {trail.time}
        </Txt>
        <Txt>Recorrido esquemático · seguimiento de prueba</Txt>
      </Card>
      <Terrain
        layer={layer}
        points={trail.points}
        onPoint={(i) => {
          select(i);
          open("Punto del recorrido");
        }}
      />
      <Button secondary onPress={() => open("Capas del mapa")}>
        Capas · {layer}
      </Button>
      <Card>
        <Txt bold size={19}>
          {tracking ? "Expedición en curso" : "Recorrido de montaña"}
        </Txt>
        <Txt>
          {visits.length} puntos visitados de {trail.points?.length || 3}
        </Txt>
        <Button
          onPress={() =>
            open(tracking ? "Finalizar expedición" : "Iniciar expedición")
          }
        >
          {tracking ? "Finalizar expedición" : "Comenzar ruta"}
        </Button>
      </Card>
      {!!modal && (
        <Sheet title={modal} onClose={() => open("")}>
          {modal === "Capas del mapa" ? (
            <Chips
              items={["Relieve", "Senderos"]}
              value={layer}
              onChange={setLayer}
            />
          ) : modal === "Punto del recorrido" ? (
            <>
              <Txt>{trail.points ? "Punto " + (point + 1) : names[point]}</Txt>
              <Button
                disabled={!tracking || visits.includes(point)}
                onPress={() => {
                  update({ visits: [...visits, point] });
                  open("");
                }}
              >
                {visits.includes(point)
                  ? "Visita registrada"
                  : "Registrar visita"}
              </Button>
            </>
          ) : (
            <>
              <Txt>
                {trail.name} · {trail.km} km
              </Txt>
              <Button
                onPress={() => {
                  update(
                    tracking
                      ? { tracking: false }
                      : { tracking: true, visits: [] },
                  );
                  open("");
                }}
              >
                Confirmar
              </Button>
            </>
          )}
        </Sheet>
      )}
    </Page>
  );
}
