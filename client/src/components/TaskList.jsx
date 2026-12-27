import { useState } from 'react';
import { Check, Pencil, Trash2 } from 'lucide-react';
import ConfirmDialog from './ConfirmDialog.jsx';
import { useTasks } from './Layout.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { taskApi, errorMessage } from '../services/api.js';
import { formatDate, isOverdue } from '../services/dates.js';

export default function TaskList({ tasks, onDeleted }) {
  const { openTask, refresh } = useTasks();
  const toast = useToast();
  const [doomed, setDoomed] = useState(null);
  const [busyId, setBusyId] = useState(null);

  async function setStatus(task, status) {
    setBusyId(task._id);
    try {
      await taskApi.update(task._id, { status });
      toast(`Marked as ${status}`);
      refresh();
    } catch (err) {
      toast(errorMessage(err), 'error');
    } finally {
      setBusyId(null);
    }
  }

  async function remove() {
    setBusyId(doomed._id);
    try {
      await taskApi.remove(doomed._id);
      toast('Task deleted');
      setDoomed(null);
      if (onDeleted) onDeleted();
      else refresh();
    } catch (err) {
      toast(errorMessage(err), 'error');
    } finally {
      setBusyId(null);
    }
  }

  return (
    <>
      <ul className="tasks">
        {tasks.map((task) => {
          const done = task.status === 'Completed';
          return (
            <li key={task._id} className={`task ${task.priority.toLowerCase()} ${done ? 'done' : ''}`}>
              <button
                className="check"
                aria-label={done ? `Reopen ${task.title}` : `Complete ${task.title}`}
                disabled={busyId === task._id}
                onClick={() => setStatus(task, done ? 'Pending' : 'Completed')}
              >
                {done && <Check size={14} />}
              </button>
              <div className="task-body">
                <h3>{task.title}</h3>
                {task.description && <p>{task.description}</p>}
                <div className="meta">
                  <span className="priority">{task.priority} priority</span>
                  <span className={isOverdue(task) ? 'overdue' : ''}>
                    {task.dueDate ? `${isOverdue(task) ? 'Overdue, was due' : 'Due'} ${formatDate(task.dueDate)}` : 'No due date'}
                  </span>
                </div>
              </div>
              <div className="task-controls">
                <select aria-label={`Status of ${task.title}`} value={task.status} disabled={busyId === task._id} onChange={(e) => setStatus(task, e.target.value)}>
                  <option>Pending</option><option>In Progress</option><option>Completed</option>
                </select>
                <button className="icon-btn" aria-label={`Edit ${task.title}`} onClick={() => openTask(task)}><Pencil size={17} /></button>
                <button className="icon-btn" aria-label={`Delete ${task.title}`} onClick={() => setDoomed(task)}><Trash2 size={17} /></button>
              </div>
            </li>
          );
        })}
      </ul>
      {doomed && (
        <ConfirmDialog title="Delete task?" message={`“${doomed.title}” will be permanently removed.`} confirmLabel="Delete task" busy={busyId === doomed._id} onConfirm={remove} onCancel={() => setDoomed(null)} />
      )}
    </>
  );
}
