import { DedicatedFormProps, SingleTypeFormShell } from './SingleTypeFormShell';

export function EmailForm({ inputs, onChange }: DedicatedFormProps) {
  return (
    <SingleTypeFormShell
      title="Pre-filled Email Message"
      onLoadSample={() =>
        onChange({
          ...inputs,
          email: {
            to: 'hello@qrbloom.online',
            subject: 'Quick Inquiry',
            body: 'Hello, I found your contact via QR code.',
          },
        })
      }
      onClear={() =>
        onChange({ ...inputs, email: { to: '', subject: '', body: '' } })
      }
    >
      <div className="space-y-4">
        <div>
          <label
            htmlFor="email-to"
            className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5"
          >
            Recipient Email
          </label>
          <input
            id="email-to"
            type="email"
            value={inputs.email.to}
            onChange={(e) =>
              onChange({ ...inputs, email: { ...inputs.email, to: e.target.value } })
            }
            placeholder="contact@company.com"
            className="w-full px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 bg-slate-50/70 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:border-blue-600"
          />
        </div>
        <div>
          <label
            htmlFor="email-sub"
            className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5"
          >
            Subject (optional)
          </label>
          <input
            id="email-sub"
            type="text"
            value={inputs.email.subject}
            onChange={(e) =>
              onChange({ ...inputs, email: { ...inputs.email, subject: e.target.value } })
            }
            placeholder="Inquiry from QR Code"
            className="w-full px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 bg-slate-50/70 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:border-blue-600"
          />
        </div>
        <div>
          <label
            htmlFor="email-body"
            className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5"
          >
            Message Body (optional)
          </label>
          <textarea
            id="email-body"
            rows={2}
            value={inputs.email.body}
            onChange={(e) =>
              onChange({ ...inputs, email: { ...inputs.email, body: e.target.value } })
            }
            placeholder="Write a default email message..."
            className="w-full px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 bg-slate-50/70 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:border-blue-600"
          />
        </div>
      </div>
    </SingleTypeFormShell>
  );
}
