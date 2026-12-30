import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { DedicatedFormProps, SingleTypeFormShell } from './SingleTypeFormShell';

export function GoogleReviewForm({ inputs, onChange }: DedicatedFormProps) {
  const [searchParams] = useSearchParams();
  const [mode, setMode] = useState<'review' | 'place'>(() =>
    searchParams.get('mode') === 'place' ? 'place' : 'review'
  );

  return (
    <SingleTypeFormShell
      title={mode === 'place' ? 'Google Maps Place Link' : 'Google Maps Review Link'}
      onLoadSample={() =>
        onChange({
          ...inputs,
          googlemaps: {
            placeOrUrl:
              mode === 'place'
                ? 'https://maps.google.com/?q=Sydney+Opera+House'
                : 'ChIJN1t_tDeuEmsRUsoyG83frY4',
          },
        })
      }
      onClear={() => onChange({ ...inputs, googlemaps: { placeOrUrl: '' } })}
    >
      <div className="space-y-3.5">
        <div className="inline-flex p-1 rounded-lg bg-slate-100 dark:bg-slate-800">
          <button
            type="button"
            onClick={() => setMode('review')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
              mode === 'review'
                ? 'bg-white dark:bg-slate-700 text-blue-700 dark:text-blue-300 shadow-xs'
                : 'text-slate-600 dark:text-slate-300'
            }`}
          >
            Review Link
          </button>
          <button
            type="button"
            onClick={() => setMode('place')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
              mode === 'place'
                ? 'bg-white dark:bg-slate-700 text-blue-700 dark:text-blue-300 shadow-xs'
                : 'text-slate-600 dark:text-slate-300'
            }`}
          >
            Place Link
          </button>
        </div>

        <div>
          <label
            htmlFor="gmaps-review"
            className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5"
          >
            {mode === 'place'
              ? 'Google Maps Place URL or Share Link'
              : 'Google Maps Review URL or Place ID'}
          </label>
          <input
            id="gmaps-review"
            type="text"
            value={inputs.googlemaps.placeOrUrl}
            onChange={(e) =>
              onChange({
                ...inputs,
                googlemaps: { placeOrUrl: e.target.value },
              })
            }
            placeholder={
              mode === 'place'
                ? 'e.g. https://maps.app.goo.gl/... or Google Maps place URL'
                : 'e.g. https://g.page/r/your-business/review or ChIJN1t_tDeuEmsRUsoyG83frY4'
            }
            className="w-full px-4 py-3 text-sm sm:text-base text-slate-900 dark:text-slate-100 bg-slate-50/70 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:border-blue-600"
          />
          <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
            {mode === 'place'
              ? 'Paste any Google Maps share URL or place link so customers open directions, hours, and photos immediately.'
              : 'Paste your Google Business review link or Place ID to open the 5-star review form directly on scan.'}
          </p>
        </div>
      </div>
    </SingleTypeFormShell>
  );
}
