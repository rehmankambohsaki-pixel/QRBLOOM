import { evaluatePasswordStrength } from '../../utils/authHelpers';

interface PasswordStrengthMeterProps {
  password: string;
}

export function PasswordStrengthMeter({ password }: PasswordStrengthMeterProps) {
  if (!password) return null;

  const strength = evaluatePasswordStrength(password);
  const activeSegments = Math.max(1, strength.score);

  return (
    <div className="mt-2 space-y-1.5" aria-live="polite">
      <div className="grid grid-cols-4 gap-1.5" aria-hidden="true">
        {[1, 2, 3, 4].map((seg) => (
          <div
            key={seg}
            className={`h-1.5 rounded-full transition-colors duration-150 ${
              seg <= activeSegments ? strength.barColor : 'bg-slate-800'
            }`}
          />
        ))}
      </div>
      <div className="flex items-center justify-between text-xs">
        <span className="text-slate-400">
          Use 8+ chars with upper, lower, number &amp; symbol
        </span>
        <span className={`font-semibold whitespace-nowrap ${strength.textColor}`}>
          {strength.label}
        </span>
      </div>
    </div>
  );
}
