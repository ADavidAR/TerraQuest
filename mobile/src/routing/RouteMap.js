import { useState } from "react";
import { Card, Txt, Field, Button } from "../components/ui";
import { isPosition } from "./route";
// Web preview can plan with coordinates; native builds use the MapLibre view.
export default function RouteMap({ geometry, points = [], onAdd, onPoint }) {
  const [lon, setLon] = useState(""),
    [lat, setLat] = useState("");
  const position = [Number(lon), Number(lat)];
  return (
    <Card>
      <Txt bold>Coordenadas del recorrido</Txt>
      {points.map(([x, y], i) => (
        <Txt key={i} onPress={undefined}>
          {i + 1}. {y.toFixed(5)}, {x.toFixed(5)}
        </Txt>
      ))}
      {geometry && (
        <Txt>
          {geometry.coordinates.length} posiciones en el trazado calculado.
        </Txt>
      )}
      {onAdd && (
        <>
          <Field label="Longitud" value={lon} onChangeText={setLon} />
          <Field label="Latitud" value={lat} onChangeText={setLat} />
          <Button
            disabled={!lon.trim() || !lat.trim() || !isPosition(position)}
            onPress={() => {
              onAdd(position);
              setLat("");
              setLon("");
            }}
          >
            Añadir punto
          </Button>
        </>
      )}
      {onPoint &&
        points.map((_, i) => (
          <Button secondary key={i} onPress={() => onPoint(i)}>
            Checkpoint {i + 1}
          </Button>
        ))}
    </Card>
  );
}
