import { useEffect, useState } from 'react';
import { describeRequestError } from '../services/eventApi.mjs';

export function useApiData(request) {
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState(null);

  useEffect(() => {
    const controller = new AbortController();

    async function run() {
      try {
        const data = await request(controller.signal);
        if (!controller.signal.aborted) setResult({ request, attempt, data, error: null });
      } catch (error) {
        if (!controller.signal.aborted) {
          setResult({ request, attempt, data: null, error: describeRequestError(error) });
        }
      }
    }

    void run();
    return () => controller.abort();
  }, [request, attempt]);

  // A prior response is stale as soon as the request or retry number changes.
  const current = result?.request === request && result.attempt === attempt ? result : null;
  return {
    data: current?.data ?? null,
    loading: !current,
    error: current?.error ?? null,
    retry: () => setAttempt(count => count + 1),
  };
}
