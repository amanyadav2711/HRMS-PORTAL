import { useCallback, useEffect, useRef, useState } from 'react';
import { normalizeApiError } from '../api/errors';

// Explicit reads only. Cancel superseded/unmounted calls; never retry writes.
export function useRequest(request) {
  const [state, setState] = useState({ data: null, error: null, loading: false, updatedAt: null });
  const active = useRef(null);
  useEffect(() => () => active.current?.abort(), []);
  const run = useCallback(
    async (...args) => {
      active.current?.abort();
      const controller = new AbortController();
      active.current = controller;
      setState((previous) => ({ ...previous, loading: true, error: null }));
      try {
        const data = await request(...args, controller.signal);
        if (!controller.signal.aborted)
          setState({ data, error: null, loading: false, updatedAt: new Date() });
        return data;
      } catch (error) {
        if (!controller.signal.aborted)
          setState((previous) => ({
            ...previous,
            error: normalizeApiError(error),
            loading: false,
          }));
        return null;
      }
    },
    [request],
  );
  return { ...state, run };
}
