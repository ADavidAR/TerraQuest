import { useState } from "react";
import { router } from "expo-router";
import { Page, Card, Txt, Button, Chips, Sheet, color } from "../lib/ui";
import { useSession } from "../lib/session";

const challenges = [
  [
    "Rutina isométrica de core",
    "Fácil",
    "Completa una sesión de 15 minutos.",
    120,
  ],
  [
    "Dorsiflexión y propiocepción",
    "Moderado",
    "Practica el equilibrio y la movilidad durante 10 minutos.",
    80,
  ],
  [
    "Carga táctica de hidratación",
    "Difícil",
    "Completa una caminata de 20 minutos con tu mochila.",
    95,
  ],
];
export default function Misiones() {
  const { mission, update } = useSession(),
    [level, setLevel] = useState("Todas"),
    [modal, open] = useState(null);
  return (
    <Page title="Centro de misiones" kicker="Desafíos del explorador">
      <Chips
        items={["Desafíos", "Raids de gremio"]}
        value="Desafíos"
        onChange={(v) => v === "Raids de gremio" && router.push("/catalogo")}
      />
      <Card dark>
        <Txt bold size={21} tone="white">
          {mission || "Preparación de montaña"}
        </Txt>
        <Txt tone="white">
          {mission
            ? "Desafío en curso"
            : "Elige un objetivo para tu próxima salida."}
        </Txt>
      </Card>
      <Button secondary onPress={() => open("Filtros")}>
        Dificultad · {level}
      </Button>
      {challenges
        .filter((x) => level === "Todas" || x[1] === level)
        .map((c) => (
          <Card key={c[0]}>
            <Txt tone={color.orange} bold>
              {c[1]} · +{c[3]} XP
            </Txt>
            <Txt size={20} bold>
              {c[0]}
            </Txt>
            <Txt>{c[2]}</Txt>
            <Button secondary onPress={() => open(c)}>
              Ver actividad
            </Button>
          </Card>
        ))}
      {modal && (
        <Sheet
          title={modal === "Filtros" ? "Filtrar desafíos" : modal[0]}
          onClose={() => open(null)}
        >
          {modal === "Filtros" ? (
            <Chips
              items={["Todas", "Fácil", "Moderado", "Difícil"]}
              value={level}
              onChange={setLevel}
            />
          ) : (
            <>
              <Txt>{modal[2]}</Txt>
              <Button
                onPress={() => {
                  update({ mission: mission === modal[0] ? null : modal[0] });
                  open(null);
                }}
              >
                {mission === modal[0]
                  ? "Terminar actividad"
                  : "Comenzar actividad"}
              </Button>
            </>
          )}
        </Sheet>
      )}
    </Page>
  );
}
