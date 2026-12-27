import { Link } from 'react-router-dom';
import { AlarmClock, CheckCircle2, CircleDashed, ListTodo, Timer } from 'lucide-react';
import StatCard from '../components/StatCard.jsx';
import TaskList from '../components/TaskList.jsx';
import { Loader, ErrorState, EmptyState } from '../components/States.jsx';
import { useTasks } from '../components/Layout.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useFetch } from '../hooks/useFetch.js';
import { taskApi } from '../services/api.js';
import { today, formatDate } from '../services/dates.js';

export default function Dashboard() {
  const { user } = useAuth();
  const { version, openTask } = useTasks();
  const { data, error, reload } = useFetch((signal) => taskApi.stats({ today: today() }, signal), [version]);

  if (error) return <ErrorState message={error} onRetry={reload} />;
  if (!data) return <Loader label="Loading your dashboard" />;
  const open = data.pending + data.inProgress;

  return (
    <>
      <section className="welcome">
        <h2>Welcome back, {user.name.split(' ')[0]}</h2>
        <p>
          {open ? `You have ${open} open ${open === 1 ? 'task' : 'tasks'}.` : 'You have no open tasks.'}
          {data.overdue > 0 && <> <Link to="/tasks?overdue=true" className="overdue">{data.overdue} overdue</Link>.</>}
        </p>
      </section>

      <section className="stats">
        <StatCard label="Total tasks" value={data.total} icon={ListTodo} tone="blue" to="/tasks" />
        <StatCard label="Pending" value={data.pending} icon={CircleDashed} tone="amber" to="/tasks?status=Pending" />
        <StatCard label="In progress" value={data.inProgress} icon={Timer} tone="violet" to="/tasks?status=In+Progress" />
        <StatCard label="Completed" value={data.completed} icon={CheckCircle2} tone="green" to="/tasks?status=Completed" />
      </section>

      <div className="overview">
        <section className="card">
          <h2>Completion</h2>
          <div className="ring" style={{ '--p': data.completionPercentage }} role="img" aria-label={`${data.completionPercentage}% complete`}>
            <strong>{data.completionPercentage}%</strong>
          </div>
          <p className="muted center">{data.completed} of {data.total} tasks done</p>
        </section>
        <section className="card">
          <h2>Open tasks by priority</h2>
          {Object.entries(data.openByPriority).map(([level, count]) => (
            <Link key={level} to={`/tasks?priority=${level}`} className={`bar ${level.toLowerCase()}`}>
              <span>{level}</span>
              <i><b style={{ width: `${open ? (count / open) * 100 : 0}%` }} /></i>
              <span>{count}</span>
            </Link>
          ))}
        </section>
        <section className="card">
          <h2><AlarmClock size={18} /> Upcoming deadlines</h2>
          {data.upcoming.length === 0 && <p className="muted">No upcoming deadlines.</p>}
          {data.upcoming.map((t) => (
            <button key={t._id} className="deadline" onClick={() => openTask(t)}>
              <span>{t.title}</span><time>{formatDate(t.dueDate)}</time>
            </button>
          ))}
        </section>
      </div>

      <section>
        <div className="section-head"><h2>Recent tasks</h2><Link to="/tasks">View all</Link></div>
        {data.recent.length ? (
          <TaskList tasks={data.recent} />
        ) : (
          <EmptyState title="No tasks yet" hint="Add your first task to start tracking progress." action={<button className="btn primary" onClick={() => openTask(null)}>Create task</button>} />
        )}
      </section>
    </>
  );
}
