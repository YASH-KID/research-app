// Runs the existing browser assertions in test.js under Node, so CI can run them.
// storage.js is DOM-free by design; we give it a fake localStorage and a stub document.
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const root = path.join(__dirname, "..");

function makeContext() {
  const store = new Map();
  const results = [];
  const el = () => ({
    className: "", textContent: "",
    classList: { add() {} },
    appendChild() {}
  });
  const context = {
    console,
    localStorage: {
      getItem: (k) => (store.has(k) ? store.get(k) : null),
      setItem: (k, v) => store.set(k, String(v)),
      removeItem: (k) => store.delete(k)
    },
    document: { getElementById: () => el(), createElement: el }
  };
  vm.createContext(context);
  return { context, results };
}

test("test.js browser assertions all pass under Node", () => {
  const { context } = makeContext();
  vm.runInContext(fs.readFileSync(path.join(root, "storage.js"), "utf8"), context, { filename: "storage.js" });
  vm.runInContext(fs.readFileSync(path.join(root, "test.js"), "utf8"), context, { filename: "test.js" });
  const results = vm.runInContext("results", context);
  assert.ok(results.length >= 20, `expected at least 20 assertions, got ${results.length}`);
  const failed = results.filter((r) => !r.pass);
  assert.equal(failed.length, 0, "failing assertions: " + JSON.stringify(failed));
});

test("storage.js never touches the DOM (data layer only)", () => {
  const { context } = makeContext();
  context.document = new Proxy({}, { get() { throw new Error("storage.js touched document"); } });
  vm.runInContext(fs.readFileSync(path.join(root, "storage.js"), "utf8"), context, { filename: "storage.js" });
  assert.equal(vm.runInContext("typeof addTopic", context), "function");
});
