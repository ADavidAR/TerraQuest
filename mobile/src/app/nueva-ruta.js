import { useState } from "react";
import { router } from "expo-router";
import { Switch } from "react-native";
import { Page, Card, Row, Txt, Button, Chips, Field, Sheet } from "../lib/ui";
import { useSession, forest } from "../lib/session";

import Terrain from "../lib/Terrain";
export default function NuevaRuta() {
  const { update } = useSession(),
    [points, draw] = useState([]),
    [name, setName] = useState(""),
    [description, describe] = useState(""),
    [km, distance] = useState(""),
    [time, duration] = useState(""),
    [level, setLevel] = useState("Moderado"),
    [visible, publish] = useState(true),
    [modal, open] = useState(""),
    [error, fail] = useState("");
  function save() {
    if (
      points.length < 2 ||
      !name.trim() ||
      !(Number(km) > 0) ||
      !Number.isFinite(Number(km)) ||
      !time.trim()
    ) {
      fail("Marca al menos dos puntos e indica nombre, distancia y duración.");
      return;
    }
    const r = {
      id: "ruta-" + Date.now(),
      name: name.trim(),
      description,
      place: "Ruta del organizador",
      photo: forest,
      km: Number(km),
      gain: 0,
      time,
      level,
      points,
      public: visible,
    };
    update((p) => ({ routes: [r, ...p.routes], raidTrail: r }));
    router.dismissTo("/crear-raid");
  }
  return (
    <Page
      title="Nueva ruta"
      kicker="Trazado manual"
      tabsVisible={false}
      onBack={() => open("Salir sin guardar")}
    >
      <Txt>Toca el mapa esquemático para dibujar el recorrido de prueba.</Txt>
      <Terrain points={points} onAdd={(p) => draw((old) => [...old, p])} />
      <Txt bold>{points.length} puntos marcados</Txt>
      <Row>
        <Button
          secondary
          disabled={!points.length}
          onPress={() => draw(points.slice(0, -1))}
        >
          Deshacer punto
        </Button>
        <Button
          secondary
          disabled={!points.length}
          onPress={() => open("Limpiar trazado")}
        >
          Limpiar trazado
        </Button>
      </Row>
      <Card>
        <Field label="Nombre de la ruta" value={name} onChangeText={setName} />
        <Field
          label="Descripción"
          multiline
          value={description}
          onChangeText={describe}
        />
        <Field
          label="Distancia (km)"
          keyboardType="decimal-pad"
          value={km}
          onChangeText={(v) => distance(v.replace(",", "."))}
        />
        <Field
          label="Tiempo estimado"
          placeholder="5 h 45 min"
          value={time}
          onChangeText={duration}
        />
        <Chips
          items={["Fácil", "Moderado", "Difícil"]}
          value={level}
          onChange={setLevel}
        />
        <Row>
          <Switch value={visible} onValueChange={publish} />
          <Txt>Ruta pública en el catálogo</Txt>
        </Row>
      </Card>
      {!!error && <Txt>{error}</Txt>}
      <Button onPress={save}>Guardar y usar en el raid</Button>
      {!!modal && (
        <Sheet title={modal} onClose={() => open("")}>
          <Txt>
            {modal === "Limpiar trazado"
              ? "Se borrarán los puntos marcados."
              : "Se perderán los cambios de esta ruta."}
          </Txt>
          <Button
            onPress={() => {
              if (modal === "Limpiar trazado") draw([]);
              else router.dismissTo("/seleccionar-ruta");
              open("");
            }}
          >
            Confirmar
          </Button>
        </Sheet>
      )}
    </Page>
  );
}
