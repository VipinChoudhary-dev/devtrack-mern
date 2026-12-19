import dotenv from 'dotenv';
import { fileURLToPath } from 'node:url';
dotenv.config({ path: fileURLToPath(new URL('../../.env', import.meta.url)), quiet: true });
import mongoose from 'mongoose';
import { createApp } from './app.js';
import express from 'express';
import path from 'node:path';

const port = process.env.PORT || 5055;
const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/devtrack';
try {
  await mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 });
  const app = createApp({ clientUrl: process.env.CLIENT_URL || 'http://localhost:5173' });
  if (process.env.NODE_ENV === 'production') {
    const dist = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../client/dist');
    app.use(express.static(dist));
    app.get('/{*path}', (_req, res) => res.sendFile(path.join(dist, 'index.html')));
  }
  app.listen(port, () => console.log('DevTrack API listening on port ' + port));
} catch (error) {
  console.error('Could not connect to MongoDB. Check MONGODB_URI and start MongoDB.', error.message);
  process.exitCode = 1;
}
