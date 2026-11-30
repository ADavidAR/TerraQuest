import { useState } from "react";
import { Page, Card, Txt, Button, Chips, Hero, Sheet } from "../lib/ui";
import { useSession, money, forest } from "../lib/session";

const plans = [
  ["Celaque", 4.99, "3 eventos activos por mes"],
  ["Fuji", 19.99, "10 eventos activos por mes"],
  ["Everest", 39.99, "Más de 20 eventos activos por mes"],
];
export default function Planes() {
  const { plan, method, update } = useSession(),
    [selected, choose] = useState(plan || "Fuji"),
    [modal, open] = useState(""),
    [choice, setChoice] = useState(method || "Cuenta de prueba");
  const current = plans.find((p) => p[0] === selected);
  return (
    <Page title="Planes de organizador" kicker="Suscripción y facturación">
      <Hero
        source={forest}
        title="Gremio de organizadores"
        tag={plan ? "PLAN " + plan.toUpperCase() : "TEMPORADA DE MONTAÑA"}
      />
      {plans.map(([name, price, detail]) => (
        <Card key={name} blue={selected === name}>
          <Txt bold size={21}>
            Plan {name}
          </Txt>
          <Txt>
            {money(price)} USD/mes · {detail}
          </Txt>
          <Button secondary onPress={() => choose(name)}>
            {selected === name ? "✓ Seleccionado" : "Seleccionar " + name}
          </Button>
        </Card>
      ))}
      <Button
        disabled={plan === selected}
        onPress={() => open("Confirmar selección de plan")}
      >
        {plan === selected ? "Plan activo" : "Suscribirme a " + selected}
      </Button>
      <Card blue>
        <Txt bold size={19}>
          Resumen de facturación y cobro
        </Txt>
        <Txt>Ingresos brutos $0.00</Txt>
        <Txt>Comisión $0.00</Txt>
        <Txt bold>Neto disponible $0.00</Txt>
      </Card>
      <Card>
        <Txt bold>Método de cobro</Txt>
        <Txt>{method || "Sin configurar"}</Txt>
        <Button secondary onPress={() => open("Método de cobro")}>
          Configurar
        </Button>
      </Card>
      <Card>
        <Txt bold>Datos fiscales</Txt>
        <Txt>Pendientes de registro</Txt>
        <Txt bold>Historial de facturas</Txt>
        <Txt>Aún no hay facturas emitidas.</Txt>
      </Card>
      {!!modal && (
        <Sheet title={modal} onClose={() => open("")}>
          {modal === "Método de cobro" ? (
            <>
              <Chips
                items={["Cuenta de prueba", "Proveedor de prueba"]}
                value={choice}
                onChange={setChoice}
              />
              <Button
                onPress={() => {
                  update({ method: choice });
                  open("");
                }}
              >
                Guardar selección
              </Button>
            </>
          ) : (
            <>
              <Txt>
                Plan {selected} · {money(current[1])} USD al mes. La selección
                es de prueba y no genera cargos.
              </Txt>
              <Button
                onPress={() => {
                  update({ plan: selected });
                  open("");
                }}
              >
                Confirmar plan de prueba
              </Button>
            </>
          )}
        </Sheet>
      )}
    </Page>
  );
}
