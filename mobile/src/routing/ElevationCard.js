import { profileStops } from "./profileStops.mjs";
import { useEffect, useState } from "react";
import Svg, { Circle, Polyline, Line, G } from "react-native-svg";
import { Card, Txt, Button, color } from "../lib/ui";
import { elevationProfile } from "./elevation";

export default function ElevationCard({ route }) {
  const [samples, setSamples] = useState(null);
  const [error, setError] = useState("");
  const [attempt, retry] = useState(0);
  const coords = route.geometry.coordinates;
  useEffect(() => {
    let active = true;
    if (!route.elevation?.length) elevationProfile(coords).then(
      (rows) => { if (active) setSamples(rows); },
      (e) => { if (active) setError(e.message); },
    );
    return () => { active = false; };
  }, [coords, route.elevation, attempt]);
  const rows = route.elevation?.length ? route.elevation : samples;
  const stops = route.elevation?.length ? route.interestStops : profileStops(samples || []);
  let chart;
  if (rows?.length >= 2) {
    const heights = rows.map((row) => row[1]);
    const low = Math.min(...heights), high = Math.max(...heights);
    const total = rows[rows.length - 1][0];
    const x = (m) => 8 + m / total * 284;
    const y = (h) => high === low ? 50 : 88 - (h - low) / (high - low) * 76;
    chart = <>
      <Txt>Mín. {Math.round(low)} m · Máx. {Math.round(high)} m</Txt>
      <Svg width="100%" height={106} viewBox="0 0 300 100">
        <Polyline fill="none" stroke={color.ink} strokeWidth={2.5}
          points={rows.map(([m,h]) => x(m) + "," + y(h)).join(" ")} />
        {stops.map(({ meters }, i) => {
          const end = rows.findIndex(([d]) => d >= meters);
          const b = rows[end < 0 ? rows.length - 1 : end];
          const a = rows[Math.max(0, end - 1)];
          const f = Math.max(0, Math.min(1,(meters-a[0])/(b[0]-a[0] || 1)));
          const cy = y(a[1] + f * (b[1] - a[1]));
          return <G key={i}><Line x1={x(meters)} x2={x(meters)} y1={cy} y2={96} stroke={color.orange} strokeDasharray="3 2" /><Circle cx={x(meters)} cy={cy} r={3.5} fill={color.orange} /></G>;
        })}
      </Svg>
      <Txt>Distancia · 0 a {(total / 1000).toFixed(2)} km</Txt>
    </>;
  }
  return <Card>
    <Txt bold size={20}>Perfil altimétrico</Txt>
    {chart || <Txt>{error || "Consultando elevaciones…"}</Txt>}
    {!!error && <Button secondary onPress={() => { setError(""); retry(attempt + 1); }}>Reintentar</Button>}
    {stops.map(({ name, meters }, i) => <Txt key={i}>{name} · {(meters / 1000).toFixed(2)} km</Txt>)}
  </Card>;
}
