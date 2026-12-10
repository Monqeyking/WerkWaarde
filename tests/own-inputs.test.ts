import assert from "node:assert/strict";
import { test } from "node:test";
import { OWN_INPUTS_KEY, STORAGE_KEY, createDefaultState, keepOwnInputs, saveState, takeOwnInputs, updateJobSection, type KeyValueStorage } from "../lib/job-model.ts";

function memoryStorage(): KeyValueStorage & { data: Map<string, string> } {
  const data = new Map<string, string>();
  return { data, getItem: (key) => data.get(key) ?? null, setItem: (key, value) => { data.set(key, value); }, removeItem: (key) => { data.delete(key); } };
}

const own = updateJobSection(createDefaultState(), "current", "salary", { grossMonthly: 3100 });
const shared = updateJobSection(createDefaultState(), "current", "salary", { grossMonthly: 3800 });

test("own inputs are kept before a shared state replaces them, and come back once", () => {
  const storage = memoryStorage();
  saveState(storage, own);
  assert.equal(keepOwnInputs(storage, shared), true);
  saveState(storage, shared);
  assert.deepEqual(takeOwnInputs(storage), own);
  assert.equal(storage.data.has(OWN_INPUTS_KEY), false);
  assert.equal(takeOwnInputs(storage), null);
});

test("nothing is kept without own inputs, or when they equal the shared state", () => {
  const empty = memoryStorage();
  assert.equal(keepOwnInputs(empty, shared), false);
  const defaults = memoryStorage();
  saveState(defaults, createDefaultState());
  assert.equal(keepOwnInputs(defaults, shared), false);
  const same = memoryStorage();
  saveState(same, shared);
  assert.equal(keepOwnInputs(same, shared), false);
  assert.equal(keepOwnInputs(undefined, shared), false);
});

test("a second shared link does not overwrite the inputs kept from the first", () => {
  const storage = memoryStorage();
  saveState(storage, own);
  keepOwnInputs(storage, shared);
  saveState(storage, shared);
  const other = updateJobSection(createDefaultState(), "current", "salary", { grossMonthly: 5000 });
  assert.equal(keepOwnInputs(storage, other), true);
  assert.deepEqual(takeOwnInputs(storage), own);
  assert.ok(storage.data.has(STORAGE_KEY));
});
