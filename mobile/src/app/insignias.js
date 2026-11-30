import { useState } from "react";
import { Image, Pressable } from "react-native";
import { Page, Card, Row, Txt, Chips, Sheet } from "../lib/ui";
import { useSession, badges } from "../lib/session";

const artwork = {
  "Leyenda Andes": require("../../assets/field/andes.png"),
  "Cima 3,000 m": require("../../assets/field/cima.png"),
  "Primeros 10K": require("../../assets/field/diez.png"),
  Madrugador: require("../../assets/field/sol.png"),
};

export default function Insignias() {
  const { equipment } = useSession(),
    [tier, filter] = useState("Todas"),
    [badge, open] = useState(null);
  return (
    <Page title="Registro de conquistas" kicker="Insignias y logros">
      <Card blue>
        <Txt bold size={23}>
          {badges.length} insignias obtenidas
        </Txt>
        <Txt>{equipment.length} equipadas en tu perfil</Txt>
      </Card>
      <Chips
        items={["Todas", "Oro", "Plata", "Bronce"]}
        value={tier}
        onChange={filter}
      />
      {["Oro", "Plata", "Bronce"]
        .filter((t) => tier === "Todas" || t === tier)
        .map((t) => (
          <Card key={t}>
            <Txt bold size={20}>
              {t}
            </Txt>
            <Row>{badges
              .filter((b) => b.tier === t)
              .map((b) => (
                <Pressable key={b.name} accessibilityRole="button" onPress={() => open(b)} style={{alignItems:"center",gap:8,padding:12,borderRadius:10,backgroundColor:"#e7f0f4"}}>
                  <Image source={artwork[b.name]} style={{width:48,height:48}} />
                  <Txt bold size={13}>{b.name}</Txt>
                </Pressable>
              ))}</Row>
          </Card>
        ))}
      {badge && (
        <Sheet title={badge.name} onClose={() => open(null)}>
          <Image source={artwork[badge.name]} style={{width:72,height:72}} />
          <Txt bold>Rareza · {badge.tier}</Txt>
          <Txt>{badge.goal}</Txt>
        </Sheet>
      )}
    </Page>
  );
}
