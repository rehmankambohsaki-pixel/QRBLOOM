import { DedicatedFormProps, SingleTypeFormShell } from './SingleTypeFormShell';

export function GoogleReviewForm({ inputs, onChange }: DedicatedFormProps) {
  return (
    <SingleTypeFormShell
      title="Google Maps Review Link"
      onLoadSample={() =>
        onChange({
          ...inputs,
          googlemaps: { placeOrUrl: 'ChIJN1t_tDeuEmsRUsoyG83frY4' },
        })
      }
      onClear={() => onChange({ ...inputs, googlemaps: { placeOrUrl: '' } })}
    >
      <div>
        <label
          htmlFor="gmaps-review"
          className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5"
        >
          Google Maps Review URL or Place ID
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
          placeholder="e.g. https://g.page/r/your-business/review or ChIJN1t_tDeuEmsRUsoyG83frY4"
          className="w-full px-4 py-3 text-sm sm:text-base text-slate-900 dark:text-slate-100 bg-slate-50/70 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:border-blue-600"
        />
        <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
          Paste your Google Business review link or Place ID to open the 5-star review form directly on scan.
        </p>
      </div>
    </SingleTypeFormShell>
  );
}
