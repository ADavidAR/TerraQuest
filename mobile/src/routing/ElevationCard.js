import { elevationGain, distanceTicks } from "./profileMetrics.mjs";
import { profileStops } from "../../backend-local/profileStops.mjs";
import { useEffect, useState } from "react";
import Svg, { Circle, Polyline, Polygon, Line, G, Text as SvgText } from "react-native-svg";
import { Card, Txt, Button } from "../components/ui";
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
  const stops = route.interestStops?.length ? route.interestStops : profileStops(rows || []);
  let chart;
  if (rows?.length >= 2) {
    const heights = rows.map((row) => row[1]);
    const low = Math.min(...heights), high = Math.max(...heights);
    const total = rows[rows.length - 1][0];
    const x = (m) => 8 + m / total * 284;
    const y = (h) => high === low ? 50 : 88 - (h - low) / (high - low) * 76;
    const path = rows.map(([m,h]) => x(m) + "," + y(h)).join(" ");
    const grade = 100 * (heights.at(-1) - heights[0]) / total;
    chart = <>
      <Txt bold tone="#ffb978">Desnivel positivo · +{elevationGain(rows)} m</Txt>
      <Txt tone="white">Pendiente promedio · {grade.toFixed(1)} %</Txt>
      <Txt tone="white">Mín. {Math.round(low)} m · Máx. {Math.round(high)} m</Txt>
      <Svg width="100%" height={127} viewBox="0 0 300 120">
        <Polygon points={x(0) + ",96 " + path + " " + x(total) + ",96"} fill="#72583b" />
        {[30, 64].map(h => <Line key={h} x1="8" x2="292" y1={h} y2={h} stroke="#70847c" strokeDasharray="3 3" />)}
        {distanceTicks(total).map(m => (
          <G key={m}>
            <Line x1={x(m)} x2={x(m)} y1={92} y2={98} stroke="white" />
            <SvgText x={x(m)} y={112} fill="white" fontSize={9}
              textAnchor={m === 0 ? "start" : x(m) > 270 ? "end" : "middle"}>
              {total < 1000 ? m + " m" : m / 1000 + " km"}
            </SvgText>
          </G>
        ))}
        <Polyline fill="none" stroke="#ffb978" strokeWidth={2.5}
          points={path} />
        {stops.map(({ meters }, i) => {
          const end = rows.findIndex(([d]) => d >= meters);
          const b = rows[end < 0 ? rows.length - 1 : end];
          const a = rows[Math.max(0, end - 1)];
          const f = Math.max(0, Math.min(1,(meters-a[0])/(b[0]-a[0] || 1)));
          const cy = y(a[1] + f * (b[1] - a[1]));
          return <G key={i}><Line x1={x(meters)} x2={x(meters)} y1={cy} y2={96} stroke="#ffb978" strokeDasharray="3 2" /><Circle cx={x(meters)} cy={cy} r={3.5} fill="#ffb978" /></G>;
        })}
      </Svg>
      <Txt tone="white">Distancia · 0 a {(total / 1000).toFixed(2)} km</Txt>
    </>;
  }
  return <Card dark>
    <Txt bold size={20} tone="white">Perfil altimétrico</Txt>
    {chart || <Txt tone="white">{error || "Consultando elevaciones…"}</Txt>}
    {!!error && <Button secondary onPress={() => { setError(""); retry(attempt + 1); }}>Reintentar</Button>}
    {rows?.length >= 2 && stops.map(({ name, meters }, i) => <Txt key={i} tone="white">{name} · {(meters / 1000).toFixed(2)} km · {Math.round(rows?.find(([m]) => m >= meters)?.[1] ?? rows?.at(-1)?.[1])} m s. n. m.</Txt>)}
  </Card>;
}
