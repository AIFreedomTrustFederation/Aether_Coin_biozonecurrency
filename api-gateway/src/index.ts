/**
 * Legacy standalone API gateway. Request authentication is unavailable.
 * Retain the entrypoint for compatibility without forwarding any requests.
 * Other gateway/router entrypoints require separate review.
 */
import express from 'express';
import helmet from 'helmet';

const app = express();
const port = Number(process.env.API_GATEWAY_PORT || 4000);

app.use(helmet());
app.use((_req, res) => {
  res.set('Cache-Control', 'no-store');
  res.status(503).json({
    error: 'Legacy gateway unavailable',
    code: 'GATEWAY_AUTH_UNAVAILABLE'
  });
});

// Do not expose this legacy refusal-only process beyond loopback.
const server = app.listen(port, '127.0.0.1', () => {
  const address = server.address();
  if (address && typeof address !== 'string') {
    console.log(`Legacy gateway unavailable; loopback refusal endpoint only ${address.address}:${address.port}`);
  }
});

export default app;
