import { useEffect, useState } from 'react';
import { errorMessage } from '../services/api.js';

/** Runs request(signal) whenever a dependency changes and drops stale responses. */
export function useFetch(request, deps) {
  const [state, setState] = useState({ data: null, loading: true, error: '' });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setState((s) => ({ ...s, loading: true, error: '' }));
    request(controller.signal)
      .then((res) => !controller.signal.aborted && setState({ data: res.data, loading: false, error: '' }))
      .catch((err) => {
        if (!controller.signal.aborted) setState((s) => ({ ...s, loading: false, error: errorMessage(err) }));
      });
    return () => controller.abort();
  }, [...deps, attempt]);

  return { ...state, reload: () => setAttempt((n) => n + 1) };
}
