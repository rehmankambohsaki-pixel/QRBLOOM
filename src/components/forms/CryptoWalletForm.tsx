import { DedicatedFormProps, SingleTypeFormShell } from './SingleTypeFormShell';

export function CryptoWalletForm({ inputs, onChange }: DedicatedFormProps) {
  return (
    <SingleTypeFormShell
      title="Cryptocurrency Wallet Payment"
      onLoadSample={() =>
        onChange({
          ...inputs,
          crypto: {
            coin: 'bitcoin',
            address: 'bc1qxy2kgdygjrsqtzq2n0yrf2493p83kkfjhx0wlh',
            amount: '0.0025',
          },
        })
      }
      onClear={() =>
        onChange({
          ...inputs,
          crypto: { ...inputs.crypto, address: '', amount: '' },
        })
      }
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label
            htmlFor="crypto-coin"
            className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5"
          >
            Cryptocurrency Network
          </label>
          <select
            id="crypto-coin"
            value={inputs.crypto.coin}
            onChange={(e) =>
              onChange({
                ...inputs,
                crypto: {
                  ...inputs.crypto,
                  coin: e.target.value as
                    | 'bitcoin'
                    | 'ethereum'
                    | 'solana'
                    | 'litecoin'
                    | 'usdt',
                },
              })
            }
            className="w-full px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 bg-slate-50/70 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:border-blue-600"
          >
            <option value="bitcoin">Bitcoin (BTC)</option>
            <option value="ethereum">Ethereum (ETH)</option>
            <option value="solana">Solana (SOL)</option>
            <option value="litecoin">Litecoin (LTC)</option>
            <option value="usdt">USDT (ERC-20)</option>
          </select>
        </div>
        <div>
          <label
            htmlFor="crypto-amount"
            className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5"
          >
            Amount (optional)
          </label>
          <input
            id="crypto-amount"
            type="number"
            min="0"
            step="any"
            value={inputs.crypto.amount}
            onChange={(e) =>
              onChange({
                ...inputs,
                crypto: { ...inputs.crypto, amount: e.target.value },
              })
            }
            placeholder="e.g. 0.005"
            className="w-full px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 bg-slate-50/70 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:border-blue-600"
          />
        </div>
        <div className="sm:col-span-2">
          <label
            htmlFor="crypto-addr"
            className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5"
          >
            Wallet Address
          </label>
          <input
            id="crypto-addr"
            type="text"
            value={inputs.crypto.address}
            onChange={(e) =>
              onChange({
                ...inputs,
                crypto: { ...inputs.crypto, address: e.target.value },
              })
            }
            placeholder="Paste BTC, ETH, SOL, or LTC public receiving address"
            className="w-full px-3.5 py-2.5 text-sm font-mono text-slate-900 dark:text-slate-100 bg-slate-50/70 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:border-blue-600"
          />
        </div>
      </div>
    </SingleTypeFormShell>
  );
}
