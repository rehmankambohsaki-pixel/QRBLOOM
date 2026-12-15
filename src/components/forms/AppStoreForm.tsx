import { getPlatformIconDataUrl } from '../../utils/platformIcons';
import { DedicatedFormProps, SingleTypeFormShell } from './SingleTypeFormShell';

export function AppStoreForm({
  inputs,
  onChange,
  onApplyPlatformIcon,
}: DedicatedFormProps) {
  return (
    <SingleTypeFormShell
      title="App Store Download Link"
      onLoadSample={() => {
        onChange({
          ...inputs,
          appstore: {
            platform: 'apple',
            appUrlOrId: 'https://apps.apple.com/app/id361285480',
            includeIcon: true,
          },
        });
        onApplyPlatformIcon(getPlatformIconDataUrl('apple'));
      }}
      onClear={() =>
        onChange({
          ...inputs,
          appstore: { ...inputs.appstore, appUrlOrId: '' },
        })
      }
    >
      <div className="space-y-4">
        <div>
          <span className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-2">
            Store Platform
          </span>
          <div className="inline-flex p-1 bg-slate-100 dark:bg-slate-800 rounded-lg">
            {(
              [
                { id: 'apple', label: 'Apple App Store' },
                { id: 'google', label: 'Google Play Store' },
              ] as const
            ).map((plat) => (
              <button
                key={plat.id}
                type="button"
                onClick={() => {
                  onChange({
                    ...inputs,
                    appstore: { ...inputs.appstore, platform: plat.id },
                  });
                  if (inputs.appstore.includeIcon) {
                    onApplyPlatformIcon(getPlatformIconDataUrl(plat.id));
                  }
                }}
                className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                  inputs.appstore.platform === plat.id
                    ? 'bg-white dark:bg-slate-700 text-blue-700 dark:text-blue-300 shadow-xs'
                    : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                {plat.label}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label
            htmlFor="appstore-input"
            className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5"
          >
            {inputs.appstore.platform === 'apple'
              ? 'App Store Link or Numeric App ID'
              : 'Google Play Link or Package Name'}
          </label>
          <input
            id="appstore-input"
            type="text"
            value={inputs.appstore.appUrlOrId}
            onChange={(e) =>
              onChange({
                ...inputs,
                appstore: { ...inputs.appstore, appUrlOrId: e.target.value },
              })
            }
            placeholder={
              inputs.appstore.platform === 'apple'
                ? 'e.g. https://apps.apple.com/app/id361285480 or 361285480'
                : 'e.g. https://play.google.com/store/apps/details?id=com.example.app'
            }
            className="w-full px-4 py-3 text-sm sm:text-base text-slate-900 dark:text-slate-100 bg-slate-50/70 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 rounded-xl focus:bg-white dark:focus:bg-slate-800 focus:outline-none focus:border-blue-600"
          />
        </div>

        <label className="inline-flex items-center gap-2.5 text-sm font-medium text-slate-700 dark:text-slate-300 cursor-pointer">
          <input
            type="checkbox"
            checked={inputs.appstore.includeIcon}
            onChange={(e) => {
              const checked = e.target.checked;
              onChange({
                ...inputs,
                appstore: { ...inputs.appstore, includeIcon: checked },
              });
              onApplyPlatformIcon(
                checked ? getPlatformIconDataUrl(inputs.appstore.platform) : null
              );
            }}
            className="w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-blue-600"
          />
          <span>Show store icon in QR center</span>
        </label>
      </div>
    </SingleTypeFormShell>
  );
}
