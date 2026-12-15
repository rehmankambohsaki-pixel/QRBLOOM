import { DedicatedFormProps, SingleTypeFormShell } from './SingleTypeFormShell';

export function UpiForm({ inputs, onChange }: DedicatedFormProps) {
  return (
    <SingleTypeFormShell
      title="UPI Payment Link"
      onLoadSample={() =>
        onChange({
          ...inputs,
          upi: {
            vpa: 'bloomcafe@okicici',
            name: 'Bloom Roasters',
            amount: '250.00',
            note: 'Table 4 Order',
          },
        })
      }
      onClear={() =>
        onChange({ ...inputs, upi: { vpa: '', name: '', amount: '', note: '' } })
      }
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label
            htmlFor="upi-vpa"
            className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5"
          >
            UPI ID / VPA
          </label>
          <input
            id="upi-vpa"
            type="text"
            value={inputs.upi.vpa}
            onChange={(e) =>
              onChange({ ...inputs, upi: { ...inputs.upi, vpa: e.target.value } })
            }
            placeholder="e.g. merchant@okaxis"
            className="w-full px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 bg-slate-50/70 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:border-blue-600"
          />
        </div>
        <div>
          <label
            htmlFor="upi-name"
            className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5"
          >
            Payee / Merchant Name
          </label>
          <input
            id="upi-name"
            type="text"
            value={inputs.upi.name}
            onChange={(e) =>
              onChange({ ...inputs, upi: { ...inputs.upi, name: e.target.value } })
            }
            placeholder="e.g. Bloom Cafe"
            className="w-full px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 bg-slate-50/70 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:border-blue-600"
          />
        </div>
        <div>
          <label
            htmlFor="upi-amount"
            className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5"
          >
            Amount in INR (optional)
          </label>
          <input
            id="upi-amount"
            type="number"
            min="0"
            step="0.01"
            value={inputs.upi.amount}
            onChange={(e) =>
              onChange({ ...inputs, upi: { ...inputs.upi, amount: e.target.value } })
            }
            placeholder="Leave blank for any amount"
            className="w-full px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 bg-slate-50/70 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:border-blue-600"
          />
        </div>
        <div>
          <label
            htmlFor="upi-note"
            className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5"
          >
            Payment Note (optional)
          </label>
          <input
            id="upi-note"
            type="text"
            value={inputs.upi.note}
            onChange={(e) =>
              onChange({ ...inputs, upi: { ...inputs.upi, note: e.target.value } })
            }
            placeholder="e.g. Invoice #1042"
            className="w-full px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 bg-slate-50/70 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:border-blue-600"
          />
        </div>
      </div>
    </SingleTypeFormShell>
  );
}
