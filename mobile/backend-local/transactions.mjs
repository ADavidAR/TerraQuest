export const planPrices = { Celaque: 499, Fuji: 1999, Everest: 3999 };
const demoOrganizer = "explorador@terraquest.local";
const key = "terraquest.demo.transactions.v1";

export function localTransactions(storage, baseEvents) {
  let queue = Promise.resolve();
  async function run(email, role, action = {}) {
    const db = JSON.parse(
      (await storage.getItem(key)) ||
        '{"accounts":{},"events":[],"tickets":[]}',
    );
    const user = (db.accounts[email] ||= {
      invoices: [],
      plan: null,
      method: null,
      active: null,
    });
    const events = [...db.events, ...baseEvents];
    const owner = (e) => e.owner || demoOrganizer;
    const reservations = new Map();
    for (const ticket of db.tickets) {
      reservations.set(
        ticket.eventId,
        (reservations.get(ticket.eventId) || 0) + 1,
      );
    }
    const remaining = (event) =>
      event.seats - (reservations.get(event.id) || 0);
    const { type, trail } = action;
    if (
      ["publish", "subscribe", "method"].includes(type) &&
      role !== "organizador"
    )
      throw new Error("Se requiere una cuenta organizadora.");
    if (type === "publish" && !events.some((e) => e.id === action.event.id)) {
      const event = { ...action.event, owner: email };
      db.events.unshift(event);
      events.unshift(event);
    }
    if (
      type === "register" &&
      !db.tickets.some((t) => t.email === email && t.eventId === action.id)
    ) {
      const event = events.find((e) => e.id === action.id);
      if (!event || remaining(event) < 1)
        throw new Error("No hay cupos disponibles.");
      reservations.set(event.id, (reservations.get(event.id) || 0) + 1);
      db.tickets.push({
        eventId: event.id,
        email,
        bib: "TQ-" + String(db.tickets.length + 85).padStart(3, "0"),
        method: event.price ? action.method : "Gratuita",
        cents: Math.round(event.price * 100),
      });
    }
    if (type === "subscribe" && user.plan !== action.plan) {
      if (!Object.hasOwn(planPrices, action.plan))
        throw new Error("Plan desconocido.");
      user.plan = action.plan;
      user.invoices.push({
        plan: user.plan,
        cents: planPrices[user.plan],
        date: new Date().toISOString(),
      });
    }
    if (type === "method") user.method = action.method;
    if (type === "start") {
      if (user.active && user.active.trail.id !== trail.id)
        throw new Error("Finaliza primero tu expedición activa.");
      user.active ||= {
        id: Date.now().toString(36) + Math.random().toString(36).slice(2),
        trail,
        visits: [],
      };
    }
    if (type === "visit") {
      if (!user.active || user.active.id !== action.id)
        throw new Error("La expedición ya no está activa.");
      if (
        !Number.isInteger(action.point) ||
        !user.active.trail.checkpoints?.[action.point]
      )
        throw new Error("El checkpoint no pertenece a esta ruta.");
      if (!user.active.visits.includes(action.point))
        user.active.visits.push(action.point);
    }
    if (type === "finish" && user.active?.id === action.id) user.active = null;
    if (type) await storage.setItem(key, JSON.stringify(db));
    const entries = db.tickets
      .filter((t) => t.email === email)
      .map((t) => ({ ...events.find((e) => e.id === t.eventId), ...t }));
    const owned = new Set(
      events.filter((e) => owner(e) === email).map((e) => e.id),
    );
    const gross = db.tickets
      .filter((t) => owned.has(t.eventId))
      .reduce((sum, t) => sum + t.cents, 0);
    return {
      entries,
      events: events.map((e) => ({ ...e, seats: remaining(e) })),
      plan: user.plan,
      method: user.method,
      invoices: user.invoices,
      gross,
      activeTrailId: user.active?.trail.id ?? null,
      expeditionId: user.active?.id ?? null,
      visitsTrailId: user.active?.trail.id ?? null,
      visits: user.active?.visits || [],
      activeRoute: user.active?.trail ?? null,
    };
  }
  return (email, role, action) => {
    const result = queue.then(() =>
      run(email.trim().toLowerCase(), role, action),
    );
    queue = result.catch(() => {});
    return result;
  };
}
