import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import { randomBytes } from 'node:crypto';
import { Project, Issue, statuses, priorities, types } from './models.js';

class HttpError extends Error {
  constructor(status, message) { super(message); this.status = status; }
}
const fail = (status, message) => { throw new HttpError(status, message); };
const validId = id => mongoose.isValidObjectId(id) || fail(400, 'Invalid record ID.');
const findProject = async id => {
  validId(id);
  return await Project.findById(id) || fail(404, 'Project not found.');
};
const findIssue = async id => {
  validId(id);
  return await Issue.findById(id) || fail(404, 'Issue not found.');
};
const pick = (body = {}, fields) => Object.fromEntries(fields.filter(key => body[key] !== undefined).map(key => [key, body[key]]));
const escapePattern = value => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

async function projectSummaries(projects) {
  const counts = await Issue.aggregate([
    { $match: { project: { $in: projects.map(p => p._id) } } },
    { $group: { _id: '$project', total: { $sum: 1 }, resolved: { $sum: { $cond: [{ $eq: ['$status', 'Resolved'] }, 1, 0] } } } }
  ]);
  const byId = new Map(counts.map(c => [String(c._id), c]));
  return projects.map(p => ({ ...p.toObject(), issueCount: byId.get(String(p._id))?.total || 0, resolvedCount: byId.get(String(p._id))?.resolved || 0 }));
}

export function createApp({ clientUrl = 'http://localhost:5173' } = {}) {
  const app = express();
  app.use(cors({ origin: clientUrl }));
  app.use(express.json({ limit: '32kb' }));
  app.get('/api/health', (_req, res) => res.json({ status: 'ok', database: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected' }));

  app.get('/api/projects', async (_req, res) => {
    res.json(await projectSummaries(await Project.find().sort({ updatedAt: -1 })));
  });
  app.post('/api/projects', async (req, res) => {
    const fields = pick(req.body, ['name', 'description', 'color', 'status']);
    const prefix = String(fields.name || 'PRJ').replace(/[^a-z0-9]/gi, '').slice(0, 3).toUpperCase() || 'PRJ';
    const project = await Project.create({ ...fields, key: prefix + randomBytes(3).toString('hex').toUpperCase() });
    res.status(201).json({ ...project.toObject(), issueCount: 0, resolvedCount: 0 });
  });
  app.get('/api/projects/:id', async (req, res) => {
    const [project] = await projectSummaries([await findProject(req.params.id)]);
    res.json(project);
  });
  app.put('/api/projects/:id', async (req, res) => {
    const project = await findProject(req.params.id);
    project.set(pick(req.body, ['name', 'description', 'color', 'status']));
    await project.save();
    res.json((await projectSummaries([project]))[0]);
  });
  app.delete('/api/projects/:id', async (req, res) => {
    const project = await findProject(req.params.id);
    await Issue.deleteMany({ project: project._id });
    await project.deleteOne();
    res.status(204).end();
  });

  app.get('/api/issues', async (req, res) => {
    const filter = {};
    if (req.query.project) { validId(req.query.project); filter.project = req.query.project; }
    for (const [field, options] of [['status', statuses], ['priority', priorities], ['type', types]]) {
      if (req.query[field]) {
        if (!options.includes(req.query[field])) fail(400, 'Invalid ' + field + '.');
        filter[field] = req.query[field];
      }
    }
    if (req.query.q) {
      if (typeof req.query.q !== 'string') fail(400, 'Invalid search.');
      filter.title = { $regex: escapePattern(req.query.q.slice(0, 140)), $options: 'i' };
    }
    let issues = await Issue.find(filter).populate('project', 'name key color').sort({ updatedAt: -1 });
    if (req.query.sort === 'priority') issues.sort((a, b) => priorities.indexOf(b.priority) - priorities.indexOf(a.priority));
    if (req.query.sort === 'created') issues.sort((a, b) => b.createdAt - a.createdAt);
    res.json(issues);
  });
  app.post('/api/issues', async (req, res) => {
    const project = await findProject(req.body?.project);
    const counter = await Project.findByIdAndUpdate(project._id, { $inc: { nextIssueNumber: 1 } }, { returnDocument: 'before' });
    if (!counter) fail(404, 'Project not found.');
    const issue = await Issue.create({ ...pick(req.body, ['title', 'description', 'status', 'priority', 'type']), project: project._id, number: counter.nextIssueNumber });
    await issue.populate('project', 'name key color');
    res.status(201).json(issue);
  });
  app.get('/api/issues/:id', async (req, res) => {
    const issue = await findIssue(req.params.id);
    res.json(await issue.populate('project', 'name key color'));
  });
  app.put('/api/issues/:id', async (req, res) => {
    const issue = await findIssue(req.params.id);
    if (req.body?.project && String(req.body.project) !== String(issue.project)) {
      const project = await findProject(req.body.project);
      const counter = await Project.findByIdAndUpdate(project._id, { $inc: { nextIssueNumber: 1 } }, { returnDocument: 'before' });
      if (!counter) fail(404, 'Project not found.');
      issue.project = project._id;
      issue.number = counter.nextIssueNumber;
    }
    issue.set(pick(req.body, ['title', 'description', 'status', 'priority', 'type']));
    await issue.save();
    res.json(await issue.populate('project', 'name key color'));
  });
  app.delete('/api/issues/:id', async (req, res) => {
    await (await findIssue(req.params.id)).deleteOne();
    res.status(204).end();
  });
  app.get('/api/dashboard', async (_req, res) => {
    const [projects, groups, recent] = await Promise.all([
      Project.find().sort({ updatedAt: -1 }),
      Issue.aggregate([{ $group: { _id: { status: '$status', priority: '$priority' }, count: { $sum: 1 } } }]),
      Issue.find().populate('project', 'name key color').sort({ updatedAt: -1 }).limit(8)
    ]);
    const stats = { projects: projects.length, issues: 0, open: 0, inProgress: 0, inReview: 0, resolved: 0, critical: 0 };
    for (const group of groups) {
      const { status, priority } = group._id;
      stats.issues += group.count;
      if (status === 'Open') stats.open += group.count;
      if (status === 'In Progress') stats.inProgress += group.count;
      if (status === 'In Review') stats.inReview += group.count;
      if (status === 'Resolved') stats.resolved += group.count;
      if (priority === 'Critical' && status !== 'Resolved') stats.critical += group.count;
    }
    res.json({ stats, projects: await projectSummaries(projects), recent });
  });
  app.use('/api', (_req, _res, next) => next(new HttpError(404, 'Endpoint not found.')));
  app.use((err, _req, res, _next) => {
    if (err.name === 'ValidationError') return res.status(400).json({ error: Object.values(err.errors).map(e => e.message).join(' ') });
    if (err.name === 'CastError') return res.status(400).json({ error: 'Invalid field value.' });
    if (err.code === 11000) return res.status(409).json({ error: 'A record with this identifier already exists. Please retry.' });
    if (err instanceof HttpError) return res.status(err.status).json({ error: err.message });
    if (err.type === 'entity.parse.failed') return res.status(400).json({ error: 'Invalid JSON.' });
    console.error(err);
    res.status(500).json({ error: 'Something went wrong. Please try again.' });
  });
  return app;
}
