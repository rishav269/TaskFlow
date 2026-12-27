import mongoose from 'mongoose';

export const startOfDay = (day) => new Date(day ?? new Date().toISOString().slice(0, 10));

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/**
 * Builds a $match stage, always scoped to the owner. Every value here has been
 * validated, so the operators are written by us and never come from the client.
 */
export function buildMatch(userId, q) {
  const and = [{ user: new mongoose.Types.ObjectId(userId) }];
  if (q.search) and.push({ title: { $regex: escapeRegex(q.search), $options: 'i' } });
  if (q.status) and.push({ status: q.status });
  if (q.priority) and.push({ priority: q.priority });
  if (q.overdue === 'true') {
    and.push({ dueDate: { $ne: null, $lt: startOfDay(q.today) } }, { status: { $ne: 'Completed' } });
  }
  return { $and: and };
}

// Tasks without a due date go last in both due-date directions.
export const SORTS = {
  newest: { createdAt: -1, _id: -1 },
  oldest: { createdAt: 1, _id: 1 },
  due_asc: { noDue: 1, dueDate: 1, _id: 1 },
  due_desc: { noDue: 1, dueDate: -1, _id: -1 },
};
