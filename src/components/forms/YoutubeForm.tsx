import { getPlatformIconDataUrl } from '../../utils/platformIcons';
import { DedicatedFormProps, SingleTypeFormShell } from './SingleTypeFormShell';

export function YoutubeForm({
  inputs,
  onChange,
  onApplyPlatformIcon,
}: DedicatedFormProps) {
  return (
    <SingleTypeFormShell
      title="YouTube Profile & Video QR"
      onLoadSample={() => {
        onChange({
          ...inputs,
          youtube: { ...inputs.youtube, handleOrUrl: '@qrbloom' },
        });
        if (inputs.youtube.includeIcon) {
          onApplyPlatformIcon(getPlatformIconDataUrl('youtube'));
        }
      }}
      onClear={() =>
        onChange({
          ...inputs,
          youtube: { ...inputs.youtube, handleOrUrl: '' },
        })
      }
    >
      <div className="space-y-3.5">
        <div>
          <label
            htmlFor="social-youtube"
            className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5"
          >
            YouTube Channel Handle or Video URL
          </label>
          <input
            id="social-youtube"
            type="text"
            value={inputs.youtube.handleOrUrl}
            onChange={(e) =>
              onChange({
                ...inputs,
                youtube: {
                  ...inputs.youtube,
                  handleOrUrl: e.target.value,
                },
              })
            }
            placeholder="@channel or https://youtube.com/@channel"
            className="w-full px-4 py-3.5 text-base text-slate-900 dark:text-slate-100 placeholder:text-slate-400 bg-slate-50/70 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 rounded-xl focus:bg-white dark:focus:bg-slate-800 focus:outline-none focus:border-blue-600 focus:ring-4 focus:ring-blue-600/10"
          />
        </div>

        <label className="inline-flex items-center gap-2.5 text-sm font-medium text-slate-700 dark:text-slate-300 cursor-pointer">
          <input
            type="checkbox"
            checked={inputs.youtube.includeIcon}
            onChange={(e) => {
              const checked = e.target.checked;
              onChange({
                ...inputs,
                youtube: {
                  ...inputs.youtube,
                  includeIcon: checked,
                },
              });
              onApplyPlatformIcon(
                checked ? getPlatformIconDataUrl('youtube') : null
              );
            }}
            className="w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-blue-600"
          />
          <span>Place YouTube icon in the center of the QR code</span>
        </label>
      </div>
    </SingleTypeFormShell>
  );
}
