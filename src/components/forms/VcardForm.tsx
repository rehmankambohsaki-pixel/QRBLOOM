import { DedicatedFormProps, SingleTypeFormShell } from './SingleTypeFormShell';

const VCARD_FIELDS = [
  { id: 'vc-first', field: 'firstName', label: 'First Name', placeholder: 'Alex', type: 'text' },
  { id: 'vc-last', field: 'lastName', label: 'Last Name', placeholder: 'Morgan', type: 'text' },
  { id: 'vc-phone', field: 'phone', label: 'Mobile / Phone', placeholder: '+1 555 019 2834', type: 'tel' },
  { id: 'vc-email', field: 'email', label: 'Email', placeholder: 'alex@company.com', type: 'email' },
  { id: 'vc-company', field: 'company', label: 'Company', placeholder: 'Company Inc.', type: 'text' },
  { id: 'vc-title', field: 'title', label: 'Job Title', placeholder: 'Founder & Designer', type: 'text' },
  { id: 'vc-web', field: 'website', label: 'Website', placeholder: 'https://example.com', type: 'url' },
  { id: 'vc-addr', field: 'address', label: 'Address', placeholder: '123 Main St, City', type: 'text' },
] as const;

export function VcardForm({ inputs, onChange }: DedicatedFormProps) {
  return (
    <SingleTypeFormShell
      title="Digital Contact Card (vCard)"
      onLoadSample={() =>
        onChange({
          ...inputs,
          vcard: {
            firstName: 'Maya',
            lastName: 'Lin',
            phone: '+1 415 555 0192',
            email: 'maya@northstarstudio.co',
            company: 'Northstar Studio',
            title: 'Product Designer',
            website: 'https://northstarstudio.co',
            address: '420 Market St, San Francisco, CA',
          },
        })
      }
      onClear={() =>
        onChange({
          ...inputs,
          vcard: {
            firstName: '',
            lastName: '',
            phone: '',
            email: '',
            company: '',
            title: '',
            website: '',
            address: '',
          },
        })
      }
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        {VCARD_FIELDS.map((cfg) => (
          <div key={cfg.id}>
            <label
              htmlFor={cfg.id}
              className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1"
            >
              {cfg.label}
            </label>
            <input
              id={cfg.id}
              type={cfg.type}
              value={inputs.vcard[cfg.field]}
              onChange={(e) =>
                onChange({
                  ...inputs,
                  vcard: { ...inputs.vcard, [cfg.field]: e.target.value },
                })
              }
              placeholder={cfg.placeholder}
              className="w-full px-3 py-2 text-sm text-slate-900 dark:text-slate-100 bg-slate-50/70 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:border-blue-600"
            />
          </div>
        ))}
      </div>
    </SingleTypeFormShell>
  );
}
