import mongoose from 'mongoose';

const { Schema } = mongoose;
export const statuses = ['Open', 'In Progress', 'In Review', 'Resolved'];
export const priorities = ['Low', 'Medium', 'High', 'Critical'];
export const types = ['Bug', 'Feature', 'Task'];

const projectSchema = new Schema({
  name: { type: String, required: true, trim: true, maxlength: 70 },
  description: { type: String, trim: true, maxlength: 300, default: '' },
  key: { type: String, required: true, unique: true },
  color: { type: String, enum: ['violet', 'blue', 'orange', 'teal'], default: 'violet' },
  status: { type: String, enum: ['Active', 'Completed', 'Archived'], default: 'Active' },
  nextIssueNumber: { type: Number, default: 1 }
}, { timestamps: true });

const issueSchema = new Schema({
  project: { type: Schema.Types.ObjectId, ref: 'Project', required: true, index: true },
  number: { type: Number, required: true },
  title: { type: String, required: true, trim: true, maxlength: 140 },
  description: { type: String, trim: true, maxlength: 3000, default: '' },
  status: { type: String, enum: statuses, default: 'Open' },
  priority: { type: String, enum: priorities, default: 'Medium' },
  type: { type: String, enum: types, default: 'Task' }
}, { timestamps: true });
issueSchema.index({ project: 1, number: 1 }, { unique: true });

export const Project = mongoose.model('Project', projectSchema);
export const Issue = mongoose.model('Issue', issueSchema);
