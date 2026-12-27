import { env, assertEnv } from './config/env.js';
import { connectDB } from './config/db.js';
import { createApp } from './app.js';

try {
  assertEnv();
  await connectDB(env.mongoUri);
  createApp().listen(env.port, () => console.log(`TaskFlow API listening on port ${env.port}`));
} catch (err) {
  console.error('Failed to start:', err.message);
  process.exit(1);
}
