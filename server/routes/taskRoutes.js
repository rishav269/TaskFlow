import { Router } from 'express';
import * as tasks from '../controllers/taskController.js';
import { requireAuth } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { createTaskSchema, updateTaskSchema, listQuerySchema } from '../utils/schemas.js';

const router = Router();
router.use(requireAuth);
router.get('/stats', validate(listQuerySchema, 'query'), tasks.getStats); // must precede /:id
router.route('/').get(validate(listQuerySchema, 'query'), tasks.listTasks).post(validate(createTaskSchema), tasks.createTask);
router.route('/:id').get(tasks.getTask).put(validate(updateTaskSchema), tasks.updateTask).delete(tasks.deleteTask);
export default router;
