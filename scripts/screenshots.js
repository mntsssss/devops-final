const { chromium } = require('playwright-core');

async function capture() {
  const browser = await chromium.launch({ channel: 'chrome' });
  try {
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
    const prom = 'http://127.0.0.1:9090';
    const grafana = 'http://127.0.0.1:3001';
    await page.goto(prom + '/targets');
    await page.waitForTimeout(4000);
    await page.screenshot({ path: 'artifacts/prometheus.png' });
    const login = await page.request.post(grafana + '/login', {
      data: { user: 'admin', password: process.env.GRAFANA_PASSWORD || 'admin' }
    });
    if (!login.ok()) throw new Error('Grafana login failed');
    await page.goto(grafana + '/connections/datasources/edit/prometheus');
    await page.waitForTimeout(5000);
    await page.screenshot({ path: 'artifacts/grafana.png' });
  } finally {
    await browser.close();
  }
}

capture().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
