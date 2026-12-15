import { DedicatedFormProps, SingleTypeFormShell } from './SingleTypeFormShell';

export function WhatsappForm({ inputs, onChange }: DedicatedFormProps) {
  return (
    <SingleTypeFormShell
      title="WhatsApp Chat Link"
      onLoadSample={() =>
        onChange({
          ...inputs,
          whatsapp: {
            phone: '+1 555 234 5678',
            message: 'Hi! I scanned your QR code and would like to learn more.',
          },
        })
      }
      onClear={() =>
        onChange({ ...inputs, whatsapp: { phone: '', message: '' } })
      }
    >
      <div className="space-y-4">
        <div>
          <label
            htmlFor="wa-phone"
            className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5"
          >
            WhatsApp Number (with country code)
          </label>
          <input
            id="wa-phone"
            type="tel"
            value={inputs.whatsapp.phone}
            onChange={(e) =>
              onChange({ ...inputs, whatsapp: { ...inputs.whatsapp, phone: e.target.value } })
            }
            placeholder="e.g. +1 555 123 4567"
            className="w-full px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 bg-slate-50/70 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:border-blue-600"
          />
        </div>
        <div>
          <label
            htmlFor="wa-msg"
            className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5"
          >
            Pre-filled Message (optional)
          </label>
          <textarea
            id="wa-msg"
            rows={3}
            value={inputs.whatsapp.message}
            onChange={(e) =>
              onChange({ ...inputs, whatsapp: { ...inputs.whatsapp, message: e.target.value } })
            }
            placeholder="Hi! I have a question about..."
            className="w-full px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 bg-slate-50/70 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:border-blue-600"
          />
        </div>
      </div>
    </SingleTypeFormShell>
  );
}
