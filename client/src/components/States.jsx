import { AlertCircle, ClipboardList } from 'lucide-react';

export const Loader = ({ label = 'Loading' }) => (
  <div className="state" role="status">
    <span className="spinner" />
    <p>{label}</p>
  </div>
);

export const EmptyState = ({ title, hint, action }) => (
  <div className="state">
    <ClipboardList size={32} />
    <h3>{title}</h3>
    <p>{hint}</p>
    {action}
  </div>
);

export const ErrorState = ({ message, onRetry }) => (
  <div className="state" role="alert">
    <AlertCircle size={32} />
    <p>{message}</p>
    <button className="btn" onClick={onRetry}>Try again</button>
  </div>
);
