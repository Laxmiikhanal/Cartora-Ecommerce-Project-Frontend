import React, { useEffect, useMemo, useState } from 'react';
import {
  Code2,
  Menu,
  Moon,
  Search,
  SunMedium,
  User,
  X,
} from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { getAuthorAvatar } from '../../lib/media';
import { brand } from '../../config/brand';

const navItems = [
  { label: 'Home', to: '/' },
  { label: 'Explore', to: '/explore' },
  { label: 'About', to: '/about' },
  { label: 'Tags', to: '/explore' },
  { label: 'Write', to: '/write' },
];

function ThemeToggle() {
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    if (typeof window === 'undefined') {
      return 'light';
    }

    return localStorage.getItem('theme') === 'dark' ? 'dark' : 'light';
  });

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    localStorage.setItem('theme', theme);
  }, [theme]);

  return (
    <button
      type="button"
      aria-label="Toggle color theme"
      onClick={() => setTheme((current) => (current === 'light' ? 'dark' : 'light'))}
      className="inline-flex h-11 w-11 items-center justify-center rounded-2xl border border-white/10 bg-white/5 text-slate-200 transition hover:border-white/20 hover:bg-white/10 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
    >
      {theme === 'light' ? <Moon className="h-5 w-5" /> : <SunMedium className="h-5 w-5" />}
    </button>
  );
}

export default function LandingHeader() {
  const { user } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [search, setSearch] = useState('');

  useEffect(() => {
    const onScroll = () => setIsScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setIsMenuOpen(false);
  }, [location.pathname]);

  const activePath = useMemo(() => {
    if (location.pathname === '/write') {
      return '/write';
    }

    if (location.pathname.startsWith('/explore')) {
      return '/explore';
    }

    return location.pathname;
  }, [location.pathname]);

  const isHomePage = location.pathname === '/';

  const submitSearch = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const query = search.trim();

    if (!query) {
      navigate('/explore');
      return;
    }

    navigate(`/explore?search=${encodeURIComponent(query)}`);
  };

  const headerClass = isHomePage
    ? isScrolled
      ? 'border-white/10 bg-[#08172d]/90 shadow-[0_14px_40px_rgba(2,8,23,0.4)] backdrop-blur-xl'
      : 'border-white/10 bg-transparent'
    : 'border-slate-200/80 bg-white/92 shadow-sm backdrop-blur-xl';

  const brandTextClass = isHomePage ? 'text-white' : 'text-slate-950';
  const brandIconShellClass = isHomePage
    ? 'bg-white/10 ring-1 ring-white/10'
    : 'bg-blue-50 ring-1 ring-blue-100';
  const navLinkClass = (isActive: boolean) =>
    isHomePage
      ? isActive
        ? 'text-white'
        : 'text-slate-300 hover:text-white'
      : isActive
        ? 'text-blue-600'
        : 'text-slate-600 hover:text-slate-950';
  const searchInputClass = isHomePage
    ? 'h-11 w-72 rounded-2xl border border-white/10 bg-white/5 pl-10 pr-16 text-sm text-white placeholder:text-slate-400 outline-none transition focus:border-blue-400 focus:bg-white/10'
    : 'h-11 w-72 rounded-2xl border border-slate-200 bg-white pl-10 pr-16 text-sm text-slate-950 placeholder:text-slate-400 outline-none transition focus:border-blue-400';
  const searchHintClass = isHomePage
    ? 'pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 rounded-lg border border-white/10 px-2 py-1 text-[11px] font-medium text-slate-400'
    : 'pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 rounded-lg border border-slate-200 px-2 py-1 text-[11px] font-medium text-slate-400';
  const secondaryButtonClass = isHomePage
    ? 'text-white border-white/10 bg-white/5 hover:bg-white/10'
    : 'text-slate-700 border-slate-200 bg-white hover:bg-slate-50';
  const mobileToggleClass = isHomePage
    ? 'inline-flex h-11 w-11 items-center justify-center rounded-2xl border border-white/10 bg-white/5 text-slate-100 transition hover:bg-white/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500'
    : 'inline-flex h-11 w-11 items-center justify-center rounded-2xl border border-slate-200 bg-white text-slate-700 transition hover:bg-slate-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500';
  const mobilePanelClass = isHomePage
    ? 'border-t border-white/10 bg-[#08172d]/95 px-4 py-4 backdrop-blur-xl lg:hidden'
    : 'border-t border-slate-200 bg-white/95 px-4 py-4 backdrop-blur-xl lg:hidden';
  const mobileSearchClass = isHomePage
    ? 'h-12 w-full rounded-2xl border border-white/10 bg-white/5 pl-10 pr-4 text-sm text-white placeholder:text-slate-400 outline-none transition focus:border-blue-400'
    : 'h-12 w-full rounded-2xl border border-slate-200 bg-white pl-10 pr-4 text-sm text-slate-950 placeholder:text-slate-400 outline-none transition focus:border-blue-400';
  const mobileLinkClass = (isActive: boolean) =>
    isHomePage
      ? isActive
        ? 'bg-white/10 text-white'
        : 'text-slate-300 hover:bg-white/5 hover:text-white'
      : isActive
        ? 'bg-blue-50 text-blue-700'
        : 'text-slate-600 hover:bg-slate-50 hover:text-slate-950';
  const mobileSecondaryButtonClass = isHomePage
    ? 'inline-flex h-12 items-center justify-center rounded-2xl border border-white/10 text-sm font-semibold text-white'
    : 'inline-flex h-12 items-center justify-center rounded-2xl border border-slate-200 text-sm font-semibold text-slate-700';

  return (
    <header className={`fixed inset-x-0 top-0 z-50 border-b transition duration-200 ${headerClass}`}>
      <div className="mx-auto flex max-w-[1240px] items-center gap-4 px-4 py-4 sm:px-6 lg:px-8">
        <Link to={user ? '/dashboard' : '/'} className={`flex items-center gap-2 ${brandTextClass}`}>
          <span className={`inline-flex h-10 w-10 items-center justify-center rounded-2xl ${brandIconShellClass}`}>
            <Code2 className="h-5 w-5 text-blue-400" />
          </span>
          <span className="text-lg font-semibold tracking-tight">{brand.name}</span>
        </Link>

        <nav className="hidden flex-1 items-center justify-center gap-7 lg:flex">
          {navItems.map((item) => (
            <Link
              key={item.label}
              to={item.label === 'Tags' ? '/explore#topics' : item.to}
              className={`text-sm font-medium transition ${navLinkClass(activePath === item.to)}`}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="ml-auto hidden items-center gap-3 lg:flex">
          <form onSubmit={submitSearch} className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search articles, tags, and authors..."
              aria-label="Search articles"
              className={searchInputClass}
            />
            <span className={searchHintClass}>
              Ctrl K
            </span>
          </form>

          <ThemeToggle />

          {user ? (
            <Link
              to="/dashboard"
              className={`inline-flex items-center gap-2 rounded-2xl border px-3 py-2 text-sm font-medium transition ${secondaryButtonClass}`}
            >
              <img
                src={getAuthorAvatar(user.name, user.avatar)}
                alt={user.name}
                className="h-8 w-8 rounded-full object-cover"
              />
              <span>{user.name}</span>
            </Link>
          ) : (
            <>
              <Link
                to="/login"
                className={`inline-flex h-11 items-center rounded-2xl border px-5 text-sm font-semibold transition ${secondaryButtonClass}`}
              >
                Log in
              </Link>
              <Link
                to="/register"
                className="inline-flex h-11 items-center rounded-2xl bg-blue-600 px-5 text-sm font-semibold text-white shadow-[0_12px_30px_rgba(22,119,255,0.35)] transition hover:-translate-y-0.5 hover:bg-blue-500"
              >
                Sign up
              </Link>
            </>
          )}
        </div>

        <div className="ml-auto flex items-center gap-3 lg:hidden">
          <ThemeToggle />
          <button
            type="button"
            aria-label={isMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            onClick={() => setIsMenuOpen((current) => !current)}
            className={mobileToggleClass}
          >
            {isMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {isMenuOpen ? (
        <div className={mobilePanelClass}>
          <div className="mx-auto max-w-[1240px]">
            <form onSubmit={submitSearch} className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search articles, tags, and authors..."
                aria-label="Search articles"
                className={mobileSearchClass}
              />
            </form>

            <nav className="mt-4 flex flex-col gap-2">
              {navItems.map((item) => (
                <Link
                  key={item.label}
                  to={item.label === 'Tags' ? '/explore#topics' : item.to}
                  className={`rounded-2xl px-4 py-3 text-sm font-medium transition ${mobileLinkClass(activePath === item.to)}`}
                >
                  {item.label}
                </Link>
              ))}
            </nav>

            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
              {user ? (
                <>
                  <Link
                    to="/dashboard"
                    className={mobileSecondaryButtonClass}
                  >
                    <User className="h-4 w-4" />
                    Dashboard
                  </Link>
                  <Link
                    to="/write"
                    className="inline-flex h-12 items-center justify-center rounded-2xl bg-blue-600 text-sm font-semibold text-white"
                  >
                    Start Writing
                  </Link>
                </>
              ) : (
                <>
                  <Link
                    to="/login"
                    className={mobileSecondaryButtonClass}
                  >
                    Log in
                  </Link>
                  <Link
                    to="/register"
                    className="inline-flex h-12 items-center justify-center rounded-2xl bg-blue-600 text-sm font-semibold text-white"
                  >
                    Sign up
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      ) : null}
    </header>
  );
}
