import { useCallback, useEffect, useState } from 'react';
import type { CatalogData } from '@variedades-mo/contracts';
import { getCatalog } from '../services/catalog';

type CatalogState =
  | { status: 'loading'; catalog: null; message: null }
  | { status: 'success'; catalog: CatalogData; message: null }
  | { status: 'error'; catalog: null; message: string };
const initialState: CatalogState = { status: 'loading', catalog: null, message: null };

export function useCatalog() {
  const [state, setState] = useState<CatalogState>(initialState);
  const [requestKey, setRequestKey] = useState(0);
  const retry = useCallback(() => setRequestKey((value) => value + 1), []);

  useEffect(() => {
    const controller = new AbortController();
    let pending = false;
    async function refresh() {
      if (pending || controller.signal.aborted || document.visibilityState === 'hidden') return;
      pending = true;
      try {
        const catalog = await getCatalog(controller.signal);
        if (!controller.signal.aborted) setState({ status: 'success', catalog, message: null });
      } catch (error) {
        if (!controller.signal.aborted) {
          // A transient refresh failure must not erase an already loaded catalog.
          setState((previous) =>
            previous.status === 'success'
              ? previous
              : {
                  status: 'error',
                  catalog: null,
                  message: error instanceof Error ? error.message : 'Ocurrió un error inesperado.',
                },
          );
        }
      } finally {
        pending = false;
      }
    }
    void refresh();
    const interval = window.setInterval(() => void refresh(), 10_000);
    const onVisible = () => void refresh();
    document.addEventListener('visibilitychange', onVisible);
    window.addEventListener('online', onVisible);
    window.addEventListener('focus', onVisible);
    return () => {
      controller.abort();
      window.clearInterval(interval);
      document.removeEventListener('visibilitychange', onVisible);
      window.removeEventListener('online', onVisible);
      window.removeEventListener('focus', onVisible);
    };
  }, [requestKey]);
  return { ...state, retry };
}
