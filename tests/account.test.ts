import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import { ensureSchema, openLocal, resetDatabase, useDatabase } from "../src/lib/db/index.ts";
import { AVATAR_MAX_BYTES, cleanProfile, founderIdFor, initialsOf, parseAvatar } from "../src/lib/auth/profile.ts";
import { avatarOf, createUser, findUserById, removeAvatar, setAvatar, updateProfile, userForToken, createSession } from "../src/lib/auth/store.ts";

const WEBP = "data:image/webp;base64," + Buffer.from("RIFF\u0000\u0000\u0000\u0000WEBPVP8 ", "latin1").toString("base64");
const JPEG = "data:image/jpeg;base64," + Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0, 0, 0, 0]).toString("base64");

before(async () => {
  resetDatabase();
  const query = await openLocal("");
  await ensureSchema(query);
  useDatabase(query);
});

after(() => resetDatabase());

test("initials and founder matching", () => {
  assert.equal(initialsOf("Adam Mucoffa"), "AM");
  assert.equal(initialsOf("  budi "), "B");
  assert.equal(initialsOf(""), "?");
  assert.equal(founderIdFor({ name: "Adam Mucoffa", role: "admin" }), "adam");
  assert.equal(founderIdFor({ name: "alfarez  prajantoro", role: "admin" }), "alfarez");
  assert.equal(founderIdFor({ name: "Adam Mucoffa", role: "member" }), undefined, "a member with a founder's name gets no portrait");
  assert.equal(founderIdFor({ name: "Budi Santoso", role: "admin" }), undefined);
});

test("profile fields are trimmed to their limits and never required", () => {
  const p = cleanProfile({ phone: "  0812 3456  ", company: "x".repeat(200), city: 7, bio: undefined });
  assert.equal(p.phone, "0812 3456");
  assert.equal(p.company.length, 80);
  assert.equal(p.city, "");
  assert.equal(p.bio, "");
});

test("only small WebP, JPEG or PNG data URLs pass as a photo", () => {
  assert.equal(parseAvatar(WEBP)?.type, "image/webp");
  assert.equal(parseAvatar(JPEG)?.type, "image/jpeg");
  assert.equal(parseAvatar("data:image/gif;base64,R0lGODlh"), null);
  assert.equal(parseAvatar("data:image/png;base64," + Buffer.from("not a png at all").toString("base64")), null, "the bytes must look like the declared type");
  assert.equal(parseAvatar("data:text/html;base64,PHNjcmlwdD4="), null);
  assert.equal(parseAvatar("https://example.com/a.webp"), null);
  assert.equal(parseAvatar(42), null);
  const big = "data:image/jpeg;base64," + Buffer.concat([Buffer.from([0xff, 0xd8, 0xff]), Buffer.alloc(AVATAR_MAX_BYTES)]).toString("base64");
  assert.equal(parseAvatar(big), null, "over the size limit");
});

test("users keep profile details and a photo that can be replaced and removed", async () => {
  const user = await createUser({ email: "sari@example.com", name: "Sari Dewi", password: "long-enough-pw", profile: { company: "Toko Sari", phone: "0812" }, avatar: parseAvatar(WEBP) });
  assert.ok(user);
  assert.equal(user.company, "Toko Sari");
  assert.equal(user.phone, "0812");
  assert.ok(user.avatarAt, "a photo given at sign-up is stored");
  const stored = await avatarOf(user.id);
  assert.equal(stored?.type, "image/webp");
  assert.equal(stored?.bytes.subarray(0, 4).toString("latin1"), "RIFF");

  await updateProfile(user.id, "Sari D.", { city: "Bandung", bio: "Jualan kue." });
  const session = await createSession(user.id);
  const again = await userForToken(session.token);
  assert.equal(again?.name, "Sari D.");
  assert.equal(again?.city, "Bandung");
  assert.equal(again?.bio, "Jualan kue.");
  assert.equal(again?.company, "", "fields left out of the form are cleared, not kept");

  await new Promise((resolve) => setTimeout(resolve, 5));
  const replaced = await setAvatar(user.id, parseAvatar(JPEG)!);
  assert.ok(replaced?.avatarAt && replaced.avatarAt >= user.avatarAt!, "a new photo moves the version forward");
  assert.equal((await avatarOf(user.id))?.type, "image/jpeg");

  await removeAvatar(user.id);
  assert.equal((await findUserById(user.id))?.avatarAt, null);
  assert.equal(await avatarOf(user.id), null);
});
