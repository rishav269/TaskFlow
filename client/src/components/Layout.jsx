import { createContext, useContext, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Sidebar from './Sidebar.jsx';
import Navbar from './Navbar.jsx';
import TaskModal from './TaskModal.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { errorMessage } from '../services/api.js';

const TasksContext = createContext(null);
export const useTasks = () => useContext(TasksContext);
const titles = { '/': 'Dashboard', '/tasks': 'All tasks', '/profile': 'My profile' };

export default function Layout() {
  const { user, logout } = useAuth();
  const toast = useToast();
  const { pathname } = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const [editing, setEditing] = useState(undefined); // undefined: closed, null: new task
  const [version, setVersion] = useState(0);
  const refresh = () => setVersion((v) => v + 1);

  async function handleLogout() {
    try {
      await logout();
    } catch (err) {
      toast(errorMessage(err), 'error');
    }
  }

  return (
    <TasksContext.Provider value={{ version, refresh, openTask: setEditing }}>
      <div className="shell">
        <Sidebar open={menuOpen} onNavigate={() => setMenuOpen(false)} onLogout={handleLogout} />
        {menuOpen && <button className="backdrop" aria-label="Close menu" onClick={() => setMenuOpen(false)} />}
        <div className="content">
          <Navbar title={titles[pathname] ?? 'TaskFlow'} user={user} onMenu={() => setMenuOpen(true)} onNewTask={() => setEditing(null)} />
          <main><Outlet /></main>
        </div>
      </div>
      {editing !== undefined && (
        <TaskModal task={editing} onClose={() => setEditing(undefined)} onSaved={() => { setEditing(undefined); refresh(); }} />
      )}
    </TasksContext.Provider>
  );
}
