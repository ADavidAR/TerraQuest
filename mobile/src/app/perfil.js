import { useState } from "react";
import { router } from "expo-router";
import { View, Image } from "react-native";
import { Page, Card, Row, Txt, Button, Chips, Field, Sheet } from "../lib/ui";
import { useSession, badges, portrait } from "../lib/session";

import { expeditionStats } from "../lib/missions";

export default function Perfil() {
  const { profile, equipment, entries, update, completions, isOrganizer } = useSession(),
    [modal, open] = useState(""),
    [alias, edit] = useState(profile.alias),
    [specialty, setSpecialty] = useState(profile.specialty);
  const stats = expeditionStats(completions);
  return (
    <Page title="Perfil del explorador" kicker="Credencial de campo">
      <Card blue>
        <Row>
          <Image
            source={portrait}
            style={{ width: 72, height: 72, borderRadius: 14 }}
          />
          <View>
            <Txt bold size={21}>
              {profile.alias}
            </Txt>
            <Txt>
              {profile.specialty} · {profile.country}
            </Txt>
          </View>
        </Row>
        <Txt>Expediciones completadas · {stats.count}</Txt>
        <Txt>Rutas diferentes · {stats.distinct}</Txt>
        <Txt>Distancia en rutas completadas · {stats.km.toFixed(2)} km</Txt>
        <Button
          secondary
          onPress={() => {
            edit(profile.alias);
            setSpecialty(profile.specialty);
            open("Editar perfil");
          }}
        >
          Editar perfil
        </Button>
      </Card>
      <Card>
        <Txt bold size={21}>
          Insignias equipadas ({equipment.length}/3)
        </Txt>
        {equipment.map((n) => (
          <Txt key={n}>◆ {n}</Txt>
        ))}
        <Button secondary onPress={() => open("Gestionar mochila")}>
          Gestionar mochila
        </Button>
      </Card>
      {isOrganizer && (
        <Card dark>
          <Txt bold size={20} tone="white">
            Herramientas de organizador
          </Txt>
          <Button onPress={() => router.push("/planes")}>
            Planes y facturación
          </Button>
        </Card>
      )}
      <Button secondary onPress={() => open("Mis dorsales")}>
        Historial de dorsales
      </Button>
      {!!modal && (
        <Sheet title={modal} onClose={() => open("")}>
          {modal === "Editar perfil" ? (
            <>
              <Field label="Alias" value={alias} onChangeText={edit} />
              <Chips
                items={["Senderismo", "Trail running"]}
                value={specialty}
                onChange={setSpecialty}
              />
              <Button
                disabled={!alias.trim()}
                onPress={() => {
                  update({
                    profile: { ...profile, alias: alias.trim(), specialty },
                  });
                  open("");
                }}
              >
                Guardar cambios
              </Button>
            </>
          ) : modal === "Gestionar mochila" ? (
            badges.map((b) => (
              <Button
                key={b.name}
                secondary
                disabled={!equipment.includes(b.name) && equipment.length >= 3}
                onPress={() =>
                  update({
                    equipment: equipment.includes(b.name)
                      ? equipment.filter((n) => n !== b.name)
                      : [...equipment, b.name],
                  })
                }
              >
                {equipment.includes(b.name) ? "✓ " : ""}
                {b.name}
              </Button>
            ))
          ) : entries.length ? (
            entries.map((e) => (
              <Button
                key={e.id}
                secondary
                onPress={() => {
                  update({ event: e });
                  open("");
                  router.push("/dorsal");
                }}
              >
                {e.name}
              </Button>
            ))
          ) : (
            <Txt>Todavía no tienes dorsales.</Txt>
          )}
        </Sheet>
      )}
    </Page>
  );
}
