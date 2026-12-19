import dotenv from 'dotenv';
import { MongoBinary } from 'mongodb-memory-server-core';
import { spawn } from 'node:child_process';
import { mkdirSync, openSync } from 'node:fs';
import net from 'node:net';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../../', import.meta.url));
dotenv.config({ path: path.join(root, '.env'), quiet: true });
const localUri = 'mongodb://127.0.0.1:27017/devtrack';
let mongo;
let app;
let stopping = false;

function mongoPortOpen() {
  return new Promise(resolve => {
    const socket = net.connect(27017, '127.0.0.1');
    socket.setTimeout(800);
    socket.once('connect', () => { socket.destroy(); resolve(true); });
    socket.once('error', () => resolve(false));
    socket.once('timeout', () => { socket.destroy(); resolve(false); });
  });
}

function stop(code = 0) {
  if (stopping) return;
  stopping = true;
  app?.kill('SIGTERM');
  if (mongo && mongo.exitCode === null) {
    mongo.once('exit', () => process.exit(code));
    mongo.kill('SIGTERM');
  } else process.exit(code);
}
process.on('SIGINT', () => stop());
process.on('SIGTERM', () => stop());

try {
  const uri = process.env.MONGODB_URI || localUri;
  if (uri === localUri && !(await mongoPortOpen())) {
    const dataDir = path.join(root, '.cache', 'mongodb');
    mkdirSync(dataDir, { recursive: true });
    const binary = await MongoBinary.getPath({ version: '8.3.16' });
    const log = openSync(path.join(root, '.cache', 'mongod.log'), 'a');
    mongo = spawn(binary, ['--dbpath', dataDir, '--bind_ip', '127.0.0.1', '--port', '27017'], { stdio: ['ignore', log, log] });
    mongo.once('error', error => { console.error(error.message); stop(1); });
    mongo.once('exit', code => {
      if (!stopping) { console.error('Local MongoDB exited. See .cache/mongod.log.'); stop(code || 1); }
    });
    const deadline = Date.now() + 30000;
    while (!(await mongoPortOpen())) {
      if (Date.now() > deadline) throw new Error('MongoDB did not start. See .cache/mongod.log.');
      await new Promise(resolve => setTimeout(resolve, 250));
    }
    console.log('Local MongoDB is ready.');
  }
  app = spawn('npm', ['run', 'dev:app'], { cwd: root, stdio: 'inherit', env: process.env });
  app.once('error', error => { console.error(error.message); stop(1); });
  app.once('exit', code => stop(code || 0));
} catch (error) {
  console.error('Could not start DevTrack:', error.message);
  stop(1);
}
