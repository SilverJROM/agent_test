import assert from "node:assert/strict";
import test from "node:test";
import { apiBaseStorageKey, loadApiBase, normalizeApiBase, saveApiBase, type BrowserStorage } from "./api-base";

class MemoryStorage implements BrowserStorage {
  private readonly values = new Map<string, string>();

  public getItem(key: string): string | null {
    return this.values.get(key) ?? null;
  }

  public setItem(key: string, value: string): void {
    this.values.set(key, value);
  }
}

test("normalizes empty API bases to the same-origin proxy path", () => {
  assert.equal(normalizeApiBase(""), "/api");
  assert.equal(normalizeApiBase("   "), "/api");
  assert.equal(normalizeApiBase(undefined), "/api");
});

test("normalizes localhost and LAN origins to their API path", () => {
  assert.equal(normalizeApiBase("http://localhost:3000"), "http://localhost:3000/api");
  assert.equal(normalizeApiBase("http://192.168.1.20:3000/api/"), "http://192.168.1.20:3000/api");
});

test("loads and saves the persisted API base", () => {
  const storage = new MemoryStorage();
  assert.equal(loadApiBase(storage), "/api");
  assert.equal(saveApiBase(storage, "http://localhost:3000"), "http://localhost:3000/api");
  assert.equal(storage.getItem(apiBaseStorageKey), "http://localhost:3000/api");
  assert.equal(loadApiBase(storage), "http://localhost:3000/api");
});
