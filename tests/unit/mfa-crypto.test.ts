import { randomBytes } from "node:crypto";
import { describe, expect, it } from "vitest";
import { createTotp, decryptMfaSecret, encryptMfaSecret, generateRecoveryCode, hashRecoveryCode, parseMfaKey, validateTotp, verifyRecoveryCode } from "../../src/server/auth/mfa-crypto";

describe("admin MFA cryptographic primitives", () => {
  it("encrypts with randomized authenticated encryption and rejects tampering", () => {
    const key = parseMfaKey(randomBytes(32).toString("base64"));
    const encrypted = encryptMfaSecret("a-test-secret", key);
    expect(decryptMfaSecret(encrypted, key)).toBe("a-test-secret");
    expect(encryptMfaSecret("a-test-secret", key)).not.toBe(encrypted);
    expect(() => decryptMfaSecret(encrypted, randomBytes(32))).toThrow();
    expect(() => parseMfaKey("replace-with-a-32-byte-base64-secret")).toThrow();
  });
  it("verifies valid TOTP codes and rejects invalid codes", () => {
    const totp = createTotp("admin@example.test");
    const timestamp = 1_700_000_000_000;
    expect(validateTotp(totp.secret.base32, totp.generate({ timestamp }), timestamp)).toBe(0);
    expect(validateTotp(totp.secret.base32, "not-a-code", timestamp)).toBeNull();
  });
  it("stores recovery codes as salted hashes and rejects other codes", () => {
    const code = generateRecoveryCode();
    const hash = hashRecoveryCode(code);
    expect(hash).not.toContain(code);
    expect(verifyRecoveryCode(code, hash)).toBe(true);
    expect(verifyRecoveryCode(generateRecoveryCode(), hash)).toBe(false);
  });
});
