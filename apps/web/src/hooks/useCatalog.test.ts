/// <reference types="node" />
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import ts from 'typescript';
import { afterEach, describe, expect, it, vi } from 'vitest';

// Exercise effect scheduling without a browser or network.
function mount(getCatalog: ReturnType<typeof vi.fn>) {
  let state: unknown;
  let cleanup: (() => void) | undefined;
  const document = Object.assign(new EventTarget(), { visibilityState: 'visible' });
  const window = Object.assign(new EventTarget(), { setInterval, clearInterval });
  const exports: Record<string, () => unknown> = {};
  const react = {
    useState: (initial: unknown) => {
      if (state === undefined) state = initial;
      return [
        initial,
        (next: unknown) => {
          state = typeof next === 'function' ? next(state) : next;
        },
      ];
    },
    useCallback: (fn: unknown) => fn,
    useEffect: (effect: () => () => void) => {
      cleanup = effect();
    },
  };
  const code = ts.transpileModule(
    readFileSync(new URL('./useCatalog.ts', import.meta.url), 'utf8'),
    {
      compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
    },
  ).outputText;
  vm.runInNewContext(code, {
    exports,
    document,
    window,
    AbortController,
    require: (name: string) => (name === 'react' ? react : { getCatalog }),
  });
  exports.useCatalog!();
  return { document, state: () => state, cleanup: () => cleanup?.() };
}

afterEach(() => vi.useRealTimers());
describe('actualización del catálogo', () => {
  it('consulta cada 10 segundos, pausa en oculto y actualiza al volver', async () => {
    vi.useFakeTimers();
    const get = vi.fn().mockResolvedValue({ products: [] });
    const app = mount(get);
    await vi.advanceTimersByTimeAsync(10_000);
    expect(get).toHaveBeenCalledTimes(2);
    app.document.visibilityState = 'hidden';
    await vi.advanceTimersByTimeAsync(60_000);
    expect(get).toHaveBeenCalledTimes(2);
    app.document.visibilityState = 'visible';
    app.document.dispatchEvent(new Event('visibilitychange'));
    await Promise.resolve();
    expect(get).toHaveBeenCalledTimes(3);
    app.cleanup();
    await vi.advanceTimersByTimeAsync(10_000);
    expect(get).toHaveBeenCalledTimes(3);
  });
  it('conserva los productos si falla una consulta posterior', async () => {
    vi.useFakeTimers();
    const catalog = { products: [{ name: 'Vaso' }] };
    const get = vi.fn().mockResolvedValueOnce(catalog).mockRejectedValue(new Error('offline'));
    const app = mount(get);
    await vi.advanceTimersByTimeAsync(10_000);
    expect(app.state()).toEqual({ status: 'success', catalog, message: null });
    app.cleanup();
  });
  it('no solapa peticiones y cancela al desmontar', async () => {
    vi.useFakeTimers();
    const get = vi.fn().mockImplementation(() => new Promise(() => {}));
    const app = mount(get);
    await vi.advanceTimersByTimeAsync(90_000);
    expect(get).toHaveBeenCalledTimes(1);
    app.cleanup();
    expect(get.mock.calls[0]![0].aborted).toBe(true);
  });
});
