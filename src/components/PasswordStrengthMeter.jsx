import React, { useMemo } from "react"
import zxcvbn from "zxcvbn"

// Password strength meter powered by zxcvbn (Dropbox's strength estimator).
// zxcvbn scores 0-4 based on how guessable a password actually is (dictionary words,
// common patterns, leetspeak, etc.) rather than a naive character count, so the feedback
// is far more meaningful. Alongside the score we show the policy checklist that the
// backend enforces: 12+ characters with upper, lower, number and special.
const PasswordStrengthMeter = ({ password = "" }) => {
  const result = useMemo(() => (password ? zxcvbn(password) : null), [password])
  const score = result ? result.score : 0 // 0 (very weak) .. 4 (strong)

  const checks = {
    length: password.length >= 12,
    upper: /[A-Z]/.test(password),
    lower: /[a-z]/.test(password),
    number: /[0-9]/.test(password),
    special: /[^A-Za-z0-9]/.test(password),
  }

  const labels = ["Very weak", "Weak", "Fair", "Good", "Strong"]
  const colors = ["bg-red-500", "bg-orange-500", "bg-yellow-500", "bg-lime-500", "bg-green-500"]

  const checklist = (
    <ul className="mt-2 space-y-1 text-xs text-gray-500">
      <li className={checks.length ? "text-green-600" : ""}>At least 12 characters</li>
      <li className={checks.upper ? "text-green-600" : ""}>Contains uppercase letter</li>
      <li className={checks.lower ? "text-green-600" : ""}>Contains lowercase letter</li>
      <li className={checks.number ? "text-green-600" : ""}>Contains number</li>
      <li className={checks.special ? "text-green-600" : ""}>Contains special character</li>
    </ul>
  )

  if (!password) {
    return <div className="mt-2">{checklist}</div>
  }

  return (
    <div className="mt-2">
      <div className="flex justify-between items-center mb-1">
        <span className="text-xs text-gray-500">Password strength</span>
        <span className="text-xs font-medium text-gray-700">{labels[score]}</span>
      </div>
      <div className="w-full bg-gray-200 rounded-full h-1.5">
        <div
          className={`h-1.5 rounded-full transition-all duration-300 ${colors[score]}`}
          style={{ width: `${((score + 1) / 5) * 100}%` }}
        ></div>
      </div>

      {/* zxcvbn's own contextual warning, e.g. "This is similar to a commonly used password" */}
      {result?.feedback?.warning ? (
        <p className="mt-1 text-xs text-red-600">{result.feedback.warning}</p>
      ) : null}

      {checklist}
    </div>
  )
}

export default PasswordStrengthMeter