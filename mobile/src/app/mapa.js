import { useState } from "react";
import { router } from "expo-router";
import { Page, Card, Txt, Button, Sheet } from "../lib/ui";
import { useSession } from "../lib/session";
import RouteMap from "../routing/RouteMap";
import OfflineButton from "../routing/OfflineButton";
const centers = {
  celaque: [-88.68, 14.55],
  bejuco: [-86.86, 15.69],
  tigra: [-87.08, 14.2],
  acatenango: [-90.88, 14.5],
};
export default function Mapa() {
  const { trail, activeTrailId, visitsTrailId, visits, update, accessToken } =
      useSession(),
    [point, select] = useState(null),
    [confirm, ask] = useState(false);
  const points = trail.waypoints || [];
  const tracking = activeTrailId === trail.id;
  const [mapTouched, setMapTouched] = useState(false);
  return (
    <Page
      scrollEnabled={!mapTouched}
      title={trail.name}
      kicker="Mapa de expedición"
    >
      <Card blue>
        <Txt bold>
          {trail.km} km · {trail.time}
        </Txt>
        {trail.demoGeometry && <Txt>Recorrido orientativo</Txt>}
      </Card>
      <RouteMap
        onMapTouch={setMapTouched}
        key={trail.id}
        geometry={trail.geometry}
        active={tracking}
        points={points}
        center={centers[trail.id]}
        onPoint={select}
      />
      {trail.geometry ? (
        <>
          <OfflineButton
            key={trail.id}
            route={trail}
            accessToken={accessToken}
          />
          {!!trail.maneuvers?.length && (
            <Card>
              <Txt bold>Indicaciones a pie</Txt>
              {trail.maneuvers.map((m, i) => (
                <Txt key={i}>
                  {i + 1}. {m}
                </Txt>
              ))}
            </Card>
          )}
          <Txt>
            {visitsTrailId === trail.id ? visits.length : 0} de {points.length}{" "}
            paradas registradas
          </Txt>
          <Button onPress={() => ask(true)}>
            {tracking ? "Finalizar expedición" : "Comenzar ruta"}
          </Button>
        </>
      ) : null}
      {(!trail.geometry || trail.demoGeometry) && (
        <Card>
          {!trail.geometry && (
            <Txt>
              Esta ruta tiene una ubicación de referencia. Crea un recorrido
              para obtener su trazado e indicaciones.
            </Txt>
          )}
          <Button
            onPress={() => {
              const [lon, lat] = centers[trail.id] || centers.celaque;
              router.push({
                pathname: "/nueva-ruta",
                params: { from: "mapa", lon, lat },
              });
            }}
          >
            Planificar recorrido
          </Button>
        </Card>
      )}
      {point !== null && (
        <Sheet title={"Parada " + (point + 1)} onClose={() => select(null)}>
          <Txt>{points[point]?.slice().reverse().join(", ")}</Txt>
          <Button
            disabled={!tracking || visits.includes(point)}
            onPress={() => {
              update({ visits: [...visits, point] });
              select(null);
            }}
          >
            Registrar visita
          </Button>
        </Sheet>
      )}
      {confirm && (
        <Sheet
          title={tracking ? "Finalizar expedición" : "Comenzar expedición"}
          onClose={() => ask(false)}
        >
          <Txt>{trail.name}</Txt>
          <Button
            onPress={() => {
              update(
                tracking
                  ? { activeTrailId: null }
                  : {
                      activeTrailId: trail.id,
                      visitsTrailId: trail.id,
                      visits: [],
                    },
              );
              ask(false);
            }}
          >
            Confirmar
          </Button>
        </Sheet>
      )}
    </Page>
  );
}
