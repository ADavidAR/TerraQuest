import { scryptAsync } from "@noble/hashes/scrypt";
import { bytesToHex } from "@noble/hashes/utils";
import storage from "./storage";

const seeds = [
  {
    email: "explorador@terraquest.local",
    digest: "2043774bfe9ca64b4a02bafbeb19cc6fdf78661da39aa51d0a6a27c82ef48729",
    profile: {
      name: "Explorador",
      alias: "Explorador",
      country: "Honduras",
      specialty: "Senderismo",
      role: "organizador",
    },
  },
  {
    email: "senderista@terraquest.local",
    digest: "9e849f03140f2dec15b18127fd6f73481397fc4d81f133c8d48d616f89eb575d",
    profile: {
      name: "Senderista",
      alias: "Senderista",
      country: "Honduras",
      specialty: "Senderismo",
      role: "explorador",
    },
  },
];
const normalize = (email) => email.trim().toLowerCase();
const key = (email) => "terraquest.account.v1:" + email;
async function digest(email, password, scope = "terraquest:") {
  return bytesToHex(
    await scryptAsync(password, scope + email, {
      N: 16384,
      r: 8,
      p: 1,
      dkLen: 32,
    }),
  );
}
async function lookup(email) {
  const seed = seeds.find((account) => account.email === email);
  if (seed) return seed;
  return JSON.parse((await storage.getItem(key(email))) || "null");
}
const profileKey = (email) => "terraquest.profile.v1:" + normalize(email);

export async function saveProfile(email, { name, alias, country, specialty }) {
  const edits = { name: name.trim(), alias: alias.trim(), country: country.trim(), specialty };
  if (!edits.name || !edits.alias || !edits.country || !["Senderismo", "Trail running"].includes(specialty))
    throw new Error("Completa el nombre, el alias, el país y la especialidad.");
  await storage.setItem(profileKey(email), JSON.stringify(edits));
  return edits;
}

export async function signIn(email, password) {
  email = normalize(email);
  const account = await lookup(email);
  if (!account || account.digest !== (await digest(email, password)))
    throw new Error("Correo o contraseÃ±a incorrectos.");
  const edits = JSON.parse((await storage.getItem(profileKey(email))) || "{}");
  const profile = { ...account.profile, ...edits, role: account.profile.role || "explorador" };
  const catalogToken = profile.role === "organizador"
    ? await digest(email, password, "terraquest.catalog:")
    : null;
  return { profile, catalogToken };
}
export async function register(email, password, profile) {
  email = normalize(email);
  if (await lookup(email))
    throw new Error("Ya existe una cuenta con este correo.");
  const explorer = { ...profile, role: "explorador" };
  await storage.setItem(
    key(email),
    JSON.stringify({ profile: explorer, digest: await digest(email, password) }),
  );
  return explorer;
}
