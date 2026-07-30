import React from 'react';
import { Link } from 'react-router-dom';

interface SectionHeaderProps {
  title: string;
  subtitle: string;
  linkLabel?: string;
  linkTo?: string;
}

export default function SectionHeader({
  title,
  subtitle,
  linkLabel,
  linkTo,
}: SectionHeaderProps) {
  return (
    <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h2 className="text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl">{title}</h2>
        <p className="mt-2 text-sm text-slate-500 sm:text-base">{subtitle}</p>
      </div>
      {linkLabel && linkTo ? (
        <Link
          to={linkTo}
          className="inline-flex items-center gap-2 text-sm font-semibold text-blue-600 transition hover:text-blue-700"
        >
          {linkLabel}
          <span aria-hidden="true">→</span>
        </Link>
      ) : null}
    </div>
  );
}
