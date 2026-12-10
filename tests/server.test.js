const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const http = require("node:http");
const { spawn } = require("node:child_process");

const serverDir = path.join(__dirname, "..", "server");

// ---------- jobs ----------

test("jobs: create, update and read back", () => {
  const { createJob, updateJob, getJob } = require(path.join(serverDir, "lib", "jobs.js"));
  const job = createJob("research", "topic-1");
  assert.equal(job.status, "running");
  assert.equal(getJob(job.id).topicId, "topic-1");
  updateJob(job.id, { progress: { found: 3 } });
  assert.deepEqual(getJob(job.id).progress, { stage: "starting", found: 3, total: 0 });
  assert.equal(updateJob("missing", { status: "done" }), null);
  assert.equal(getJob("missing"), null);
});

// ---------- config (isolated data dir, never touches real keys) ----------

test("config: key is stored, tier defaults to free, usage counts up", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "research-app-"));
  process.env.RESEARCH_APP_DATA_DIR = dir;
  delete require.cache[require.resolve(path.join(serverDir, "lib", "config.js"))];
  const config = require(path.join(serverDir, "lib", "config.js"));

  assert.deepEqual(config.getConfig(), { geminiApiKey: null, tier: "free" });
  config.setConfig({ geminiApiKey: "  test-key-123  ", tier: "paid" });
  assert.equal(config.getConfig().geminiApiKey, "test-key-123");
  assert.equal(config.getActiveModel(), config.TIER_MODELS.paid.model);

  // A blank key must not erase an existing one.
  config.setConfig({ geminiApiKey: "   ", tier: "free" });
  assert.equal(config.getConfig().geminiApiKey, "test-key-123");

  assert.equal(config.getUsage().count, 0);
  config.recordCall();
  assert.equal(config.recordCall().count, 2);
  fs.rmSync(dir, { recursive: true, force: true });
  delete process.env.RESEARCH_APP_DATA_DIR;
});

// ---------- extract (against a real local HTTP server) ----------

test("extract: pulls readable article text, returns null for non-HTML", async () => {
  const { extractPageText } = require(path.join(serverDir, "lib", "extract.js"));
  const srv = http.createServer((req, res) => {
    if (req.url === "/article") {
      res.setHeader("content-type", "text/html");
      res.end("<html><head><title>Hello</title></head><body><article><h1>Hello</h1>" +
        "<p>" + "Research notebooks help people learn faster. ".repeat(30) + "</p></article></body></html>");
    } else {
      res.setHeader("content-type", "application/json");
      res.end("{}");
    }
  });
  await new Promise((r) => srv.listen(0, "127.0.0.1", r));
  const base = `http://127.0.0.1:${srv.address().port}`;
  try {
    const page = await extractPageText(base + "/article");
    assert.ok(page && page.text.includes("Research notebooks"));
    assert.equal(await extractPageText(base + "/data"), null);
    assert.equal(await extractPageText("http://127.0.0.1:1/nope"), null);
  } finally {
    srv.close();
  }
});

// ---------- the real server process ----------

function startServer(port, dataDir) {
  const child = spawn(process.execPath, [path.join(serverDir, "server.js")], {
    env: { ...process.env, PORT: String(port), RESEARCH_APP_DATA_DIR: dataDir, RESEARCH_APP_NO_AUTOSHUTDOWN: "1" },
    stdio: ["ignore", "pipe", "pipe"]
  });
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error("server did not start")), 15000);
    child.stdout.on("data", (d) => {
      if (String(d).includes("running at")) { clearTimeout(timer); resolve(child); }
    });
    child.on("exit", (code) => reject(new Error("server exited early: " + code)));
  });
}

test("server: never exposes the API key or server files over HTTP", async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "research-app-srv-"));
  const port = 18000 + Math.floor(Math.random() * 1000);
  const child = await startServer(port, dir);
  const base = `http://127.0.0.1:${port}`;
  try {
    let res = await fetch(base + "/api/settings");
    assert.deepEqual(await res.json(), { hasKey: false, tier: "free" });

    res = await fetch(base + "/api/settings/key", {
      method: "POST", headers: { "content-type": "application/json" },
      body: JSON.stringify({ apiKey: "super-secret-key", tier: "free" })
    });
    const saved = await res.json();
    assert.equal(saved.hasKey, true);
    assert.ok(!JSON.stringify(saved).includes("super-secret-key"), "key must not be echoed back");

    res = await fetch(base + "/api/settings/key", { method: "POST", headers: { "content-type": "application/json" }, body: "{}" });
    assert.equal(res.status, 400);

    for (const p of ["/server/data/config.json", "/server/server.js", "/package.json", "/installers/", "/server/package.json"]) {
      const r = await fetch(base + p);
      assert.equal(r.status, 404, `${p} must not be served`);
      assert.ok(!(await r.text()).includes("super-secret-key"));
    }

    res = await fetch(base + "/");
    assert.equal(res.status, 200);
    res = await fetch(base + "/storage.js");
    assert.equal(res.status, 200);
  } finally {
    child.removeAllListeners("exit");
    child.kill();
    fs.rmSync(dir, { recursive: true, force: true });
  }
});
