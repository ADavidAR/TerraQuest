import { useState } from "react";
import { router } from "expo-router";
import { Page, Card, Txt, Button, Sheet } from "../components/ui";
import { useSession } from "../lib/session";
import RouteMap from "../routing/RouteMap";
import ElevationCard from "../routing/ElevationCard";
import OfflineButton from "../routing/OfflineButton";
const centers = {
  celaque: [-88.68, 14.55],
  bejuco: [-86.86, 15.69],
  tigra: [-87.08, 14.2],
  acatenango: [-90.88, 14.5],
};
export default function Mapa() {
  const {
      trail,
      activeTrailId,
      visitsTrailId,
      visits,
      update,
      accessToken,
      isOrganizer,
      finishExpedition, transact, expeditionId, activeRoute,
    } = useSession(),
    [point, select] = useState(null),
    [confirm, ask] = useState(false);
  const [mapTouched, setMapTouched] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState("");
  if (!trail)
    return (
      <Page title="Mapa de expedición">
        <Card>
          <Txt bold size={21}>
            Elige tu próxima ruta
          </Txt>
          <Txt>Busca un sendero para ver el recorrido y su perfil altimétrico.</Txt>
          <Button onPress={() => router.push("/explorar")}>
            Buscar una ruta
          </Button>
        </Card>
      </Page>
    );
  const points = trail.checkpoints || [];
  const tracking = activeTrailId === trail.id;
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
        {trail.bundled && <Txt>Camino peatonal · © OpenStreetMap</Txt>}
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
          <ElevationCard key={"altura-" + trail.id} route={trail} />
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
            checkpoints registrados
          </Txt>
          <Button onPress={() => ask(true)}>
            {tracking ? "Finalizar expedición" : "Comenzar ruta"}
          </Button>
        </>
      ) : null}
      {isOrganizer && (!trail.geometry || trail.bundled) && (
        <Card>
          {!trail.geometry && (
            <Txt>
              Esta ruta tiene una ubicación de referencia. Crea un recorrido
              para obtener su trazado e indicaciones.
            </Txt>
          )}
          <Button
            onPress={() => {
              const [lon, lat] =
                trail.waypoints?.[0] || centers[trail.id] || centers.celaque;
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
      {activeRoute && !tracking && <Button secondary onPress={() => update({ trail: activeRoute })}>Volver a la expedición activa</Button>}
      {point !== null && (
        <Sheet title={"Checkpoint " + (point + 1)} onClose={() => select(null)}>
          {!!saveError && <Txt>{saveError}</Txt>}
          <Txt>{points[point]?.slice().reverse().join(", ")}</Txt>
          <Button
            disabled={!tracking || visits.includes(point)}
            onPress={async () => {
              try { await transact({ type: "visit", id: expeditionId, point }); select(null); }
              catch (e) { setSaveError(e.message); }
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
          {!!saveError && <Txt>{saveError}</Txt>}
          <Button
            disabled={saving}
            onPress={async () => {
              setSaving(true);
              setSaveError("");
              try {
                if (tracking) await finishExpedition(trail);
                else await transact({ type: "start", trail });
                ask(false);
              } catch (e) {
                setSaveError(e.message);
              } finally {
                setSaving(false);
              }
            }}
          >
            Confirmar
          </Button>
        </Sheet>
      )}
    </Page>
  );
}
