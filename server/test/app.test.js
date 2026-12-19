import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server-core';
import request from 'supertest';
import { createApp } from '../src/app.js';
import { Project, Issue } from '../src/models.js';

let mongo;
const app = createApp();
before(async () => {
  if (process.env.TEST_MONGODB_URI) await mongoose.connect(process.env.TEST_MONGODB_URI, { dbName: 'devtrack_test_' + process.pid });
  else {
    mongo = await MongoMemoryServer.create();
    await mongoose.connect(mongo.getUri());
  }
  await Promise.all([Project.init(), Issue.init()]);
});
after(async () => {
  if (mongoose.connection.readyState === 1) await mongoose.connection.dropDatabase();
  await mongoose.disconnect();
  if (mongo) await mongo.stop();
});
test('project and issue lifecycle, dashboard and filters', async () => {
  const project = await request(app).post('/api/projects').send({ name: 'Test project', color: 'blue' }).expect(201);
  const id = project.body._id;
  const issue = await request(app).post('/api/issues').send({ project: id, title: 'Update docs', priority: 'High' }).expect(201);
  assert.equal(issue.body.number, 1);
  await request(app).put('/api/issues/' + issue.body._id).send({ status: 'Resolved' }).expect(200);
  const list = await request(app).get('/api/issues').query({ q: 'docs', status: 'Resolved', project: id }).expect(200);
  assert.equal(list.body.length, 1);
  const dashboard = await request(app).get('/api/dashboard').expect(200);
  assert.equal(dashboard.body.stats.resolved, 1);
  assert.equal(dashboard.body.projects[0].resolvedCount, 1);
  await request(app).put('/api/projects/' + id).send({ name: 'Updated project' }).expect(200);
  await request(app).delete('/api/projects/' + id).expect(204);
  assert.equal((await request(app).get('/api/issues').expect(200)).body.length, 0);
});
test('invalid fields and missing records return useful errors', async () => {
  await request(app).post('/api/projects').send({ name: '' }).expect(400);
  await request(app).get('/api/projects/not-an-id').expect(400);
  await request(app).get('/api/issues/000000000000000000000000').expect(404);
  await request(app).get('/api/issues').query({ status: 'Unknown' }).expect(400);
  const p = await request(app).post('/api/projects').send({ name: 'Validation' }).expect(201);
  await request(app).post('/api/issues').send({ project: p.body._id, title: 'Bad priority', priority: 'Urgent' }).expect(400);
  await request(app).delete('/api/projects/' + p.body._id).expect(204);
});
test('issues can move between projects and keep project-specific numbers', async () => {
  const first = (await request(app).post('/api/projects').send({ name: 'First' }).expect(201)).body;
  const second = (await request(app).post('/api/projects').send({ name: 'Second' }).expect(201)).body;
  const issue = (await request(app).post('/api/issues').send({ project: first._id, title: 'Fix [labels]' }).expect(201)).body;
  const moved = (await request(app).put('/api/issues/' + issue._id).send({ project: second._id }).expect(200)).body;
  assert.equal(moved.project._id, second._id);
  assert.equal(moved.number, 1);
  const found = (await request(app).get('/api/issues').query({ q: '[labels]' }).expect(200)).body;
  assert.equal(found.length, 1);
  await request(app).delete('/api/projects/' + first._id).expect(204);
  await request(app).delete('/api/projects/' + second._id).expect(204);
});
test('concurrent issue creation assigns distinct project numbers', async () => {
  const project = (await request(app).post('/api/projects').send({ name: 'Concurrent' }).expect(201)).body;
  const responses = await Promise.all(Array.from({ length: 8 }, (_, index) =>
    request(app).post('/api/issues').send({ project: project._id, title: 'Issue ' + index }).expect(201)
  ));
  assert.deepEqual(responses.map(response => response.body.number).sort((a, b) => a - b), [1, 2, 3, 4, 5, 6, 7, 8]);
  await request(app).delete('/api/projects/' + project._id).expect(204);
});
