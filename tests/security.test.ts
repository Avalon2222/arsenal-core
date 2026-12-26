import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import { markDelivered, recordBrief } from "../src/lib/analytics/record.ts";
import { pruneOld } from "../src/lib/analytics/retention.ts";
import { allow, reset } from "../src/lib/auth/limits.ts";
import { passwordProblem, temporaryPassword } from "../src/lib/auth/password.ts";
import { authenticate, createUser, deleteUserSessions, findUserByEmail, findUserById } from "../src/lib/auth/store.ts";
import { codeAt, fromBase32, matchingStep, newSecret, otpauthUri, stepAt, toBase32 } from "../src/lib/auth/totp.ts";
import { checkCode, confirmTwoStep, disableTwoStep, openTicket, prepareTwoStep, userForTicket, useTicket } from "../src/lib/auth/two-step.ts";
import { ensureSchema, openLocal, resetDatabase, sql, useDatabase } from "../src/lib/db/index.ts";

before(async () => {
  resetDatabase();
  const query = await openLocal("");
  await ensureSchema(query);
  useDatabase(query);
});
after(() => resetDatabase());

test("codes match the published test values of RFC 6238", () => {
  const secret = toBase32(Buffer.from("12345678901234567890"));
  assert.equal(secret, "GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ");
  for (const [seconds, code] of [[59, "287082"], [1111111109, "081804"], [1111111111, "050471"], [1234567890, "005924"], [2000000000, "279037"], [20000000000, "353130"]] as const) {
    assert.equal(codeAt(secret, stepAt(seconds * 1000)), code);
  }
  const random = newSecret();
  assert.equal(random.length, 32);
  assert.equal(toBase32(fromBase32(random)), random);
  assert.equal(otpauthUri("ABC", "a+b@example.com"), "otpauth://totp/ADFA%20STONES:a%2Bb%40example.com?secret=ABC&issuer=ADFA%20STONES");
});

test("a code may be one step off, no more, and must be six digits", () => {
  const secret = newSecret();
  const now = 1_800_000_000_000;
  const at = (steps: number) => codeAt(secret, stepAt(now) + steps);
  for (const near of [-1, 0, 1]) assert.equal(matchingStep(secret, at(near), now), stepAt(now) + near);
  assert.notEqual(matchingStep(secret, at(-3), now), stepAt(now) - 3);
  for (const bad of ["", "12345", "1234567", "abcdef"]) assert.equal(matchingStep(secret, bad, now), null);
});

test("two-step sign-in starts with a first code, and every code works once", async () => {
  const user = (await createUser({ email: "dua@example.com", name: "Dua Langkah", password: "long-enough-pw", role: "admin" }))!;
  const now = Date.now();
  const secret = await prepareTwoStep(user.id);
  assert.equal((await findUserById(user.id))!.twoStep, false, "preparing changes nothing yet");
  assert.equal(await confirmTwoStep(user.id, "000000x", now), false);
  assert.equal(await confirmTwoStep(user.id, codeAt(secret, stepAt(now)), now), true);
  assert.equal((await findUserById(user.id))!.twoStep, true);
  assert.equal(await checkCode(user.id, codeAt(secret, stepAt(now)), now), false, "the code that turned it on is used up");
  const later = now + 60_000;
  assert.equal(await checkCode(user.id, codeAt(secret, stepAt(later)), later), true);
  assert.equal(await checkCode(user.id, codeAt(secret, stepAt(later)), later), false);
  const seen = (await authenticate("dua@example.com", "long-enough-pw")) as Record<string, unknown>;
  assert.ok(seen.twoStep);
  assert.doesNotMatch(JSON.stringify(seen), new RegExp(secret), "the secret stays in the database");
  assert.doesNotMatch(JSON.stringify(await findUserByEmail("dua@example.com")), new RegExp(secret));
  await disableTwoStep(user.id);
  assert.equal(await checkCode(user.id, codeAt(secret, stepAt(later) + 1), later + 30_000), false);
});

test("a ticket opens one session, for a short time, and dies with a password reset", async () => {
  const user = (await createUser({ email: "tiket@example.com", name: "Tiket", password: "long-enough-pw" }))!;
  const ticket = await openTicket(user.id);
  assert.equal((await userForTicket(ticket))?.id, user.id);
  assert.equal(await userForTicket("made-up"), null);
  assert.equal(await useTicket(ticket), true);
  assert.equal(await useTicket(ticket), false);
  const old = await openTicket(user.id);
  await sql(`update login_tickets set expires_at = now() - interval '1 second'`);
  assert.equal(await userForTicket(old), null);
  assert.equal(await useTicket(old), false);
  const third = await openTicket(user.id);
  await deleteUserSessions(user.id);
  assert.equal(await userForTicket(third), null);
});

test("limits count parallel attempts, start over after their window and store no address", async () => {
  const limit = { name: "test", max: 3, minutes: 10 };
  const answers = await Promise.all(Array.from({ length: 8 }, () => allow(limit, "203.0.113.9")));
  assert.equal(answers.filter(Boolean).length, 3);
  assert.equal(await allow(limit, "203.0.113.10"), true, "someone else");
  assert.doesNotMatch(JSON.stringify(await sql(`select * from rate_limits`)), /203\.0\.113/);
  await sql(`update rate_limits set until = now() - interval '1 second'`);
  assert.equal(await allow(limit, "203.0.113.9"), true);
  await reset(limit, "203.0.113.9");
  await pruneOld();
  assert.equal((await sql(`select * from rate_limits`)).length, 0);
});

test("delivery news changes a brief that exists and never makes one", async () => {
  const brief = { name: "Sari", business: "", reach: "sari@example.com", services: [], pack: "", timeline: "", details: "Butuh website baru.", lang: "id" as const, selection: null, currency: "IDR" as const };
  assert.equal(await markDelivered("nobody-1", true), false);
  assert.equal((await sql(`select 1 from briefs`)).length, 0);
  await recordBrief(null, "known-1", brief, null, "/");
  assert.equal(await markDelivered("known-1", true), true);
  assert.equal((await sql(`select delivered from briefs`))[0]!.delivered, true);
});

test("admins need a longer password, and a temporary one is long enough", () => {
  assert.equal(passwordProblem("sebelas-abc"), null);
  assert.equal(passwordProblem("sebelas-abc", true), "short_admin");
  assert.equal(passwordProblem("dua-belas-ab", true), null);
  assert.equal(passwordProblem(temporaryPassword(), true), null);
});
