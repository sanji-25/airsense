// @vitest-environment jsdom
import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { expect, it, vi } from 'vitest';
import WeeklyAccuracyReport from '@/components/WeeklyAccuracyReport';
import PredictionAccuracyPanel from '@/components/PredictionAccuracyPanel';

vi.mock('@/integrations/supabase/client', () => ({
  supabase: { functions: { invoke: vi.fn().mockResolvedValue({ data: [], error: null }) } },
}));

it.each([
  ['weekly', WeeklyAccuracyReport],
  ['prediction', PredictionAccuracyPanel],
] as const)(
  'shows a recoverable error for incomplete accuracy data in %s',
  async (_, Panel) => {
    vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
    const container = document.createElement('div');
    const root = createRoot(container);
    try {
      await act(async () => root.render(<Panel location="Chennai" />));
      expect(container.textContent).toContain('Incomplete response from the air quality service.');
    } finally {
      act(() => root.unmount());
      vi.unstubAllGlobals();
    }
  },
);
