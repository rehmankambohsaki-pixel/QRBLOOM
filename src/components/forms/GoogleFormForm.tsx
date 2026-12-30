import { useMemo } from 'react';
import { DedicatedFormProps, SingleTypeFormShell } from './SingleTypeFormShell';

export function GoogleFormForm({ inputs, onChange }: DedicatedFormProps) {
  const value = inputs.googleform.formUrl;

  const validationError = useMemo(() => {
    const trimmed = value.trim();
    if (!trimmed) return null;
    if (!/^https?:\/\//i.test(trimmed) && !/^(docs\.google\.com|forms\.gle)\//i.test(trimmed)) {
      return 'Enter a Google Form link starting with https://docs.google.com/forms/ or https://forms.gle/.';
    }
    return null;
  }, [value]);

  return (
    <SingleTypeFormShell
      title="Google Form Link"
      onLoadSample={() =>
        onChange({
          ...inputs,
          googleform: {
            formUrl: 'https://docs.google.com/forms/d/e/1FAIpQLSfExampleForm/viewform',
          },
        })
      }
      onClear={() => onChange({ ...inputs, googleform: { formUrl: '' } })}
    >
      <div>
        <label
          htmlFor="google-form-url"
          className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5"
        >
          Google Form URL (Full or Short forms.gle Link)
        </label>
        <input
          id="google-form-url"
          type="url"
          value={value}
          onChange={(e) =>
            onChange({
              ...inputs,
              googleform: { formUrl: e.target.value },
            })
          }
          placeholder="https://forms.gle/your-form-id or https://docs.google.com/forms/..."
          className="w-full px-4 py-3 text-sm sm:text-base text-slate-900 dark:text-slate-100 bg-slate-50/70 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:border-blue-600"
        />
        {validationError ? (
          <p className="mt-2 text-xs font-medium text-amber-700 dark:text-amber-400">
            {validationError}
          </p>
        ) : (
          <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
            Paste your Google Form share link to let guests submit surveys, RSVPs, feedback, or attendance in one scan.
          </p>
        )}
      </div>
    </SingleTypeFormShell>
  );
}
