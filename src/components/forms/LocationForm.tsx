import { DedicatedFormProps, SingleTypeFormShell } from './SingleTypeFormShell';

export function LocationForm({ inputs, onChange }: DedicatedFormProps) {
  return (
    <SingleTypeFormShell
      title="GPS Geo Location"
      onLoadSample={() =>
        onChange({
          ...inputs,
          geo: {
            latitude: '37.7749',
            longitude: '-122.4194',
            label: 'Bloom Flagship Studio',
          },
        })
      }
      onClear={() =>
        onChange({ ...inputs, geo: { latitude: '', longitude: '', label: '' } })
      }
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label
            htmlFor="geo-lat"
            className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5"
          >
            Latitude
          </label>
          <input
            id="geo-lat"
            type="text"
            value={inputs.geo.latitude}
            onChange={(e) =>
              onChange({ ...inputs, geo: { ...inputs.geo, latitude: e.target.value } })
            }
            placeholder="e.g. 37.7749"
            className="w-full px-3.5 py-2.5 text-sm font-mono text-slate-900 dark:text-slate-100 bg-slate-50/70 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:border-blue-600"
          />
        </div>
        <div>
          <label
            htmlFor="geo-lng"
            className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5"
          >
            Longitude
          </label>
          <input
            id="geo-lng"
            type="text"
            value={inputs.geo.longitude}
            onChange={(e) =>
              onChange({ ...inputs, geo: { ...inputs.geo, longitude: e.target.value } })
            }
            placeholder="e.g. -122.4194"
            className="w-full px-3.5 py-2.5 text-sm font-mono text-slate-900 dark:text-slate-100 bg-slate-50/70 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:border-blue-600"
          />
        </div>
        <div className="sm:col-span-2">
          <label
            htmlFor="geo-label"
            className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5"
          >
            Location Label (optional)
          </label>
          <input
            id="geo-label"
            type="text"
            value={inputs.geo.label}
            onChange={(e) =>
              onChange({ ...inputs, geo: { ...inputs.geo, label: e.target.value } })
            }
            placeholder="e.g. Main Storefront Entrance"
            className="w-full px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 bg-slate-50/70 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:border-blue-600"
          />
        </div>
      </div>
    </SingleTypeFormShell>
  );
}
