import { useState } from "react";

import { Page, Card, Txt, Button, Chips, Field } from "../components/ui";
import { useSession } from "../lib/session";

import { register } from "../../backend-local/localAccounts";

export default function Registro() {
  const { enterSession } = useSession(),
    [form, set] = useState({
      name: "",
      alias: "",
      email: "",
      password: "",
      country: "Honduras",
      specialty: "Senderismo",
    }),
    [error, fail] = useState("");
  const change = (key, value) => set({ ...form, [key]: value });
  async function save() {
    if (
      !form.name.trim() ||
      !form.alias.trim() ||
      !/^\S+@\S+\.\S+$/.test(form.email) ||
      form.password.length < 8
    ) {
      fail(
        "Completa nombre, alias, correo y una contraseña de al menos 8 caracteres.",
      );
      return;
    }
    const { name, alias, country, specialty } = form;
    const profile = { name, alias, country, specialty };
    try {
      const account = await register(form.email, form.password, profile);
      await enterSession(form.email, account);
    } catch (e) {
      fail(e.message);
      return;
    }
  }
  return (
    <Page
      title="Crear cuenta de explorador"
      kicker="Registro"
      tabsVisible={false}
    >
      <Card>
        {[
          ["name", "Nombre completo"],
          ["alias", "Alias de explorador"],
          ["email", "Correo electrónico"],
          ["password", "Contraseña"],
        ].map(([k, l]) => (
          <Field
            key={k}
            label={l}
            value={form[k]}
            onChangeText={(v) => change(k, v)}
            secureTextEntry={k === "password"}
            autoCapitalize={k === "name" ? "words" : "none"}
          />
        ))}
      </Card>
      <Card blue>
        <Txt bold>Especialidad de terreno</Txt>
        <Chips
          items={["Senderismo", "Trail running"]}
          value={form.specialty}
          onChange={(v) => change("specialty", v)}
        />
        <Field
          label="País"
          value={form.country}
          onChangeText={(v) => change("country", v)}
        />
      </Card>
      {!!error && <Txt>{error}</Txt>}
      <Button onPress={save}>Comenzar</Button>
    </Page>
  );
}
