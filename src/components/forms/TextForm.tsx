import { DedicatedFormProps, SingleTypeFormShell } from './SingleTypeFormShell';

export function TextForm({ inputs, onChange }: DedicatedFormProps) {
  return (
    <SingleTypeFormShell
      title="Plain Text or Prompt"
      onLoadSample={() =>
        onChange({
          ...inputs,
          text: 'Welcome to our Spring Design Showcase! Scan for event schedule and booth map.',
        })
      }
      onClear={() => onChange({ ...inputs, text: '' })}
    >
      <div>
        <label htmlFor="qr-text-input" className="sr-only">
          Enter text or prompt
        </label>
        <textarea
          id="qr-text-input"
          rows={4}
          value={inputs.text}
          onChange={(e) => onChange({ ...inputs, text: e.target.value })}
          placeholder="Type or paste any plain text, prompt, coupon code, or note..."
          className="w-full px-4 py-3.5 text-base text-slate-900 dark:text-slate-100 placeholder:text-slate-400 bg-slate-50/70 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 rounded-xl focus:bg-white dark:focus:bg-slate-800 focus:outline-none focus:border-blue-600 focus:ring-4 focus:ring-blue-600/10 transition-all resize-y"
        />
        <div className="mt-2 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 tabular-nums">
          <span>Supports UTF-8 text and line breaks</span>
          <span>{inputs.text.length} characters</span>
        </div>
      </div>
    </SingleTypeFormShell>
  );
}
