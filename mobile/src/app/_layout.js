import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { SessionProvider, useSession } from "../lib/session";

function Navigation() {
  const { signedIn } = useSession();
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Protected guard={!signedIn}>
        <Stack.Screen name="index" />
        <Stack.Screen name="registro" />
      </Stack.Protected>
      <Stack.Protected guard={!!signedIn}>
        {[
          "mapa",
          "explorar",
          "eventos",
          "catalogo",
          "crear-raid",
          "seleccionar-ruta",
          "nueva-ruta",
          "resumen",
          "pago",
          "dorsal",
          "misiones",
          "insignias",
          "perfil",
          "planes",
        ].map((name) => (
          <Stack.Screen key={name} name={name} />
        ))}
      </Stack.Protected>
    </Stack>
  );
}
export default function Layout() {
  return (
    <SessionProvider>
      <StatusBar style="dark" />
      <Navigation />
    </SessionProvider>
  );
}
