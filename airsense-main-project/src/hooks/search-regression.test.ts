import { act, createElement } from 'react';
import { createRoot } from 'react-dom/client';
import { expect, it, vi } from 'vitest';
import { useCitySearch } from './useCitySearch';

const invoke = vi.hoisted(() => vi.fn());
vi.mock('@/integrations/supabase/client', () => ({
  supabase: { functions: { invoke } },
}));

it('keeps only the latest city search and ignores responses after clearing', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  const pending: Array<(response: unknown) => void> = [];
  invoke.mockImplementation(() => new Promise(resolve => pending.push(resolve)));

  let current: ReturnType<typeof useCitySearch>;
  function Probe() {
    current = useCitySearch();
    return null;
  }
  const root = createRoot(document.createElement('div'));
  const start = (query: string) => act(() => { void current.searchCities(query); });
  const reply = (index: number, name: string) => act(async () => {
    pending[index]({ data: { cities: [{ uid: index, name, geo: null, aqi: null }] } });
  });

  try {
    act(() => root.render(createElement(Probe)));
    start('ch');
    start('chen');
    await reply(1, 'Chennai');
    await reply(0, 'Chandigarh');
    expect(current!.results.map(city => city.name)).toEqual(['Chennai']);

    start('ma');
    start('mad');
    await reply(2, 'Mumbai');
    expect(current!.loading).toBe(true);
    act(() => current.clearResults());
    await reply(3, 'Madurai');
    expect(current!.results).toEqual([]);
    expect(current!.loading).toBe(false);
  } finally {
    act(() => root.unmount());
    vi.unstubAllGlobals();
  }
});
