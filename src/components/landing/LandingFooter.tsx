import React from 'react';
import { Code2, Github, Heart, Linkedin, Twitter, Youtube } from 'lucide-react';
import { Link } from 'react-router-dom';
import { brand, brandSignature } from '../../config/brand';

const footerColumns = [
  {
    title: 'Explore',
    links: [
      { label: 'All Articles', to: '/explore' },
      { label: 'Popular Reads', to: '/explore' },
      { label: 'Latest Posts', to: '/explore' },
      { label: 'Topics', to: '/explore#topics' },
      { label: 'Contributors', to: '/about' },
    ],
  },
  {
    title: 'Community',
    links: [
      { label: 'About Cartora', to: '/about' },
      { label: 'Write on Cartora', to: '/write' },
      { label: 'Community Guidelines', to: '/about' },
      { label: 'Help Center', to: '/about' },
      { label: 'Contact Us', to: '/about' },
    ],
  },
  {
    title: 'Security',
    links: [
      { label: 'Privacy Policy', to: '/about' },
      { label: 'Terms of Service', to: '/about' },
      { label: 'Security', to: '/about' },
      { label: 'MFA', to: '/setup-mfa' },
      { label: 'Trust & Safety', to: '/about' },
    ],
  },
  {
    title: 'Resources',
    links: [
      { label: 'Documentation', to: '/about' },
      { label: 'API', to: '/about' },
      { label: 'Status', to: '/about' },
      { label: 'Changelog', to: '/about' },
    ],
  },
];

const socialLinks = [
  { label: 'GitHub', href: 'https://github.com', icon: Github },
  { label: 'Twitter', href: 'https://twitter.com', icon: Twitter },
  { label: 'LinkedIn', href: 'https://linkedin.com', icon: Linkedin },
  { label: 'YouTube', href: 'https://youtube.com', icon: Youtube },
];

export default function LandingFooter() {
  return (
    <footer className="border-t border-white/5 bg-[#061426] text-slate-300">
      <div className="mx-auto max-w-[1240px] px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-[1.3fr_repeat(4,minmax(0,1fr))]">
          <div>
            <Link to="/" className="flex items-center gap-2 text-white">
              <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-white/5 ring-1 ring-white/10">
                <Code2 className="h-5 w-5 text-blue-400" />
              </span>
              <span className="text-xl font-semibold tracking-tight">{brand.name}</span>
            </Link>

            <p className="mt-5 max-w-xs text-sm leading-7 text-slate-400">{brand.shortTagline}</p>

            <div className="mt-6 flex items-center gap-3">
              {socialLinks.map(({ label, href, icon: Icon }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={label}
                  className="inline-flex h-11 w-11 items-center justify-center rounded-2xl border border-white/10 bg-white/5 text-slate-300 transition hover:border-white/20 hover:bg-white/10 hover:text-white"
                >
                  <Icon className="h-5 w-5" />
                </a>
              ))}
            </div>
          </div>

          {footerColumns.map((column) => (
            <div key={column.title}>
              <h3 className="text-sm font-semibold uppercase tracking-[0.16em] text-white/90">
                {column.title}
              </h3>
              <ul className="mt-5 space-y-3">
                {column.links.map((link) => (
                  <li key={link.label}>
                    <Link
                      to={link.to}
                      className="text-sm text-slate-400 transition hover:text-white"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-12 flex flex-col gap-4 border-t border-white/10 pt-6 text-sm text-slate-400 sm:flex-row sm:items-center sm:justify-between">
          <p>&copy; 2026 {brand.name}. All rights reserved.</p>
          <p className="inline-flex items-center gap-2">
            <span>{brandSignature}</span>
            <span className="text-slate-500">made with</span>
            <Heart className="h-4 w-4 text-rose-400" />
            <span>for developers</span>
          </p>
        </div>
      </div>
    </footer>
  );
}
