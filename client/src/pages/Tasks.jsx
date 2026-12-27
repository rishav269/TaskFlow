import { useCallback, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { SearchBar, Filters } from '../components/Filters.jsx';
import TaskList from '../components/TaskList.jsx';
import { Loader, ErrorState, EmptyState } from '../components/States.jsx';
import { useTasks } from '../components/Layout.jsx';
import { useFetch } from '../hooks/useFetch.js';
import { taskApi } from '../services/api.js';
import { today } from '../services/dates.js';

export default function Tasks() {
  const [params, setParams] = useSearchParams();
  const { version, refresh, openTask } = useTasks();
  const query = params.toString();
  const page = Number(params.get('page')) || 1;

  const { data, loading, error, reload } = useFetch(
    (signal) => taskApi.list({ ...Object.fromEntries(params), today: today() }, signal),
    [query, version],
  );

  // Filters live in the URL. Changing any filter returns to page 1.
  const setParam = useCallback(
    (name, value) =>
      setParams((current) => {
        const next = new URLSearchParams(current);
        if (value) next.set(name, value);
        else next.delete(name);
        if (name !== 'page') next.delete('page');
        return next;
      }, { replace: true }),
    [setParams],
  );
  const onSearch = useCallback((value) => setParam('search', value.trim()), [setParam]);

  // Deleting the last task on the last page would otherwise leave an empty page.
  useEffect(() => {
    if (data && !loading && data.pagination.page === page && page > data.pagination.pages) setParam('page', String(data.pagination.pages));
  }, [data, loading, page, setParam]);

  const filtered = ['search', 'status', 'priority', 'overdue'].some((k) => params.has(k));

  return (
    <>
      <div className="toolbar">
        <SearchBar value={params.get('search') ?? ''} onSearch={onSearch} />
        <Filters params={params} onChange={setParam} />
        {query && <button className="btn" onClick={() => setParams({})}>Reset</button>}
      </div>

      {error ? <ErrorState message={error} onRetry={reload} />
        : !data ? <Loader label="Loading tasks" />
        : data.tasks.length === 0 ? (
          filtered
            ? <EmptyState title="No matching tasks" hint="Try a different search or reset the filters." />
            : <EmptyState title="No tasks yet" hint="Add your first task to get started." action={<button className="btn primary" onClick={() => openTask(null)}>Create task</button>} />
        ) : (
          <div aria-busy={loading} className={loading ? 'stale' : ''}>
            <p className="muted">{data.pagination.total} {data.pagination.total === 1 ? 'task' : 'tasks'}</p>
            <TaskList tasks={data.tasks} onDeleted={refresh} />
            {data.pagination.pages > 1 && (
              <nav className="pagination" aria-label="Pagination">
                <button className="btn" disabled={page <= 1} onClick={() => setParam('page', String(page - 1))}>Previous</button>
                <span>Page {page} of {data.pagination.pages}</span>
                <button className="btn" disabled={page >= data.pagination.pages} onClick={() => setParam('page', String(page + 1))}>Next</button>
              </nav>
            )}
          </div>
        )}
    </>
  );
}
