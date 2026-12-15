import { DedicatedFormProps, SingleTypeFormShell } from './SingleTypeFormShell';

export function PaypalForm({ inputs, onChange }: DedicatedFormProps) {
  return (
    <SingleTypeFormShell
      title="PayPal Checkout / PayPal.Me Link"
      onLoadSample={() =>
        onChange({
          ...inputs,
          paypal: {
            usernameOrUrl: 'qrbloomstudio',
            amount: '25',
            currency: 'USD',
          },
        })
      }
      onClear={() =>
        onChange({
          ...inputs,
          paypal: { usernameOrUrl: '', amount: '', currency: 'USD' },
        })
      }
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="sm:col-span-2">
          <label
            htmlFor="pp-user"
            className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5"
          >
            PayPal.Me Username or Full Checkout Link
          </label>
          <input
            id="pp-user"
            type="text"
            value={inputs.paypal.usernameOrUrl}
            onChange={(e) =>
              onChange({
                ...inputs,
                paypal: { ...inputs.paypal, usernameOrUrl: e.target.value },
              })
            }
            placeholder="e.g. qrbloom or https://paypal.me/qrbloom"
            className="w-full px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 bg-slate-50/70 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:border-blue-600"
          />
        </div>
        <div>
          <label
            htmlFor="pp-amount"
            className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5"
          >
            Amount (optional)
          </label>
          <input
            id="pp-amount"
            type="number"
            min="0"
            step="0.01"
            value={inputs.paypal.amount}
            onChange={(e) =>
              onChange({
                ...inputs,
                paypal: { ...inputs.paypal, amount: e.target.value },
              })
            }
            placeholder="e.g. 25.00"
            className="w-full px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 bg-slate-50/70 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:border-blue-600"
          />
        </div>
        <div>
          <label
            htmlFor="pp-currency"
            className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5"
          >
            Currency
          </label>
          <select
            id="pp-currency"
            value={inputs.paypal.currency}
            onChange={(e) =>
              onChange({
                ...inputs,
                paypal: { ...inputs.paypal, currency: e.target.value },
              })
            }
            className="w-full px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 bg-slate-50/70 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:border-blue-600"
          >
            <option value="USD">USD ($)</option>
            <option value="EUR">EUR (&euro;)</option>
            <option value="GBP">GBP (&pound;)</option>
            <option value="CAD">CAD ($)</option>
            <option value="AUD">AUD ($)</option>
          </select>
        </div>
      </div>
    </SingleTypeFormShell>
  );
}
