import mongoose from 'mongoose';
import { readConfig } from './config.js';
import { createApp } from './app.js';
try {
  const config = readConfig(process.env);
  await mongoose.connect(config.MONGODB_URI, { serverSelectionTimeoutMS: 10000 });
  // Ensure email uniqueness before accepting registration requests.
  const { User } = await import('./user.js');
  await User.init();
  const app = await createApp(config);
  const server = app.listen(config.PORT, '0.0.0.0', () => console.log('Trawenza account API is ready.'));
  const shutdown = () => server.close(() => { void mongoose.disconnect().finally(() => process.exit(0)); });
  process.on('SIGTERM', shutdown); process.on('SIGINT', shutdown);
} catch {
  console.error('Account API startup failed. Check server environment configuration and MongoDB access; no requests are being accepted.');
  process.exitCode = 1;
}
