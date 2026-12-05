import { useState } from "react";
import { router } from "expo-router";
import { Page, Card, Txt, Chips } from "../components/ui";
import { useSession } from "../lib/session";
import { expeditionStats, missions } from "../lib/missions";

export default function Misiones() {
  const { completions } = useSession();
  const [filter, setFilter] = useState("Todas");
  const goals = missions(expeditionStats(completions));
  const completed = goals.filter((goal) => goal.value >= goal.target).length;
  return (
    <Page title="Centro de misiones" kicker="Desafíos del explorador">
      <Chips
        items={["Desafíos", "Raids de gremio"]}
        value="Desafíos"
        onChange={(value) =>
          value === "Raids de gremio" && router.push("/catalogo")
        }
      />
      <Card dark>
        <Txt bold tone="white">
          {completed} de {goals.length} misiones completadas
        </Txt>
        <Txt tone="white">
          Tu progreso se actualiza al finalizar cada expedición.
        </Txt>
      </Card>
      <Chips
        items={["Todas", "Pendientes", "Completadas"]}
        value={filter}
        onChange={setFilter}
      />
      {goals.map(({ name, goal, target, value, unit = "" }) => {
        const done = value >= target;
        if (
          (filter === "Completadas" && !done) ||
          (filter === "Pendientes" && done)
        )
          return null;
        return (
          <Card key={name}>
            <Txt bold size={20}>
              {name}
            </Txt>
            <Txt>{goal}</Txt>
            <Txt>
              {done ? "✓ Completada" : "Pendiente"} ·{" "}
              {Number(Math.min(target, value).toFixed(3))} / {target}
              {unit}
            </Txt>
          </Card>
        );
      })}
      {filter === "Completadas" && !completed && (
        <Txt>Aún no has completado misiones.</Txt>
      )}
      {filter === "Pendientes" && completed === goals.length && (
        <Txt>Has completado todas las misiones.</Txt>
      )}
    </Page>
  );
}
