import { useAuth } from '../context/AuthContext.jsx';
import { useTasks } from '../components/Layout.jsx';
import { useFetch } from '../hooks/useFetch.js';
import { taskApi } from '../services/api.js';
import { Loader, ErrorState } from '../components/States.jsx';
import { today } from '../services/dates.js';

export default function Profile() {
  const { user } = useAuth();
  const { version } = useTasks();
  const { data, error, reload } = useFetch((signal) => taskApi.stats({ today: today() }, signal), [version]);

  if (error) return <ErrorState message={error} onRetry={reload} />;
  if (!data) return <Loader />;

  const rows = [
    ['Name', user.name],
    ['Email', user.email],
    ['Member since', new Date(user.createdAt).toLocaleDateString(undefined, { day: 'numeric', month: 'long', year: 'numeric' })],
    ['Tasks created', data.total],
    ['Tasks completed', `${data.completed} (${data.completionPercentage}%)`],
  ];
  return (
    <section className="card profile">
      <span className="avatar large">{user.name[0].toUpperCase()}</span>
      <dl>{rows.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
    </section>
  );
}
