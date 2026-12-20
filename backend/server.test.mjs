import assert from "node:assert/strict";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, before, test } from "node:test";
import { createServer } from "./server.mjs";

let server;
let baseUrl;
let tempDirectory;

before(async () => {
  tempDirectory = await mkdtemp(join(tmpdir(), "interviewos-api-"));
  server = createServer({ dataFile: join(tempDirectory, "interviews.json") });
  await new Promise((resolve, reject) => {
    server.once("error", reject);
    server.listen(0, "127.0.0.1", resolve);
  });
  const address = server.address();
  assert.ok(address && typeof address === "object");
  baseUrl = `http://127.0.0.1:${address.port}`;
});

after(async () => {
  if (server) {
    await new Promise((resolve, reject) => server.close((error) => error ? reject(error) : resolve()));
  }
  if (tempDirectory) {
    await rm(tempDirectory, { recursive: true, force: true });
  }
});

test("health and dashboard endpoints report API state", async () => {
  const health = await fetch(`${baseUrl}/api/health`);
  assert.equal(health.status, 200);
  assert.deepEqual(await health.json(), { status: "ok" });

  const dashboard = await fetch(`${baseUrl}/api/dashboard`);
  assert.deepEqual(await dashboard.json(), {
    sessionCount: 0,
    averageScore: null,
    totalPracticeMinutes: 0,
  });
});

test("interviews are validated, saved, and included in dashboard totals", async () => {
  const invalid = await fetch(`${baseUrl}/api/interviews`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ role: "Engineer", difficulty: "Impossible", durationMinutes: 15, answers: [] }),
  });
  assert.equal(invalid.status, 400);
  assert.equal((await invalid.json()).error, "Difficulty must be Easy, Medium, or Hard.");

  const created = await fetch(`${baseUrl}/api/interviews`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      role: "Frontend Engineer",
      difficulty: "Medium",
      durationMinutes: 15,
      answers: ["I improved the page load time."],
    }),
  });
  assert.equal(created.status, 201);
  const interview = await created.json();
  assert.equal(interview.role, "Frontend Engineer");
  assert.equal(interview.answerCount, 1);
  assert.ok(interview.id);

  const history = await fetch(`${baseUrl}/api/interviews`);
  assert.deepEqual(await history.json(), [interview]);

  const dashboard = await fetch(`${baseUrl}/api/dashboard`);
  assert.deepEqual(await dashboard.json(), {
    sessionCount: 1,
    averageScore: null,
    totalPracticeMinutes: 15,
  });
});
