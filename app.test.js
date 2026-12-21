const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const server = require('./app');

let url;
before(async () => {
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  url = 'http://127.0.0.1:' + server.address().port;
});
after(() => server.close());

test('GET /', async () => {
  const response = await fetch(url);
  assert.equal(response.status, 200);
  assert.equal(await response.text(), 'DevOps Final Project');
});

test('GET /health', async () => {
  const response = await fetch(url + '/health');
  assert.equal(response.status, 200);
  assert.match(response.headers.get('content-type'), /application\/json/);
  assert.deepEqual(await response.json(), { status: 'ok' });
});

test('GET /metrics exports default metrics and counts requests', async () => {
  async function count() {
    const response = await fetch(url + '/metrics');
    assert.equal(response.status, 200);
    assert.match(response.headers.get('content-type'), /text\/plain/);
    const text = await response.text();
    assert.match(text, /^nodejs_version_info/m);
    assert.match(text, /^# TYPE http_requests_total counter$/m);
    return Number(text.match(/^http_requests_total (\d+)$/m)[1]);
  }
  const first = await count();
  await fetch(url + '/health');
  assert.equal(await count(), first + 2);
});

test('Unknown page and unsupported method', async () => {
  assert.equal((await fetch(url + '/absent')).status, 404);
  assert.equal((await fetch(url, { method: 'POST' })).status, 405);
});

if (process.env.PGHOST) {
  test('PostgreSQL connection', async () => {
    const { Client } = require('pg');
    const client = new Client();
    await client.connect();
    try {
      const result = await client.query('SELECT 1 AS value');
      assert.equal(result.rows[0].value, 1);
    } finally {
      await client.end();
    }
  });
}
