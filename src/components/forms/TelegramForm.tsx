import { DedicatedFormProps, SingleTypeFormShell } from './SingleTypeFormShell';

export function TelegramForm({ inputs, onChange }: DedicatedFormProps) {
  return (
    <SingleTypeFormShell
      title="Telegram Profile or Channel"
      onLoadSample={() =>
        onChange({ ...inputs, telegram: { username: '@qrbloom_support' } })
      }
      onClear={() => onChange({ ...inputs, telegram: { username: '' } })}
    >
      <div>
        <label
          htmlFor="tg-user"
          className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5"
        >
          Telegram Username or Invite Link
        </label>
        <input
          id="tg-user"
          type="text"
          value={inputs.telegram.username}
          onChange={(e) =>
            onChange({ ...inputs, telegram: { username: e.target.value } })
          }
          placeholder="e.g. @username or https://t.me/channel"
          className="w-full px-4 py-3 text-base text-slate-900 dark:text-slate-100 bg-slate-50/70 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:border-blue-600"
        />
        <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
          Supports public @usernames, group handles, and full https://t.me/+ invite links.
        </p>
      </div>
    </SingleTypeFormShell>
  );
}
