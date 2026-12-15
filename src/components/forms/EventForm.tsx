import { DedicatedFormProps, SingleTypeFormShell } from './SingleTypeFormShell';

export function EventForm({ inputs, onChange }: DedicatedFormProps) {
  return (
    <SingleTypeFormShell
      title="Calendar Event (iCalendar VEVENT)"
      onLoadSample={() =>
        onChange({
          ...inputs,
          event: {
            title: 'Spring Design & Tech Meetup',
            date: '2026-12-20',
            time: '18:30',
            endTime: '21:00',
            location: 'Pier 27, San Francisco, CA',
            description: 'Evening talks, demos, and community networking.',
          },
        })
      }
      onClear={() =>
        onChange({
          ...inputs,
          event: {
            title: '',
            date: '2026-12-20',
            time: '18:00',
            endTime: '20:00',
            location: '',
            description: '',
          },
        })
      }
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        <div className="sm:col-span-2">
          <label
            htmlFor="ev-title"
            className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1"
          >
            Event Title
          </label>
          <input
            id="ev-title"
            type="text"
            value={inputs.event.title}
            onChange={(e) =>
              onChange({
                ...inputs,
                event: { ...inputs.event, title: e.target.value },
              })
            }
            placeholder="e.g. Product Launch Meetup"
            className="w-full px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 bg-slate-50/70 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 rounded-lg focus:bg-white dark:focus:bg-slate-800 focus:outline-none focus:border-blue-600"
          />
        </div>
        <div>
          <label
            htmlFor="ev-date"
            className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1"
          >
            Date
          </label>
          <input
            id="ev-date"
            type="date"
            value={inputs.event.date}
            onChange={(e) =>
              onChange({
                ...inputs,
                event: { ...inputs.event, date: e.target.value },
              })
            }
            className="w-full px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 bg-slate-50/70 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:border-blue-600"
          />
        </div>
        <div className="grid grid-cols-2 gap-2">
          <div>
            <label
              htmlFor="ev-time"
              className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1"
            >
              Start Time
            </label>
            <input
              id="ev-time"
              type="time"
              value={inputs.event.time}
              onChange={(e) =>
                onChange({
                  ...inputs,
                  event: { ...inputs.event, time: e.target.value },
                })
              }
              className="w-full px-2.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 bg-slate-50/70 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:border-blue-600"
            />
          </div>
          <div>
            <label
              htmlFor="ev-end"
              className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1"
            >
              End Time
            </label>
            <input
              id="ev-end"
              type="time"
              value={inputs.event.endTime}
              onChange={(e) =>
                onChange({
                  ...inputs,
                  event: { ...inputs.event, endTime: e.target.value },
                })
              }
              className="w-full px-2.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 bg-slate-50/70 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:border-blue-600"
            />
          </div>
        </div>
        <div className="sm:col-span-2">
          <label
            htmlFor="ev-loc"
            className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1"
          >
            Location / Venue
          </label>
          <input
            id="ev-loc"
            type="text"
            value={inputs.event.location}
            onChange={(e) =>
              onChange({
                ...inputs,
                event: { ...inputs.event, location: e.target.value },
              })
            }
            placeholder="e.g. 420 Market St, San Francisco or Zoom link"
            className="w-full px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 bg-slate-50/70 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:border-blue-600"
          />
        </div>
        <div className="sm:col-span-2">
          <label
            htmlFor="ev-desc"
            className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1"
          >
            Description (optional)
          </label>
          <input
            id="ev-desc"
            type="text"
            value={inputs.event.description}
            onChange={(e) =>
              onChange({
                ...inputs,
                event: { ...inputs.event, description: e.target.value },
              })
            }
            placeholder="Short agenda or RSVP instructions"
            className="w-full px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 bg-slate-50/70 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:border-blue-600"
          />
        </div>
      </div>
    </SingleTypeFormShell>
  );
}
