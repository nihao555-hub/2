import assert from "node:assert/strict";
import test from "node:test";
import { buildLineAddFriendUrl, buildLineOaMessageUrl, normalizeLineBasicId } from "../../src/lib/line/addFriend.ts";

test("add-friend URL percent-encodes @basicId", () => {
  assert.equal(normalizeLineBasicId("@olink"), "olink");
  assert.equal(buildLineAddFriendUrl("@olink"), "https://line.me/R/ti/p/%40olink");
  assert.equal(buildLineAddFriendUrl("olink"), "https://line.me/R/ti/p/%40olink");
  assert.equal(buildLineAddFriendUrl("  "), null);
});

test("oaMessage URL opens chat with the Official Account", () => {
  assert.equal(buildLineOaMessageUrl("@olink"), "https://line.me/R/oaMessage/%40olink/");
});
