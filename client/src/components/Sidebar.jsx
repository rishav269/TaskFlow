import { NavLink } from 'react-router-dom';
import { CheckSquare, LayoutDashboard, ListTodo, LogOut, User } from 'lucide-react';

export default function Sidebar({ open, onNavigate, onLogout }) {
  const links = [
    ['/', 'Dashboard', LayoutDashboard],
    ['/tasks', 'All tasks', ListTodo],
    ['/profile', 'My profile', User],
  ];
  return (
    <aside className={`sidebar ${open ? 'open' : ''}`}>
      <div className="brand"><CheckSquare size={24} /> TaskFlow</div>
      <nav>
        {links.map(([to, label, Icon]) => (
          <NavLink key={to} to={to} end onClick={onNavigate}><Icon size={19} /> {label}</NavLink>
        ))}
      </nav>
      <button className="logout" onClick={onLogout}><LogOut size={19} /> Log out</button>
    </aside>
  );
}
