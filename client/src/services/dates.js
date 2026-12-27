/** The user's local calendar date as YYYY-MM-DD. */
export const today = () => {
  const d = new Date();
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
};

// Due dates are stored at midnight UTC, so format them in UTC to avoid shifting a day.
export const formatDate = (iso) =>
  new Date(iso).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });

export const isOverdue = (task) =>
  Boolean(task.dueDate) && task.status !== 'Completed' && task.dueDate.slice(0, 10) < today();
