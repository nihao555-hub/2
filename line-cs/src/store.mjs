import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const dir = join(dirname(fileURLToPath(import.meta.url)), "..", "data");
const file = join(dir, "inbox.json");

function empty() {
  return { conversations: {} };
}

function load() {
  try {
    return JSON.parse(readFileSync(file, "utf8"));
  } catch {
    return empty();
  }
}

function save(db) {
  mkdirSync(dir, { recursive: true });
  writeFileSync(file, JSON.stringify(db, null, 2));
}

function touch(db, userId, profile = {}) {
  if (!db.conversations[userId]) {
    db.conversations[userId] = {
      userId,
      displayName: profile.displayName || userId.slice(0, 8),
      pictureUrl: profile.pictureUrl || "",
      lastText: "",
      updatedAt: Date.now(),
      messages: [],
    };
  } else if (profile.displayName) {
    db.conversations[userId].displayName = profile.displayName;
    if (profile.pictureUrl) db.conversations[userId].pictureUrl = profile.pictureUrl;
  }
  return db.conversations[userId];
}

export function addMessage({ userId, direction, text, eventType = "message", profile = {} }) {
  const db = load();
  const conv = touch(db, userId, profile);
  conv.messages.push({
    id: `${Date.now()}-${Math.random().toString(16).slice(2)}`,
    direction,
    eventType,
    text: text || "",
    at: Date.now(),
  });
  conv.lastText = text || eventType;
  conv.updatedAt = Date.now();
  save(db);
  return conv;
}

export function listConversations() {
  const db = load();
  return Object.values(db.conversations).sort((a, b) => b.updatedAt - a.updatedAt);
}

export function getConversation(userId) {
  return load().conversations[userId] || null;
}
