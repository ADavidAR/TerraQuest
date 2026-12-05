import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { SessionProvider, useSession } from "../lib/session";

function Navigation() {
  const { signedIn, isOrganizer } = useSession();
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
          "resumen",
          "pago",
          "dorsal",
          "misiones",
          "insignias",
          "perfil",
        ].map((name) => (
          <Stack.Screen key={name} name={name} />
        ))}
        <Stack.Protected guard={isOrganizer}>
          <Stack.Screen name="nueva-ruta" />
          <Stack.Screen name="crear-raid" />
          <Stack.Screen name="seleccionar-ruta" />
          <Stack.Screen name="planes" />
        </Stack.Protected>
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
