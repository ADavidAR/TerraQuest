import storage from "../routing/storage";

const key = (email) =>
  "terraquest.expeditions.v1:" + email.trim().toLowerCase();
let pending = Promise.resolve();

export async function readCompletions(email) {
  return JSON.parse((await storage.getItem(key(email))) || "[]");
}

export function recordCompletion(email, expeditionId, trail) {
  const task = pending.then(async () => {
    const history = await readCompletions(email);
    if (history.some((entry) => entry.id === expeditionId)) return history;
    const next = [
      ...history,
      { id: expeditionId, trailId: trail.id, km: trail.km },
    ];
    await storage.setItem(key(email), JSON.stringify(next));
    return next;
  });
  pending = task.catch(() => {});
  return task;
}
