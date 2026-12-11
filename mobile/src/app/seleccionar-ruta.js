import { useState } from "react";
import { router } from "expo-router";
import { Page, Card, Txt, Button, Field } from "../components/ui";
import { useSession } from "../lib/session";

export default function SeleccionarRuta() {
  const { routes, raidTrail, update } = useSession(),
    [id, choose] = useState(raidTrail.id),
    [q, search] = useState("");
  const selected = routes.find((r) => r.id === id) || raidTrail,
    found = routes.filter((r) =>
      r.name.toLowerCase().includes(q.toLowerCase()),
    );
  return (
    <Page title="Seleccionar ruta" kicker="Crear raid" tabsVisible={false}>
      <Field label="Buscar sendero" value={q} onChangeText={search} />
      <Button secondary onPress={() => router.push("/nueva-ruta")}>
        ＋ Crear nueva ruta
      </Button>
      <Txt bold>Rutas registradas ({found.length})</Txt>
      {found.map((r) => (
        <Card key={r.id} blue={selected.id === r.id}>
          <Txt bold size={19}>
            {r.name}
          </Txt>
          <Txt>
            {r.km} km · {r.level}
          </Txt>
          <Button secondary onPress={() => choose(r.id)}>
            {selected.id === r.id ? "✓ Seleccionada" : "Elegir ruta"}
          </Button>
        </Card>
      ))}
      {!found.length && <Txt>No hay senderos con ese nombre.</Txt>}
      <Button
        onPress={() => {
          update({ raidTrail: selected });
          router.dismissTo("/crear-raid");
        }}
      >
        Confirmar ruta seleccionada
      </Button>
    </Page>
  );
}
