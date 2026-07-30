import React, { useCallback, useEffect, useRef, useState } from 'react';
import { RefreshCcw, ShieldCheck } from 'lucide-react';
import api from '../../lib/axios';

interface CaptchaFieldProps {
  active?: boolean;
  error?: string;
  onChange: (value: { captchaToken: string; captchaAnswer: string }) => void;
}

interface CaptchaPayload {
  challenge: string;
  token: string;
  expiresAt: number;
}

export default function CaptchaField({ active = true, error, onChange }: CaptchaFieldProps) {
  const [challenge, setChallenge] = useState<CaptchaPayload | null>(null);
  const [answer, setAnswer] = useState('');
  const [loading, setLoading] = useState(false);
  const onChangeRef = useRef(onChange);

  useEffect(() => {
    onChangeRef.current = onChange;
  }, [onChange]);

  const loadCaptcha = useCallback(async () => {
    try {
      setLoading(true);
      const { data } = await api.get<CaptchaPayload>('/auth/captcha');
      setChallenge(data);
      setAnswer('');
      onChangeRef.current({ captchaToken: data.token, captchaAnswer: '' });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!active) {
      return;
    }

    loadCaptcha();
  }, [active, loadCaptcha]);

  if (!active) {
    return null;
  }

  return (
    <div className="rounded-2xl border border-slate-200 bg-slate-50/80 p-4">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="flex items-center gap-2 text-sm font-semibold text-slate-900">
            <ShieldCheck className="h-4 w-4 text-blue-600" />
            Verification challenge
          </p>
          <p className="mt-1 text-sm text-slate-600">
            {challenge?.challenge || 'Loading challenge...'}
          </p>
        </div>
        <button
          type="button"
          onClick={loadCaptcha}
          disabled={loading}
          className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition hover:border-blue-200 hover:text-blue-600 disabled:opacity-60"
          aria-label="Refresh verification challenge"
        >
          <RefreshCcw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
        </button>
      </div>

      <div className="mt-4">
        <label className="mb-2 block text-sm font-medium text-slate-700">Answer</label>
        <input
          value={answer}
          onChange={(event) => {
            const nextValue = event.target.value;
            setAnswer(nextValue);
            onChangeRef.current({ captchaToken: challenge?.token || '', captchaAnswer: nextValue });
          }}
          inputMode="numeric"
          placeholder="Enter the answer"
          className={`h-[52px] w-full rounded-xl border bg-white px-4 text-slate-950 outline-none transition placeholder:text-slate-400 focus:ring-4 ${
            error
              ? 'border-rose-400 shadow-[0_0_0_4px_rgba(240,68,56,0.10)]'
              : 'border-slate-200 focus:border-blue-500 focus:shadow-[0_0_0_4px_rgba(22,119,255,0.12)]'
          }`}
        />
        {error ? <p className="mt-2 text-sm text-rose-600">{error}</p> : null}
      </div>
    </div>
  );
}
