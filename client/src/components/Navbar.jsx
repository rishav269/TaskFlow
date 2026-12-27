import { Link } from 'react-router-dom';
import { Menu, Plus } from 'lucide-react';

export default function Navbar({ title, user, onMenu, onNewTask }) {
  return (
    <header className="navbar">
      <button className="icon-btn menu" aria-label="Open menu" onClick={onMenu}><Menu size={22} /></button>
      <h1>{title}</h1>
      <button className="btn primary" aria-label="New task" onClick={onNewTask}><Plus size={18} /> <span className="new-label">New task</span></button>
      <Link to="/profile" className="avatar" aria-label="My profile">{user.name[0].toUpperCase()}</Link>
    </header>
  );
}
