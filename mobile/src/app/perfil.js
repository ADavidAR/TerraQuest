import { useState } from "react";
import { router } from "expo-router";
import { View, Image, Pressable } from "react-native";
import { Page, Card, Row, Txt, Button, Chips, Field, Sheet, color } from "../components/ui";
import { useSession, badges } from "../lib/session";

import { expeditionStats } from "../lib/missions";

function BadgeRow({ badge, selected }) {
  return (
    <Row>
      <Image
        accessible={false}
        source={badge.artwork}
        resizeMode="contain"
        style={{ width: 42, height: 42 }}
      />
      <Txt bold>{badge.name}</Txt>
      {selected && <Txt bold>✓</Txt>}
    </Row>
  );
}

export default function Perfil() {
  const { profile, equipment, entries, update, completions, isOrganizer, editProfile, signOut } = useSession(),
    [modal, open] = useState(""),
    [name, setName] = useState(profile.name),
    [country, setCountry] = useState(profile.country),
    [saving, setSaving] = useState(false),
    [error, setError] = useState(""),
    [alias, edit] = useState(profile.alias),
    [specialty, setSpecialty] = useState(profile.specialty);
  const avatarLetters = Array.from((profile.alias?.trim() || profile.name?.trim() || "EX").normalize("NFC")).slice(0, 2).join("").toLocaleUpperCase("es");
  const stats = expeditionStats(completions);
  return (
    <Page title="Perfil del explorador" kicker="Credencial de campo">
      <Card blue>
        <Row>
          <View accessible={false} style={{ width: 72, height: 72, borderRadius: 36, alignItems: "center", justifyContent: "center", backgroundColor: color.ink }}>
            <Txt bold size={26} tone={color.white}>{avatarLetters}</Txt>
          </View>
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
            setError("");
            setName(profile.name);
            setCountry(profile.country);
            edit(profile.alias);
            setSpecialty(profile.specialty);
            open("Editar perfil");
          }}
        >
          Editar perfil
        </Button>
        <Button secondary onPress={signOut}>Cerrar sesión</Button>
      </Card>
      <Card>
        <Txt bold size={21}>
          Insignias equipadas ({equipment.length}/3)
        </Txt>
        {equipment.map((name) => {
          const badge = badges.find((item) => item.name === name);
          return badge && <BadgeRow key={name} badge={badge} />;
        })}
        {equipment.length === 0 && <Txt>No tienes insignias equipadas.</Txt>}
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
        <Sheet title={modal} onClose={() => { if (!saving) open(""); }}>
          {modal === "Editar perfil" ? (
            <>
              <Field label="Nombre completo" value={name} onChangeText={setName} />
              <Field label="País" value={country} onChangeText={setCountry} />
              <Field label="Alias" value={alias} onChangeText={edit} />
              <Chips
                items={["Senderismo", "Trail running"]}
                value={specialty}
                onChange={setSpecialty}
              />
              {!!error && <Txt tone={color.orange}>{error}</Txt>}
              <Button
                disabled={saving || !alias.trim() || !name.trim() || !country.trim()}
                onPress={async () => {
                  setSaving(true);
                  setError("");
                  try {
                    await editProfile({ name, alias, country, specialty });
                    open("");
                  } catch {
                    setError("No se pudo guardar el perfil. Inténtalo de nuevo.");
                  } finally {
                    setSaving(false);
                  }
                }}
              >
                {saving ? "Guardando…" : "Guardar cambios"}
              </Button>
            </>
          ) : modal === "Gestionar mochila" ? (
            badges.map((badge) => {
              const selected = equipment.includes(badge.name);
              const disabled = !selected && equipment.length >= 3;
              return (
                <Pressable
                  key={badge.name}
                  accessibilityRole="checkbox"
                  accessibilityLabel={badge.name}
                  accessibilityState={{ checked: selected, disabled }}
                  disabled={disabled}
                  onPress={() =>
                    update({
                      equipment: selected
                        ? equipment.filter((name) => name !== badge.name)
                        : [...equipment, badge.name],
                    })
                  }
                  style={({ pressed }) => ({
                    borderWidth: 1,
                    borderColor: color.controlBorder,
                    backgroundColor: selected ? color.sky : color.white,
                    borderRadius: 9,
                    padding: 10,
                    opacity: disabled ? 0.45 : pressed ? 0.8 : 1,
                  })}
                >
                  <BadgeRow badge={badge} selected={selected} />
                </Pressable>
              );
            })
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
