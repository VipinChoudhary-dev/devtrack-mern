import dotenv from 'dotenv';
import { fileURLToPath } from 'node:url';
dotenv.config({ path: fileURLToPath(new URL('../../.env', import.meta.url)), quiet: true });
import mongoose from 'mongoose';
import { Project, Issue } from './models.js';

const samples = [
  { name: 'Atlas API', key: 'ATL', color: 'violet', description: 'Core services and endpoints powering the platform.', issues: [
    ['Add pagination to activity endpoints', 'In Progress', 'High', 'Task'],
    ['Resolve duplicate webhook events', 'Open', 'Critical', 'Bug'],
    ['Document response format', 'Resolved', 'Low', 'Task'],
    ['Introduce request tracing', 'In Review', 'Medium', 'Feature'],
    ['Update reporting endpoints', 'Resolved', 'Medium', 'Task'],
    ['Improve export response times', 'Open', 'High', 'Task'],
    ['Fix date formatting in exports', 'Resolved', 'Low', 'Bug']
  ] },
  { name: 'Orbit Console', key: 'ORB', color: 'blue', description: 'The operations dashboard for internal teams.', issues: [
    ['Refresh the project navigation', 'In Progress', 'High', 'Feature'],
    ['Fix chart labels on narrow screens', 'Open', 'Medium', 'Bug'],
    ['Build activity history panel', 'Resolved', 'Medium', 'Feature'],
    ['Improve empty states', 'Resolved', 'Low', 'Task'],
    ['Add workspace preferences', 'In Review', 'Medium', 'Task']
  ] },
  { name: 'Beacon Mobile', key: 'BCN', color: 'teal', description: 'Mobile experience for field teams and customers.', issues: [
    ['Improve offline sync feedback', 'Open', 'High', 'Feature'],
    ['Fix calendar scrolling on iOS', 'In Progress', 'Medium', 'Bug'],
    ['Update onboarding screens', 'Resolved', 'Low', 'Task'],
    ['Add notification preferences', 'Resolved', 'Medium', 'Feature']
  ] }
];

try {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/devtrack', { serverSelectionTimeoutMS: 5000 });
  if (await Project.exists({})) {
    console.log('Workspace already contains projects. Seed skipped.');
  } else {
    for (const [index, sample] of samples.entries()) {
      const { issues, ...fields } = sample;
      const project = await Project.create({ ...fields, nextIssueNumber: issues.length + 1 });
      await Issue.insertMany(issues.map(([title, status, priority, type], i) => ({
        project: project._id, number: i + 1, title, status, priority, type,
        description: 'Track this work through the project workflow.',
        updatedAt: new Date(Date.now() - (i * 9 + index * 3 + 1) * 3600000)
      })));
    }
    console.log('Sample workspace created.');
  }
} catch (error) {
  console.error('Seed failed:', error.message);
  process.exitCode = 1;
} finally { await mongoose.disconnect(); }
