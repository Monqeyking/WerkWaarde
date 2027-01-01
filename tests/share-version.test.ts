import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import test from "node:test";
import { createDefaultState, decodeState, encodeState, SHARE_VERSION, updateJobSection } from "../lib/job-model.ts";
import { DEFAULT_TAX_YEAR } from "../lib/tax-years.ts";

// Both links were made with the code before the switch to 2027 (no version in the link).
/** Only the current gross salary changed (€ 3.500). */
const OLD_LINK = "eyJqb2JzIjp7ImN1cnJlbnQiOnsic2FsYXJ5Ijp7Imdyb3NzTW9udGhseSI6MzUwMH19fX0";
/** Tax year 2027 chosen, next job franchise € 18.000, first child at € 12,50 an hour. */
const OLD_LINK_2027 =
  "eyJwZXJzb25hbCI6eyJ0YXhZZWFyIjoyMDI3LCJob3VzZWhvbGQiOnsiY2hpbGRyZW4iOnsiYzEiOnsiaG91cmx5UHJpY2UiOjEyLjV9fX19LCJqb2JzIjp7Im5leHQiOnsic2FsYXJ5Ijp7InBlbnNpb25GcmFuY2hpc2UiOjE4MDAwfX19fQ";

test("an old link keeps the 2026 defaults it was made with", () => {
  const state = decodeState(OLD_LINK);
  assert.ok(state);
  assert.equal(state.personal.taxYear, 2026);
  assert.equal(state.personal.household.children.c1.hourlyPrice, 11.23);
  assert.equal(state.jobs.current.salary.pensionFranchise, 19172);
  assert.equal(state.jobs.next.salary.pensionFranchise, 19172);
  assert.equal(state.jobs.current.salary.grossMonthly, 3500);
});

test("an old link that chose 2027 keeps its choices and the other old defaults", () => {
  const state = decodeState(OLD_LINK_2027);
  assert.ok(state);
  assert.equal(state.personal.taxYear, 2027);
  assert.equal(state.personal.household.children.c1.hourlyPrice, 12.5);
  assert.equal(state.personal.household.children.c2.hourlyPrice, 11.23);
  assert.equal(state.jobs.next.salary.pensionFranchise, 18000);
  assert.equal(state.jobs.current.salary.pensionFranchise, 19172);
});

test("new links carry the version and round-trip on the current defaults", () => {
  const state = updateJobSection(createDefaultState(), "current", "salary", { grossMonthly: 3500 });
  const encoded = encodeState(state);
  assert.equal(JSON.parse(Buffer.from(encoded, "base64url").toString()).v, SHARE_VERSION);
  assert.deepEqual(decodeState(encoded), state);
  assert.equal(decodeState(encodeState(createDefaultState()))?.personal.taxYear, DEFAULT_TAX_YEAR);
});

test("a link from an unknown version is ignored", () => {
  assert.equal(decodeState(Buffer.from(JSON.stringify({ v: 99 })).toString("base64url")), null);
});

test("defaults only change together with a new share version", () => {
  // Changing any default changes what existing links mean. If this fails: freeze the old defaults
  // in LINK_DEFAULTS under the current SHARE_VERSION, bump SHARE_VERSION, then update this hash.
  const hash = createHash("sha256").update(JSON.stringify(createDefaultState())).digest("hex");
  assert.equal(hash, "43f3c1e262f2b9073b9609e58209df3f0ddbaacfde1858a744dbdd68252b9642");
});
