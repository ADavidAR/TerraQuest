import { useState } from "react";
import { router } from "expo-router";
import { Switch } from "react-native";
import {
  Page,
  Card,
  Row,
  Txt,
  Button,
  Field,
  Hero,
  Sheet,
  color,
} from "../components/ui";
import { useSession, forest } from "../lib/session";

import { signIn } from "../../backend-local/localAccounts";

export default function Login() {
  const [email, setEmail] = useState(""),
    [password, setPassword] = useState(""),
    [visible, show] = useState(false),
    [accepted, accept] = useState(false),
    [modal, setModal] = useState(""),
    [error, fail] = useState("");
  const { enterSession } = useSession();
  async function enter() {
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email) || !password || !accepted) {
      fail(
        "Introduce un correo válido, tu contraseña y acepta los protocolos.",
      );
      return;
    }
    try {
      const { profile, catalogToken } = await signIn(email, password);
      await enterSession(email, profile, catalogToken);
    } catch (e) {
      fail(e.message);
      return;
    }
  }
  return (
    <Page
      title="Tu ruta empieza aquí."
      kicker="Acceso de explorador"
      tabsVisible={false}
    >
      <Hero source={forest} tag="TERRAQUEST" title="Credencial de campo" />
      <Card>
        <Field
          label="Correo electrónico"
          keyboardType="email-address"
          autoCapitalize="none"
          value={email}
          onChangeText={setEmail}
        />
        <Field
          label="Contraseña"
          secureTextEntry={!visible}
          value={password}
          onChangeText={setPassword}
        />
        <Button secondary onPress={() => show(!visible)}>
          {visible ? "Ocultar contraseña" : "Mostrar contraseña"}
        </Button>
        <Row>
          <Switch value={accepted} onValueChange={accept} />
          <Txt>Acepto los protocolos de campo</Txt>
        </Row>
        <Button secondary onPress={() => setModal("Protocolos de campo")}>
          Leer protocolos
        </Button>
        {!!error && <Txt tone={color.orange}>{error}</Txt>}
        <Button onPress={enter}>Iniciar sesión</Button>
      </Card>
      <Button secondary onPress={() => router.push("/registro")}>
        Crear cuenta
      </Button>
      <Button secondary onPress={() => setModal("Recuperar contraseña")}>
        Olvidé mi contraseña
      </Button>
      {!!modal && (
        <Sheet title={modal} onClose={() => setModal("")}>
          <Txt>
            {modal === "Recuperar contraseña"
              ? "La recuperación por correo estará disponible al conectar el servicio de cuentas."
              : "Revisa el recorrido y la dificultad antes de salir. Descarga los mapas que necesites y lleva agua."}
          </Txt>
        </Sheet>
      )}
    </Page>
  );
}
