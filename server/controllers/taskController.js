import mongoose from 'mongoose';
import Task from '../models/Task.js';
import { AppError } from '../utils/AppError.js';
import { buildMatch, SORTS, startOfDay } from '../utils/taskQuery.js';

// Another user's task is reported as 404 so its existence is not revealed.
const notFound = () => new AppError(404, 'Task not found');

function ownedFilter(req) {
  if (!mongoose.isValidObjectId(req.params.id)) throw new AppError(400, 'Invalid task id');
  return { _id: req.params.id, user: req.user._id };
}

export async function listTasks(req, res) {
  const q = res.locals.query;
  const match = buildMatch(req.user.id, q);
  const [counted] = await Task.aggregate([{ $match: match }, { $count: 'total' }]);
  const total = counted?.total ?? 0;
  const pages = Math.max(1, Math.ceil(total / q.limit));
  const tasks = await Task.aggregate([
    { $match: match },
    { $addFields: { noDue: { $eq: [{ $ifNull: ['$dueDate', null] }, null] } } },
    { $sort: SORTS[q.sort] },
    { $skip: (q.page - 1) * q.limit },
    { $limit: q.limit },
    { $project: { noDue: 0, __v: 0 } },
  ]);
  res.json({ tasks, pagination: { page: q.page, limit: q.limit, total, pages } });
}

export async function createTask(req, res) {
  const task = await Task.create({ ...res.locals.body, user: req.user._id });
  res.status(201).json({ task });
}

export async function getTask(req, res) {
  const task = await Task.findOne(ownedFilter(req));
  if (!task) throw notFound();
  res.json({ task });
}

export async function updateTask(req, res) {
  const task = await Task.findOneAndUpdate(ownedFilter(req), res.locals.body, {
    returnDocument: 'after',
    runValidators: true,
  });
  if (!task) throw notFound();
  res.json({ task });
}

export async function deleteTask(req, res) {
  const task = await Task.findOneAndDelete(ownedFilter(req));
  if (!task) throw notFound();
  res.status(204).end();
}

export async function getStats(req, res) {
  const today = startOfDay(res.locals.query.today);
  const user = req.user._id;
  const open = { $match: { status: { $ne: 'Completed' } } };

  const [result] = await Task.aggregate([
    { $match: { user } },
    {
      $facet: {
        status: [{ $group: { _id: '$status', count: { $sum: 1 } } }],
        priority: [open, { $group: { _id: '$priority', count: { $sum: 1 } } }],
        recent: [{ $sort: { createdAt: -1, _id: -1 } }, { $limit: 5 }],
        upcoming: [open, { $match: { dueDate: { $gte: today } } }, { $sort: { dueDate: 1, _id: 1 } }, { $limit: 5 }],
        overdue: [open, { $match: { dueDate: { $ne: null, $lt: today } } }, { $count: 'count' }],
      },
    },
  ]);

  const toMap = (rows) => Object.fromEntries(rows.map((r) => [r._id, r.count]));
  const s = toMap(result.status);
  const p = toMap(result.priority);
  const completed = s.Completed ?? 0;
  const pending = s.Pending ?? 0;
  const inProgress = s['In Progress'] ?? 0;
  const total = completed + pending + inProgress;

  res.json({
    total,
    completed,
    pending,
    inProgress,
    overdue: result.overdue[0]?.count ?? 0,
    completionPercentage: total ? Math.round((completed / total) * 100) : 0,
    openByPriority: { High: p.High ?? 0, Medium: p.Medium ?? 0, Low: p.Low ?? 0 },
    recent: result.recent,
    upcoming: result.upcoming,
  });
}
