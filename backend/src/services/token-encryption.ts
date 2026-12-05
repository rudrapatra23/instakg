import {
  createCipheriv,
  createDecipheriv,
  randomBytes,
} from "node:crypto";

let cachedKey: Buffer | undefined;

function getKey(): Buffer {
  if (cachedKey) return cachedKey;

  const encryptionKey = process.env.TOKEN_ENCRYPTION_KEY;

  if (!encryptionKey) {
    throw new Error("TOKEN_ENCRYPTION_KEY is missing");
  }

  const key = Buffer.from(encryptionKey, "base64");

  if (key.length !== 32) {
    throw new Error("TOKEN_ENCRYPTION_KEY must decode to exactly 32 bytes");
  }

  cachedKey = key;
  return key;
}

export function encryptToken(token: string): string {
  const iv = randomBytes(12);

  const cipher = createCipheriv("aes-256-gcm", getKey(), iv);

  const encrypted = Buffer.concat([
    cipher.update(token, "utf8"),
    cipher.final(),
  ]);

  const authTag = cipher.getAuthTag();

  return [
    "v1",
    iv.toString("base64"),
    authTag.toString("base64"),
    encrypted.toString("base64"),
  ].join(":");
}

export function decryptToken(encryptedToken: string): string {
  const [version, ivEncoded, tagEncoded, dataEncoded] =
    encryptedToken.split(":");

  if (
    version !== "v1" ||
    !ivEncoded ||
    !tagEncoded ||
    !dataEncoded
  ) {
    throw new Error("Invalid encrypted token format");
  }

  const decipher = createDecipheriv(
    "aes-256-gcm",
    getKey(),
    Buffer.from(ivEncoded, "base64"),
  );

  decipher.setAuthTag(Buffer.from(tagEncoded, "base64"));

  const decrypted = Buffer.concat([
    decipher.update(Buffer.from(dataEncoded, "base64")),
    decipher.final(),
  ]);

  return decrypted.toString("utf8");
}
