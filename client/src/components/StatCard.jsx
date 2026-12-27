import { Link } from 'react-router-dom';

export default function StatCard({ label, value, icon: Icon, tone, to }) {
  return (
    <Link to={to} className={`card stat ${tone}`}>
      <Icon size={22} />
      <strong>{value}</strong>
      <span>{label}</span>
    </Link>
  );
}
