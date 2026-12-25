const path = require('node:path');
const { existsSync } = require('node:fs');
const express = require('express');
const chat = require('./api/chat');

if (existsSync(path.join(__dirname, '.env'))) process.loadEnvFile(path.join(__dirname, '.env'));

const app = express();
app.disable('x-powered-by');
app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  next();
});

app.all('/api/chat', express.json({ limit: '128kb' }), chat);

app.use('/assets', express.static(path.join(__dirname, 'assets')));
app.use('/data', express.static(path.join(__dirname, 'data')));
const serveSite = express.static(__dirname, { redirect: false });
app.use((req, res, next) => {
  if (!/^(?:GET|HEAD)$/.test(req.method)) return next();
  if (!/^\/(?:[\w-]+\.(?:html|css|js|ico|png|txt|xml)|[\w-]+|premium\/login(?:\.html)?)?$/.test(req.path) ||
      /^\/(?:server\.js|package\.json)$/i.test(req.path)) return next();
  if (/^\/(?:[\w-]+|premium\/login)$/.test(req.path)) {
    return res.sendFile(path.join(__dirname, req.path + '.html'), error => {
      if (error?.status === 404) next();
      else if (error) next(error);
    });
  }
  serveSite(req, res, next);
});
app.use((req, res) => res.status(404).sendFile(path.join(__dirname, '404.html')));
app.use((error, req, res, next) => {
  if (error.status === 413) return res.status(413).json({ error: 'The request is too large.' });
  if (error.status === 400) return res.status(400).json({ error: 'The JSON request is invalid.' });
  return next(error);
});

if (require.main === module) {
  const port = process.env.PORT || 3000;
  app.listen(port, () => console.log('Mecknown is running on port ' + port));
}
module.exports = app;
