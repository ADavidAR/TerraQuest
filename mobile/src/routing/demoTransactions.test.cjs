const test = require("node:test");
const assert = require("node:assert/strict");

async function fixture() {
  const { localTransactions } = await import(
    "../../backend-local/transactions.mjs"
  );
  const data = new Map();
  const storage = {
    getItem: (key) => data.get(key),
    setItem: (key, val) => data.set(key, val),
  };
  const events = [
    { id: "raid", price: 19.99, seats: 2 },
    { id: "free", price: 0, seats: 1 },
  ];
  return () => localTransactions(storage, events);
}
test("inscripción local atómica: doble toque, último cupo, gratuidad, ingreso y reapertura", async () => {
  const reload = await fixture(),
    run = reload();
  const register = { type: "register", id: "raid", method: "Tarjeta" };
  await Promise.all([
    run("a@test.local", "explorador", register),
    run("a@test.local", "explorador", register),
  ]);
  const b = await run("b@test.local", "explorador", register);
  assert.equal(b.events[0].seats, 0);
  await assert.rejects(run("c@test.local", "explorador", register), /cupos/);
  const a = await reload()("a@test.local", "explorador");
  assert.equal(a.entries.length, 1);
  assert.notEqual(a.entries[0].bib, b.entries[0].bib);
  assert.equal(a.entries[0].cents, 1999);
  const free = await run("a@test.local", "explorador", {
    ...register,
    id: "free",
  });
  assert.equal(free.entries[1].method, "Gratuita");
  const organizer = await run("explorador@terraquest.local", "organizador");
  assert.equal(organizer.gross, 3998);
  assert.deepEqual(organizer.entries, []);
});
test("planes y facturas sobreviven al reinicio y quedan aislados por cuenta", async () => {
  const reload = await fixture(),
    run = reload();
  const action = { type: "subscribe", plan: "Fuji" };
  await assert.rejects(
    run("a@test.local", "explorador", action),
    /organizadora/,
  );
  await Promise.all([
    run("o@test.local", "organizador", action),
    run("o@test.local", "organizador", action),
  ]);
  await run("o@test.local", "organizador", {
    type: "method",
    method: "Cuenta personal",
  });
  const account = await reload()("o@test.local", "organizador");
  assert.equal(account.plan, "Fuji");
  assert.equal(account.invoices.length, 1);
  assert.equal(account.invoices[0].cents, 1999);
  assert.equal(account.method, "Cuenta personal");
});
test("una expedición activa conserva identidad y checkpoints al reabrir sin red", async () => {
  const reload = await fixture(),
    run = reload();
  const start = {
    type: "start",
    trail: {
      id: "picacho",
      checkpoints: [
        [0, 1],
        [1, 2],
      ],
    },
  };
  const active = await run("a@test.local", "explorador", start);
  const repeat = await run("a@test.local", "explorador", start);
  assert.equal(active.expeditionId, repeat.expeditionId);
  await assert.rejects(
    run("a@test.local", "explorador", { ...start, trail: { id: "otra" } }),
    /activa/,
  );
  const visit = { type: "visit", id: active.expeditionId, point: 0 };
  await Promise.all([
    run("a@test.local", "explorador", visit),
    run("a@test.local", "explorador", visit),
  ]);
  assert.deepEqual((await reload()("a@test.local", "explorador")).visits, [0]);
  assert.equal((await run("b@test.local", "explorador")).activeTrailId, null);
  await run("a@test.local", "explorador", {
    type: "finish",
    id: active.expeditionId,
  });
  assert.equal(
    (await reload()("a@test.local", "explorador")).activeTrailId,
    null,
  );
});
