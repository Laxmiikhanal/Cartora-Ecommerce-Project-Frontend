import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import BrandPanel from './BrandPanel';
import LoginForm from './LoginForm';
import RegisterForm from './RegisterForm';

type AuthMode = 'login' | 'register';

interface AuthSliderProps {
  mode: AuthMode;
}

function joinPathWithSearch(path: string, search: string) {
  return `${path}${search}`;
}

export default function AuthSlider({ mode }: AuthSliderProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const isLogin = mode === 'login';

  const switchMode = () => {
    navigate(joinPathWithSearch(isLogin ? '/register' : '/login', location.search), {
      replace: false,
      state: location.state,
    });
  };

  return (
    <main className="min-h-screen overflow-hidden bg-[radial-gradient(circle_at_top_left,rgba(22,119,255,0.10),transparent_35%),radial-gradient(circle_at_bottom_right,rgba(127,86,217,0.08),transparent_35%),#f5f7fb] px-5 py-6 sm:px-6 lg:px-8">
      <div className="mx-auto flex min-h-[calc(100vh-3rem)] max-w-[1100px] items-center justify-center">
        <div
          data-mode={mode}
          className="relative hidden min-h-[680px] w-full overflow-hidden rounded-[24px] border border-slate-200 bg-white shadow-[0_32px_90px_rgba(15,23,42,0.10)] lg:block"
        >
          <div className="grid h-full grid-cols-2">
            <div
              className={`px-12 py-14 transition duration-[650ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:duration-200 ${
                isLogin ? 'translate-x-0 opacity-100' : '-translate-x-5 opacity-0'
              }`}
            >
              <LoginForm active={isLogin} onSwitchMode={switchMode} />
            </div>
            <div
              className={`px-12 py-14 transition duration-[650ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:duration-200 ${
                isLogin ? 'translate-x-5 opacity-0' : 'translate-x-0 opacity-100'
              }`}
            >
              <RegisterForm active={!isLogin} onSwitchMode={switchMode} />
            </div>
          </div>

          <div
            className="absolute top-0 h-full w-1/2 p-4 transition duration-[650ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:duration-200"
            style={{
              transform: isLogin ? 'translateX(100%)' : 'translateX(0%)',
            }}
          >
            <BrandPanel mode={mode} onSwitch={switchMode} />
          </div>
        </div>

        <div className="w-full max-w-[520px] rounded-[24px] border border-slate-200 bg-white p-6 shadow-[0_24px_80px_rgba(15,23,42,0.10)] lg:hidden sm:p-8">
          {isLogin ? (
            <LoginForm active compact onSwitchMode={switchMode} />
          ) : (
            <RegisterForm active compact onSwitchMode={switchMode} />
          )}
        </div>
      </div>
    </main>
  );
}
