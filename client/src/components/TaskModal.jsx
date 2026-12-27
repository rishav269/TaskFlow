import { useState } from 'react';
import Modal from './Modal.jsx';
import { taskApi, errorMessage } from '../services/api.js';
import { useToast } from '../context/ToastContext.jsx';

export default function TaskModal({ task, onClose, onSaved }) {
  const toast = useToast();
  const [form, setForm] = useState({
    title: task?.title ?? '',
    description: task?.description ?? '',
    status: task?.status ?? 'Pending',
    priority: task?.priority ?? 'Medium',
    dueDate: task?.dueDate?.slice(0, 10) ?? '',
  });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const bind = (name) => ({ name, value: form[name], onChange: (e) => setForm({ ...form, [name]: e.target.value }) });

  async function submit(e) {
    e.preventDefault();
    if (!form.title.trim()) return setError('Title is required');
    setBusy(true);
    setError('');
    try {
      await (task ? taskApi.update(task._id, form) : taskApi.create(form));
      toast(task ? 'Changes saved' : 'Task created');
      onSaved();
    } catch (err) {
      setError(errorMessage(err));
      setBusy(false);
    }
  }

  return (
    <Modal title={task ? 'Edit task' : 'New task'} onClose={onClose}>
      <form onSubmit={submit} noValidate>
        {error && <p className="form-error" role="alert">{error}</p>}
        <label>Title<input {...bind('title')} maxLength={120} autoFocus /></label>
        <label>Description<textarea {...bind('description')} maxLength={2000} rows={4} /></label>
        <div className="row">
          <label>Status
            <select {...bind('status')}><option>Pending</option><option>In Progress</option><option>Completed</option></select>
          </label>
          <label>Priority
            <select {...bind('priority')}><option>Low</option><option>Medium</option><option>High</option></select>
          </label>
          <label>Due date<input type="date" {...bind('dueDate')} /></label>
        </div>
        <div className="actions">
          <button type="button" className="btn" onClick={onClose}>Cancel</button>
          <button className="btn primary" disabled={busy}>{busy ? 'Saving…' : task ? 'Save changes' : 'Create task'}</button>
        </div>
      </form>
    </Modal>
  );
}
