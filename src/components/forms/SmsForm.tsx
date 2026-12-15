import { DedicatedFormProps, SingleTypeFormShell } from './SingleTypeFormShell';

export function SmsForm({ inputs, onChange }: DedicatedFormProps) {
  return (
    <SingleTypeFormShell
      title="SMS Text Message"
      onLoadSample={() =>
        onChange({
          ...inputs,
          sms: {
            phone: '+1 555 234 5678',
            message: 'INFO: Send me the event details please!',
          },
        })
      }
      onClear={() => onChange({ ...inputs, sms: { phone: '', message: '' } })}
    >
      <div className="space-y-4">
        <div>
          <label
            htmlFor="sms-phone"
            className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5"
          >
            Recipient Phone Number
          </label>
          <input
            id="sms-phone"
            type="tel"
            value={inputs.sms.phone}
            onChange={(e) =>
              onChange({ ...inputs, sms: { ...inputs.sms, phone: e.target.value } })
            }
            placeholder="e.g. +1 555 234 5678"
            className="w-full px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 bg-slate-50/70 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:border-blue-600"
          />
        </div>
        <div>
          <label
            htmlFor="sms-msg"
            className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5"
          >
            Pre-filled SMS Message (optional)
          </label>
          <textarea
            id="sms-msg"
            rows={2}
            value={inputs.sms.message}
            onChange={(e) =>
              onChange({ ...inputs, sms: { ...inputs.sms, message: e.target.value } })
            }
            placeholder="Write a default text message..."
            className="w-full px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 bg-slate-50/70 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:border-blue-600"
          />
        </div>
      </div>
    </SingleTypeFormShell>
  );
}
