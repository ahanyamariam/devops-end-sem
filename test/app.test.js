const { test, before, after } = require("node:test");
const assert = require("node:assert");
const app = require("../server");

let server, url;
before(async () => {
  server = app.listen(0);
  await new Promise((r) => server.once("listening", r));
  url = `http://localhost:${server.address().port}`;
});
after(() => server.close());

test("home page loads", async () => {
  const res = await fetch(url);
  assert.equal(res.status, 200);
  assert.match(await res.text(), /Cats vs Dogs/);
});

test("home page has the percentage bar", async () => {
  assert.match(await (await fetch(url)).text(), /id="fill"/);
});

test("health and ready return 200", async () => {
  assert.equal((await fetch(`${url}/health`)).status, 200);
  assert.equal((await fetch(`${url}/ready`)).status, 200);
});

test("a vote is counted", async () => {
  const res = await fetch(`${url}/api/votes/cats`, { method: "POST" });
  assert.equal(res.status, 201);
  const data = await (await fetch(`${url}/api/votes`)).json();
  assert.equal(data.cats, 1);
  assert.equal(data.dogs, 0);
});

test("unknown animal is rejected", async () => {
  const res = await fetch(`${url}/api/votes/fish`, { method: "POST" });
  assert.equal(res.status, 400);
});

test("metrics are exposed", async () => {
  const text = await (await fetch(`${url}/metrics`)).text();
  assert.match(text, /http_requests_total/);
});
