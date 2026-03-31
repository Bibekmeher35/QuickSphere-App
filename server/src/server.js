require('dotenv').config();

const app = require('./app');
const { connectDb } = require('./config/db');

const PORT = process.env.PORT || 5000;

async function start() {
  const sec = process.env.JWT_SECRET && String(process.env.JWT_SECRET).trim();
  if (!sec || sec.length < 16 || /change_me/i.test(sec)) {
    // eslint-disable-next-line no-console
    console.warn(
      '[server] Set a strong unique JWT_SECRET in server/.env (not a placeholder). If you change it, sign in again — old tokens become invalid (401).'
    );
  }
  await connectDb();
  app.listen(PORT, '0.0.0.0', () => {
    // eslint-disable-next-line no-console
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
    console.log(`Local network access: http://10.18.189.110:${PORT}`);
  });
}

start().catch((err) => {
  // eslint-disable-next-line no-console
  console.error('Failed to start server:', err);
  process.exit(1);
});

