import { planPrices } from "../../backend-local/transactions.mjs";
import { useState } from "react";
import { Page, Card, Txt, Button, Chips, Hero, Sheet } from "../components/ui";
import { useSession, money, forest } from "../lib/session";

const plans = [
  ["Celaque", planPrices.Celaque / 100, "3 eventos activos por mes"],
  ["Fuji", planPrices.Fuji / 100, "10 eventos activos por mes"],
  ["Everest", planPrices.Everest / 100, "Más de 20 eventos activos por mes"],
];
export default function Planes() {
  const { plan, method, transact, invoices, gross } = useSession(),
    [selected, choose] = useState(plan || "Fuji"),
    [modal, open] = useState(""),
    [choice, setChoice] = useState(method || "Cuenta personal");
  const [error, fail] = useState(""), [busy, setBusy] = useState(false);
  async function save(action) {
    setBusy(true);
    try { await transact(action); open(""); }
    catch (e) { fail(e.message); }
    finally { setBusy(false); }
  }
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
        <Txt>Ingresos brutos {money(gross / 100)}</Txt>
        <Txt>Comisión local · 0 %</Txt>
        <Txt bold>Neto disponible {money(gross / 100)}</Txt>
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
        {invoices.length ? invoices.map((bill,i) => <Txt key={i}>Factura {i+1} · {bill.date.slice(0,10)} · {bill.plan} · {money(bill.cents/100)} USD</Txt>) : <Txt>Aún no hay facturas emitidas.</Txt>}
      </Card>
      {!!modal && (
        <Sheet title={modal} onClose={() => { fail(""); open(""); }}>
          {!!error && <Txt>{error}</Txt>}
          {modal === "Método de cobro" ? (
            <>
              <Chips
                items={["Cuenta personal", "Proveedor externo"]}
                value={choice}
                onChange={setChoice}
              />
              <Button
                disabled={busy} onPress={() => save({ type: "method", method: choice })}
              >
                Guardar selección
              </Button>
            </>
          ) : (
            <>
              <Txt>
                Plan {selected} · {money(current[1])} USD al mes. La selección
                no genera cargos.
              </Txt>
              <Button
                disabled={busy} onPress={() => save({ type: "subscribe", plan: selected })}
              >
                Confirmar plan
              </Button>
            </>
          )}
        </Sheet>
      )}
    </Page>
  );
}
