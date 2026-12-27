import { useEffect, useState } from 'react';
import { Search } from 'lucide-react';

export function SearchBar({ value, onSearch }) {
  const [text, setText] = useState(value);
  useEffect(() => setText(value), [value]);
  useEffect(() => {
    if (text === value) return;
    const timer = setTimeout(() => onSearch(text), 350);
    return () => clearTimeout(timer);
  }, [text, value, onSearch]);

  return (
    <div className="search">
      <Search size={18} />
      <input type="search" aria-label="Search tasks by title" placeholder="Search by title" maxLength={120} value={text} onChange={(e) => setText(e.target.value)} />
    </div>
  );
}

export function Filters({ params, onChange }) {
  const select = (name, label, options) => (
    <select aria-label={label} value={params.get(name) ?? ''} onChange={(e) => onChange(name, e.target.value)}>
      {options.map(([value, text]) => <option key={value} value={value}>{text}</option>)}
    </select>
  );
  return (
    <>
      {select('status', 'Filter by status', [['', 'All statuses'], ['Pending', 'Pending'], ['In Progress', 'In Progress'], ['Completed', 'Completed']])}
      {select('priority', 'Filter by priority', [['', 'All priorities'], ['High', 'High'], ['Medium', 'Medium'], ['Low', 'Low']])}
      {select('sort', 'Sort tasks', [['', 'Newest first'], ['oldest', 'Oldest first'], ['due_asc', 'Due date: soonest'], ['due_desc', 'Due date: latest']])}
      <label className="toggle">
        <input type="checkbox" checked={params.get('overdue') === 'true'} onChange={(e) => onChange('overdue', e.target.checked ? 'true' : '')} /> Overdue only
      </label>
    </>
  );
}
