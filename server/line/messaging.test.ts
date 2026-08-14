import assert from "node:assert/strict";
import { createHmac } from "node:crypto";
import test from "node:test";
import { validateSignature } from "@line/bot-sdk";
import { inboundText, parseWebhookBody, sourceUserId, verifyLineSignature } from "./messaging.ts";
import type { webhook } from "@line/bot-sdk";

test("official @line/bot-sdk signature matches HMAC-SHA256", () => {
  const body = '{"destination":"Ubot","events":[]}';
  const secret = "channel-secret";
  const signature = createHmac("sha256", secret).update(body).digest("base64");
  assert.equal(validateSignature(body, secret, signature), true);
  assert.equal(verifyLineSignature(body, secret, signature), true);
  assert.equal(verifyLineSignature(body, secret, "nope"), false);
  assert.equal(verifyLineSignature(body, secret, undefined), false);
});

test("parseWebhookBody accepts LINE empty verify payload", () => {
  const parsed = parseWebhookBody('{"destination":"U0123456789abcdef0123456789abcdef","events":[]}');
  assert.equal(parsed.events.length, 0);
  assert.match(parsed.destination, /^U[0-9a-f]{32}$/);
});

test("inbound text and userId from message event", () => {
  const event = {
    type: "message",
    source: { type: "user", userId: "Uaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa" },
    message: { type: "text", id: "1", text: "hello" },
  } as webhook.Event;
  assert.equal(sourceUserId(event), "Uaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa");
  assert.equal(inboundText(event), "hello");
});
