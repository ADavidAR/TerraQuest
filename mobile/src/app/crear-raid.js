import { useState } from "react";
import { router } from "expo-router";
import { Page, Card, Txt, Button, Chips, Field, Sheet, color } from "../components/ui";
import { useSession, money } from "../lib/session";

const fields = [
  ["name", "Nombre del raid", "Ultra Trail Celaque"],
  ["start", "Fecha de inicio", "AAAA-MM-DD"],
  ["end", "Fecha de fin", "AAAA-MM-DD"],
  ["time", "Hora de salida", "06:00"],
  ["capacity", "Cupos", "100"],
  ["price", "Precio en USD", "0.00"],
  ["contact", "Contacto (opcional)", "Correo o teléfono"],
];
function validDate(s) {
  if (!/^\d{4}-\d\d-\d\d$/.test(s)) return false;
  const d = new Date(s + "T00:00:00Z");
  return Number.isFinite(d.getTime()) && d.toISOString().startsWith(s);
}
export default function CrearRaid() {
  const { draft, raidTrail, update, transact } = useSession(),
    [modal, open] = useState(""),
    [error, fail] = useState("");
  const change = (k, v) => update((p) => ({ draft: { ...p.draft, [k]: v } }));
  function review() {
    if (
      !draft.name?.trim() ||
      !validDate(draft.start) ||
      !validDate(draft.end) ||
      draft.end < draft.start ||
      !/^([01]\d|2[0-3]):[0-5]\d$/.test(draft.time || "") ||
      !/^\d+$/.test(draft.capacity || "") ||
      Number(draft.capacity) < 1 ||
      !/^\d+(\.\d{1,2})?$/.test(draft.price || "")
    ) {
      fail(
        "Revisa el nombre, las fechas, la hora (HH:MM), los cupos y el precio.",
      );
      return;
    }
    fail("");
    open("Publicar raid");
  }
  const [publishing, setPublishing] = useState(false);
  async function publish() {
    const e = {
      id: "raid-" + Date.now(),
      name: draft.name.trim(),
      date: draft.start,
      price: Number(draft.price),
      seats: Number(draft.capacity),
      trail: raidTrail,
      end: draft.end,
      time: draft.time,
      mode: draft.mode || "Trail",
      contact: draft.contact,
    };
    setPublishing(true);
    try { await transact({ type: "publish", event: e }); }
    catch (err) { fail(err.message); open(""); return; }
    finally { setPublishing(false); }
    update({ event: e, draft: {} });
    open("");
    router.replace("/catalogo");
  }
  return (
    <Page
      title="Nuevo raid"
      kicker="Organizar evento"
      tabsVisible={false}
      onBack={() =>
        Object.keys(draft).length
          ? open("Descartar borrador")
          : router.replace("/explorar")
      }
    >
      <Card>
        {fields.map(([k, l, h]) => (
          <Field
            key={k}
            label={l}
            placeholder={h}
            value={draft[k] || ""}
            keyboardType={
              ["capacity", "price"].includes(k) ? "decimal-pad" : "default"
            }
            onChangeText={(v) => change(k, v)}
          />
        ))}
        <Txt bold>Modalidad</Txt>
        <Chips
          items={["Trail", "Senderismo"]}
          value={draft.mode || "Trail"}
          onChange={(v) => change("mode", v)}
        />
      </Card>
      <Card blue>
        <Txt bold>Ruta seleccionada</Txt>
        <Txt>{raidTrail.name}</Txt>
        <Button secondary onPress={() => router.push("/seleccionar-ruta")}>
          Cambiar ruta
        </Button>
      </Card>
      {!!error && <Txt tone={color.orange}>{error}</Txt>}
      <Button onPress={review}>Publicar raid</Button>
      {!!modal && (
        <Sheet title={modal} onClose={() => open("")}>
          {modal === "Publicar raid" ? (
            <>
              <Txt>
                {draft.name} · {raidTrail.name}
              </Txt>
              <Txt>
                {draft.start} a {draft.end} · {draft.capacity} cupos ·{" "}
                {money(draft.price)}
              </Txt>
              <Button disabled={publishing} onPress={publish}>Confirmar publicación local</Button>
            </>
          ) : (
            <Button
              onPress={() => {
                update({ draft: {} });
                router.replace("/explorar");
              }}
            >
              Descartar cambios
            </Button>
          )}
        </Sheet>
      )}
    </Page>
  );
}
