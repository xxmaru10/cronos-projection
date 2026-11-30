const assert = require("assert");
const { computeState } = require("../.test-dist/index.js");
const ev = (seq, type, payload, extra = {}) => ({ id: "e" + seq, sessionId: "s", seq, type, actorUserId: "u", visibility: "ALL", createdAt: "2026-01-01T00:00:00Z", payload, ...extra });
const base = computeState([ev(1, "CHARACTER_CREATED", { id: "c1", name: "Heroi" })]);

// 1) redacted non-character event leaves state unchanged
const s1 = computeState([ev(2, "STRESS_MARKED", { characterId: "c1", track: "physical", boxIndex: 0 }, { redigido: true })], base);
assert.strictEqual(s1, base);

// 2) redacted CHARACTER_CREATED -> allowlist fields + redigido; UPDATED applies too
const s2 = computeState([ev(1, "CHARACTER_CREATED", { id: "n1", characterId: "n1", name: "Monstro", isNPC: true, source: "active" }, { redigido: true })]);
assert.strictEqual(s2.characters.n1.redigido, true);
assert.strictEqual(s2.characters.n1.name, "Monstro");
assert.strictEqual(s2.characters.n1.notes, undefined);
const s2b = computeState([ev(2, "CHARACTER_UPDATED", { characterId: "n1", changes: { name: "Outro" } }, { redigido: true })], s2);
assert.strictEqual(s2b.characters.n1.name, "Outro");
assert.strictEqual(s2b.characters.n1.redigido, true);

// 3) normal events unaffected
const s3 = computeState([ev(2, "STRESS_MARKED", { characterId: "c1", track: "physical", boxIndex: 0 })], base);
assert.strictEqual(s3.characters.c1.stress.physical[0], true);
assert.notStrictEqual(s3.characters.c1.redigido, true);
console.log("redigido: 3/3 ok");
