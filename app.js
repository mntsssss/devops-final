const http = require('node:http');
const { collectDefaultMetrics, Counter, register } = require('prom-client');

collectDefaultMetrics();
const requests = new Counter({
  name: 'http_requests_total',
  help: 'Total number of HTTP requests received'
});

const server = http.createServer(async (req, res) => {
  requests.inc();
  res.setHeader('Content-Type', 'text/plain; charset=utf-8');
  if (req.method !== 'GET') {
    res.writeHead(405, { Allow: 'GET' });
    return res.end('Method not allowed');
  }

  switch (req.url.split('?')[0]) {
    case '/':
      return res.end('DevOps Final Project');
    case '/health':
      res.setHeader('Content-Type', 'application/json');
      return res.end(JSON.stringify({ status: 'ok' }));
    case '/metrics':
      try {
        const metrics = await register.metrics();
        res.setHeader('Content-Type', register.contentType);
        return res.end(metrics);
      } catch {
        res.statusCode = 500;
        return res.end('Metrics unavailable');
      }
    default:
      res.statusCode = 404;
      res.end('Not found');
  }
});

if (require.main === module) {
  server.listen(process.env.PORT || 3000, '0.0.0.0');
}
module.exports = server;
