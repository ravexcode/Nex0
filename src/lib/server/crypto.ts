//Node modules imports
import { createCipheriv, createDecipheriv, randomBytes, scryptSync } from "node:crypto";

// Authenticated encryption (AES-256-GCM) for data at rest: ticket messages
// and users' AI provider keys. Output format: "v1.<iv>.<tag>.<ciphertext>",
// each part base64url. The key is derived from CRYPTO_SK with scrypt.

const VERSION = "v1";
let cachedKey: Buffer | null = null;

//Function for getting the encryption key
function getKey() {
  if (cachedKey) return cachedKey;

  //Gets from dotenv the secret key
  const cryptoSK = process.env.CRYPTO_SK;

  //Verifies the secret key
  if (!cryptoSK || cryptoSK.length < 32) {
    throw new Error("CRYPTO_SK must be set to at least 32 characters");
  }

  cachedKey = scryptSync(cryptoSK, "nexzero-data-at-rest", 32);
  return cachedKey;
}

//Function for encrypting
export function Encrypt(text: string) {
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", getKey(), iv);
  const encrypted = Buffer.concat([cipher.update(text, "utf8"), cipher.final()]);
  const tag = cipher.getAuthTag();

  return [VERSION, iv, tag, encrypted].map((part) =>
    typeof part === "string" ? part : part.toString("base64url")
  ).join(".");
}

//Function for decrypting. Returns "" when the value is not valid ciphertext
//or was tampered with.
export function Decrypt(encryptedText: string) {
  const [version, iv, tag, data] = String(encryptedText ?? "").split(".");
  if (version !== VERSION || !iv || !tag || !data) return "";

  try {
    const decipher = createDecipheriv("aes-256-gcm", getKey(), Buffer.from(iv, "base64url"));
    decipher.setAuthTag(Buffer.from(tag, "base64url"));
    return Buffer.concat([
      decipher.update(Buffer.from(data, "base64url")),
      decipher.final(),
    ]).toString("utf8");
  } catch {
    return "";
  }
}
