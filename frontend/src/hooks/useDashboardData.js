import { useEffect } from 'react';
import { useRequest } from './useRequest';

export function useDashboardData(read) {
  const result = useRequest(read);
  const { run, error } = result;

  useEffect(() => {
    run();
  }, [run]);

  useEffect(() => {
    if (!error) return;
    const timer = window.setTimeout(run, 15000);
    return () => window.clearTimeout(timer);
  }, [error, run]);

  return result;
}
