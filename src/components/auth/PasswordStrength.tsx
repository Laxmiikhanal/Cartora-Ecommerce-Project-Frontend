import React from 'react';
import { Check, X } from 'lucide-react';
import { calculateStrength } from '../../utils/passwordStrength';

interface PasswordStrengthProps {
  password: string;
  showRequirements: boolean;
}

function getStrengthLabel(score: number) {
  if (score < 30) return 'Weak';
  if (score < 55) return 'Fair';
  if (score < 80) return 'Good';
  return 'Strong';
}

function getActiveSegments(score: number) {
  if (score === 0) return 0;
  if (score < 30) return 1;
  if (score < 55) return 2;
  if (score < 80) return 3;
  return 4;
}

export default function PasswordStrength({ password, showRequirements }: PasswordStrengthProps) {
  if (!password) {
    return null;
  }

  const result = calculateStrength(password);
  const activeSegments = getActiveSegments(result.score);
  const requirements = result.checks.slice(0, 5);

  return (
    <div className="mt-3 rounded-2xl border border-slate-200 bg-slate-50 p-4">
      <div className="mb-3 flex items-center justify-between gap-4">
        <span className="text-sm font-medium text-slate-700">Password strength</span>
        <span className="text-sm font-semibold text-slate-950">{getStrengthLabel(result.score)}</span>
      </div>

      <div className="grid grid-cols-4 gap-2">
        {[0, 1, 2, 3].map((segment) => (
          <span
            key={segment}
            className={`h-2 rounded-full ${
              segment < activeSegments
                ? segment < 1
                  ? 'bg-rose-500'
                  : segment < 2
                    ? 'bg-amber-500'
                    : segment < 3
                      ? 'bg-lime-500'
                      : 'bg-emerald-500'
                : 'bg-slate-200'
            }`}
          />
        ))}
      </div>

      {showRequirements ? (
        <div className="mt-4 grid gap-2 sm:grid-cols-2">
          {requirements.map((check) => (
            <div key={check.message} className="flex items-center gap-2 text-sm">
              {check.passed ? (
                <Check className="h-4 w-4 text-emerald-500" />
              ) : (
                <X className="h-4 w-4 text-slate-300" />
              )}
              <span className={check.passed ? 'text-emerald-700' : 'text-slate-500'}>{check.message}</span>
            </div>
          ))}
        </div>
      ) : null}
    </div>
  );
}
