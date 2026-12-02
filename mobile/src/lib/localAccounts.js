import { scryptAsync } from "@noble/hashes/scrypt";
import { bytesToHex } from "@noble/hashes/utils";
import storage from "../routing/storage";

const seed = {
  email: "explorador@terraquest.local",
  digest: "2043774bfe9ca64b4a02bafbeb19cc6fdf78661da39aa51d0a6a27c82ef48729",
  profile: {
    name: "Explorador",
    alias: "Explorador",
    country: "Honduras",
    specialty: "Senderismo",
  },
};
const normalize = (email) => email.trim().toLowerCase();
const key = (email) => "terraquest.account.v1:" + email;
async function digest(email, password) {
  return bytesToHex(
    await scryptAsync(password, "terraquest:" + email, {
      N: 16384,
      r: 8,
      p: 1,
      dkLen: 32,
    }),
  );
}
async function lookup(email) {
  return email === seed.email
    ? seed
    : JSON.parse((await storage.getItem(key(email))) || "null");
}
export async function signIn(email, password) {
  email = normalize(email);
  const account = await lookup(email);
  if (!account || account.digest !== (await digest(email, password)))
    throw new Error("Correo o contraseña incorrectos.");
  return account.profile;
}
export async function register(email, password, profile) {
  email = normalize(email);
  if (await lookup(email))
    throw new Error("Ya existe una cuenta con este correo.");
  await storage.setItem(
    key(email),
    JSON.stringify({ profile, digest: await digest(email, password) }),
  );
}
