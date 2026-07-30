import React from 'react';
import type { LucideIcon } from 'lucide-react';
import { Link } from 'react-router-dom';

interface TopicCardProps {
  name: string;
  countLabel: string;
  to: string;
  icon: LucideIcon;
  accentClass: string;
}

export default function TopicCard({
  name,
  countLabel,
  to,
  icon: Icon,
  accentClass,
}: TopicCardProps) {
  return (
    <Link
      to={to}
      className="group rounded-[22px] border border-slate-200 bg-white p-5 shadow-[0_10px_30px_rgba(15,23,42,0.06)] transition duration-200 hover:-translate-y-1 hover:border-slate-300 hover:shadow-[0_16px_40px_rgba(15,23,42,0.1)] focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2"
    >
      <div className={`inline-flex h-12 w-12 items-center justify-center rounded-2xl ${accentClass}`}>
        <Icon className="h-6 w-6" />
      </div>
      <h3 className="mt-4 text-base font-semibold text-slate-950 transition group-hover:text-blue-600">{name}</h3>
      <p className="mt-1 text-sm text-slate-500">{countLabel}</p>
    </Link>
  );
}
