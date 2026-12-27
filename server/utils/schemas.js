import { z } from 'zod';
import { STATUSES, PRIORITIES } from '../models/Task.js';

const email = z.string().trim().toLowerCase().pipe(z.email('Enter a valid email address'));
// bcrypt only reads the first 72 bytes, so longer passwords are rejected.
const fitsBcrypt = (v) => Buffer.byteLength(v) <= 72;

export const registerSchema = z.strictObject({
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(60),
  email,
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .refine(fitsBcrypt, 'Password is too long')
    .regex(/[A-Za-z]/, 'Password needs at least one letter')
    .regex(/\d/, 'Password needs at least one number'),
});

export const loginSchema = z.strictObject({
  email,
  password: z.string().min(1, 'Password is required').refine(fitsBcrypt, 'Password is too long'),
});

const day = z.iso.date('Use a valid date (YYYY-MM-DD)');

const taskFields = {
  title: z.string().trim().min(1, 'Title is required').max(120, 'Title is limited to 120 characters'),
  description: z.string().trim().max(2000, 'Description is limited to 2000 characters'),
  status: z.enum(STATUSES),
  priority: z.enum(PRIORITIES),
  dueDate: z.union([day, z.literal(''), z.null()]).transform((v) => (v ? new Date(v) : null)),
};

export const createTaskSchema = z.strictObject({
  title: taskFields.title,
  description: taskFields.description.optional(),
  status: taskFields.status.optional(),
  priority: taskFields.priority.optional(),
  dueDate: taskFields.dueDate.optional(),
});

export const updateTaskSchema = z
  .strictObject(taskFields)
  .partial()
  .refine((v) => Object.keys(v).length > 0, 'Provide at least one field to update');

export const listQuerySchema = z.object({
  search: z.string().trim().max(120).optional(),
  status: z.enum(STATUSES).optional(),
  priority: z.enum(PRIORITIES).optional(),
  overdue: z.enum(['true', 'false']).optional(),
  sort: z.enum(['newest', 'oldest', 'due_asc', 'due_desc']).default('newest'),
  page: z.coerce.number().int().min(1).max(100000).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(10),
  today: day.optional(),
});
