import { createHash, randomBytes } from "node:crypto";

/** RFC 7636 code_verifier: 43–128 chars of unreserved URL characters. */
export function generateCodeVerifier(): string {
  return randomBytes(32).toString("base64url");
}

export function codeChallengeS256(verifier: string): string {
  return createHash("sha256").update(verifier).digest("base64url");
}

export function generateOAuthState(): string {
  return randomBytes(24).toString("hex");
}

export function generateNonce(): string {
  return randomBytes(16).toString("hex");
}
