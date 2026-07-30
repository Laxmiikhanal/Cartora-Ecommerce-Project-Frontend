import React from 'react';
import { ArrowRight, BookOpen, Code, Globe, Rocket, Shield, Users } from 'lucide-react';
import { Link } from 'react-router-dom';
import { brand, brandSignature } from '../config/brand';

export default function About() {
  const features = [
    {
      icon: <BookOpen className="h-8 w-8" />,
      title: 'Editorial Clarity',
      description:
        'Craft technical articles, playbooks, and case studies in a product that treats writing as a first-class workflow.',
    },
    {
      icon: <Code className="h-8 w-8" />,
      title: 'Developer Native',
      description:
        'Built around modern engineering culture, from technical storytelling to stack-based discovery and contributor credibility.',
    },
    {
      icon: <Users className="h-8 w-8" />,
      title: 'Team Driven',
      description:
        'Support authors, editors, and communities with a shared publishing surface that feels consistent across the full journey.',
    },
    {
      icon: <Shield className="h-8 w-8" />,
      title: 'Trust by Design',
      description:
        'Email verification, MFA, secure auth, and clearer account feedback help the platform feel reliable from day one.',
    },
    {
      icon: <Rocket className="h-8 w-8" />,
      title: 'Product Ready Direction',
      description:
        'The experience is evolving beyond a demo into a cohesive publishing product with stronger metadata, branding, and UX systems.',
    },
    {
      icon: <Globe className="h-8 w-8" />,
      title: 'Scalable Presence',
      description:
        'Publish stories that travel well across teams, communities, and public audiences without losing polish or context.',
    },
  ];

  return (
    <main className="bg-white pb-20 pt-32 text-slate-950">
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <p className="text-sm font-semibold uppercase tracking-[0.24em] text-blue-600">
            {brandSignature}
          </p>
          <h1 className="mt-5 text-5xl font-bold tracking-tight">About {brand.name}</h1>
          <p className="mx-auto mt-6 max-w-3xl text-xl leading-8 text-slate-600">
            {brand.name} is a modern publishing product for developers and engineering teams who
            want their technical stories to feel as intentional as the products they ship.
          </p>
        </div>
      </section>

      <section className="mx-auto mt-16 max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-12 rounded-[32px] bg-[#f8fbff] px-8 py-10 md:grid-cols-2 md:items-center lg:px-12">
          <div>
            <h2 className="text-3xl font-bold text-slate-950">Our Mission</h2>
            <p className="mt-6 text-lg leading-8 text-slate-600">
              {brand.name} is being shaped into a dependable home for technical publishing where
              quality writing, trust signals, and product consistency all matter.
            </p>
            <p className="mt-4 text-lg leading-8 text-slate-600">
              The goal is simple: help teams and individual developers publish better, present their
              expertise clearly, and grow a stronger knowledge community around their work.
            </p>
          </div>

          <div className="relative">
            <div className="absolute inset-0 rotate-3 rounded-[28px] bg-blue-600/15" />
            <img
              src="https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=1400&q=80"
              alt="Team collaboration"
              className="relative rounded-[28px] shadow-[0_18px_60px_rgba(15,23,42,0.18)]"
            />
          </div>
        </div>
      </section>

      <section className="mx-auto mt-20 max-w-7xl px-4 sm:px-6 lg:px-8">
        <h2 className="text-center text-3xl font-bold text-slate-950">What Makes Cartora Different</h2>
        <div className="mt-12 grid gap-8 md:grid-cols-2 xl:grid-cols-3">
          {features.map((feature) => (
            <div
              key={feature.title}
              className="rounded-[28px] border border-slate-200 bg-white p-8 shadow-[0_14px_40px_rgba(15,23,42,0.08)] transition hover:-translate-y-1"
            >
              <div className="mb-5 text-blue-600">{feature.icon}</div>
              <h3 className="text-xl font-semibold text-slate-950">{feature.title}</h3>
              <p className="mt-3 text-slate-600">{feature.description}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto mt-20 max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="rounded-[32px] bg-[#061426] px-8 py-12 text-center text-white lg:px-12">
          <h2 className="text-3xl font-bold">Build your developer publication on {brand.name}</h2>
          <p className="mx-auto mt-5 max-w-2xl text-lg leading-8 text-slate-300">
            Create polished technical stories, earn reader trust, and grow your audience with a
            consistent product experience across the full publishing flow.
          </p>
          <div className="mt-8 flex flex-col justify-center gap-4 sm:flex-row">
            <Link
              to="/register"
              className="inline-flex items-center justify-center gap-2 rounded-2xl bg-blue-600 px-8 py-3 font-semibold text-white transition hover:bg-blue-500"
            >
              Create account
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              to="/explore"
              className="inline-flex items-center justify-center rounded-2xl border border-white/20 px-8 py-3 font-semibold transition hover:bg-white/10"
            >
              Explore content
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
