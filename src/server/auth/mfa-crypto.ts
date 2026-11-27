import { createCipheriv, createDecipheriv, randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
import * as OTPAuth from "otpauth";

const CONTEXT = Buffer.from("kora-admin-mfa:v1", "utf8");

/** A strictly encoded 256-bit key. Generate one with crypto.randomBytes(32).toString('base64'). */
export function parseMfaKey(encoded: string): Buffer {
  if (!/^[A-Za-z0-9+/]{43}=$/.test(encoded)) throw new Error("MFA encryption key must be 32 bytes encoded as base64");
  const key = Buffer.from(encoded, "base64");
  if (key.length !== 32 || key.toString("base64") !== encoded) throw new Error("Invalid MFA encryption key");
  return key;
}

export function encryptMfaSecret(secret: string, key: Buffer): string {
  if (key.length !== 32) throw new Error("Invalid MFA encryption key");
  const nonce = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", key, nonce);
  cipher.setAAD(CONTEXT);
  const ciphertext = Buffer.concat([cipher.update(secret, "utf8"), cipher.final()]);
  return ["v1", nonce.toString("base64url"), cipher.getAuthTag().toString("base64url"), ciphertext.toString("base64url")].join(".");
}

export function decryptMfaSecret(value: string, key: Buffer): string {
  const [version, iv, tag, data, ...extra] = value.split(".");
  if (version !== "v1" || !iv || !tag || !data || extra.length || key.length !== 32) throw new Error("Invalid MFA ciphertext");
  const nonce = Buffer.from(iv, "base64url");
  const authTag = Buffer.from(tag, "base64url");
  if (nonce.length !== 12 || authTag.length !== 16) throw new Error("Invalid MFA ciphertext");
  const decipher = createDecipheriv("aes-256-gcm", key, nonce);
  decipher.setAAD(CONTEXT);
  decipher.setAuthTag(authTag);
  return Buffer.concat([decipher.update(Buffer.from(data, "base64url")), decipher.final()]).toString("utf8");
}

export function createTotp(account: string, secret = new OTPAuth.Secret({ size: 20 }).base32) {
  return new OTPAuth.TOTP({ issuer: "KORA APPAREL", label: account, algorithm: "SHA1", digits: 6, period: 30, secret });
}

/** Returns the matched time step offset; callers must persist it to prevent replay. */
export function validateTotp(secret: string, token: string, timestamp = Date.now()) {
  if (!/^\d{6}$/.test(token)) return null;
  return createTotp("admin", secret).validate({ token, timestamp, window: 1 });
}

export function generateRecoveryCode() {
  return randomBytes(16).toString("hex");
}

export function hashRecoveryCode(code: string) {
  if (!/^[a-f0-9]{32}$/.test(code)) throw new Error("Invalid recovery code");
  const salt = randomBytes(16);
  const hash = scryptSync(code, salt, 32);
  return `scrypt.v1.${salt.toString("base64url")}.${hash.toString("base64url")}`;
}

export function verifyRecoveryCode(code: string, stored: string) {
  const [algorithm, version, saltString, hashString, ...extra] = stored.split(".");
  if (algorithm !== "scrypt" || version !== "v1" || !saltString || !hashString || extra.length || !/^[a-f0-9]{32}$/.test(code)) return false;
  const salt = Buffer.from(saltString, "base64url");
  const expected = Buffer.from(hashString, "base64url");
  if (salt.length !== 16 || expected.length !== 32) return false;
  return timingSafeEqual(scryptSync(code, salt, 32), expected);
}
