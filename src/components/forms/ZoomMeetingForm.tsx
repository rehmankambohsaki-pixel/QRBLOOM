import { useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { DedicatedFormProps, SingleTypeFormShell } from './SingleTypeFormShell';

export function ZoomMeetingForm({ inputs, onChange }: DedicatedFormProps) {
  const [searchParams] = useSearchParams();
  const platformParam = searchParams.get('platform');

  useEffect(() => {
    if (
      (platformParam === 'zoom' || platformParam === 'meet' || platformParam === 'teams') &&
      inputs.meeting.platform !== platformParam
    ) {
      onChange({
        ...inputs,
        meeting: { ...inputs.meeting, platform: platformParam },
      });
    }
    // Sync platform tab from query param
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [platformParam]);

  return (
    <SingleTypeFormShell
      title="Zoom / Google Meet / Teams Link"
      onLoadSample={() =>
        onChange({
          ...inputs,
          meeting: {
            platform: inputs.meeting.platform,
            urlOrCode:
              inputs.meeting.platform === 'meet'
                ? 'https://meet.google.com/abc-defg-hij'
                : inputs.meeting.platform === 'teams'
                  ? 'https://teams.microsoft.com/l/meetup-join/example'
                  : 'https://zoom.us/j/84512904411',
          },
        })
      }
      onClear={() =>
        onChange({
          ...inputs,
          meeting: { ...inputs.meeting, urlOrCode: '' },
        })
      }
    >
      <div className="space-y-4">
        <div>
          <span className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-2">
            Video Platform
          </span>
          <div className="flex flex-wrap gap-1.5 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg w-fit">
            {(
              [
                { id: 'zoom', label: 'Zoom' },
                { id: 'meet', label: 'Google Meet' },
                { id: 'teams', label: 'Microsoft Teams' },
                { id: 'other', label: 'Other Link' },
              ] as const
            ).map((plat) => (
              <button
                key={plat.id}
                type="button"
                onClick={() =>
                  onChange({
                    ...inputs,
                    meeting: { ...inputs.meeting, platform: plat.id },
                  })
                }
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                  inputs.meeting.platform === plat.id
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
            htmlFor="meeting-url"
            className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5"
          >
            Meeting Invite Link or Room ID
          </label>
          <input
            id="meeting-url"
            type="text"
            value={inputs.meeting.urlOrCode}
            onChange={(e) =>
              onChange({
                ...inputs,
                meeting: { ...inputs.meeting, urlOrCode: e.target.value },
              })
            }
            placeholder={
              inputs.meeting.platform === 'meet'
                ? 'https://meet.google.com/abc-defg-hij or abc-defg-hij'
                : inputs.meeting.platform === 'teams'
                  ? 'https://teams.microsoft.com/l/meetup-join/...'
                  : inputs.meeting.platform === 'zoom'
                    ? 'https://zoom.us/j/1234567890 or 1234567890'
                    : 'Paste full meeting URL'
            }
            className="w-full px-4 py-3 text-sm sm:text-base text-slate-900 dark:text-slate-100 bg-slate-50/70 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:border-blue-600"
          />
        </div>
      </div>
    </SingleTypeFormShell>
  );
}
