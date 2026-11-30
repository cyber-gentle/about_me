'use client';

import { useMemo, useRef, useState } from 'react';
import Image from 'next/image';
import { motion, useInView } from 'framer-motion';
import { useContent } from '@/components/providers/content-provider';
import { techIconUrl } from '@/lib/tech-icons';
import type { TechItem } from '@/lib/content-types';

const CATEGORIES = ['All', 'Languages', 'Backend', 'Data', 'Infra'] as const;
type Category = (typeof CATEGORIES)[number];

/** Brand icon with a letter fallback when no logo exists or the CDN fails. */
function TechIcon({ tech, className }: { tech: TechItem; className: string }) {
  const [failed, setFailed] = useState(false);
  const url = techIconUrl(tech);
  if (!url || failed) {
    return (
      <span
        className={`flex items-center justify-center rounded-[5px] border border-white/15 bg-white/10 font-mono font-bold uppercase leading-none text-white/80 ${className}`}
      >
        {tech.name.trim().charAt(0) || '?'}
      </span>
    );
  }
  return (
    <Image
      src={url}
      alt=""
      width={16}
      height={16}
      onError={() => setFailed(true)}
      className={`shrink-0 object-contain ${className}`}
    />
  );
}

function inferCategory(name: string): Category {
  const n = name.toLowerCase();
  if (
    ['go', 'python', 'typescript', 'javascript', 'html', 'css'].some((k) =>
      n.includes(k)
    )
  ) {
    return 'Languages';
  }
  if (['postgres', 'mysql', 'redis', 'sql', 'mongo'].some((k) => n.includes(k))) {
    return 'Data';
  }
  if (
    ['docker', 'linux', 'git', 'github', 'vs code', 'cloud', 'k8s'].some((k) =>
      n.includes(k)
    )
  ) {
    return 'Infra';
  }
  return 'Backend';
}

export function TechStack() {
  const { techs } = useContent();
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { margin: '-80px' });
  const [hovered, setHovered] = useState<number | null>(null);
  const [activeCategory, setActiveCategory] = useState<Category>('All');

  const positions = useMemo(() => {
    const n = techs.length;
    if (n === 0) return [];
    if (n === 1) return [{ x: 0, y: 0, z: 0 }];
    const pts: { x: number; y: number; z: number }[] = [];
    const golden = Math.PI * (3 - Math.sqrt(5));
    // Unit-sphere coordinates scaled in CSS via --sphere-r so mobile and
    // desktop radii stay responsive without SSR/client hydration mismatches.
    const round = (v: number) => Math.round(v * 10000) / 10000;
    for (let i = 0; i < n; i++) {
      const y = 1 - (i / (n - 1)) * 2;
      const r = Math.sqrt(1 - y * y);
      const theta = golden * i;
      pts.push({
        x: round(Math.cos(theta) * r),
        y: round(y),
        z: round(Math.sin(theta) * r),
      });
    }
    return pts;
  }, [techs]);

  const activeTech = hovered !== null ? techs[hovered] : null;

  return (
    <section id="techstack" className="relative overflow-x-clip py-20 sm:py-28">
      <div className="mx-auto max-w-[1160px] px-4 sm:px-6">
        <div className="grid items-center gap-12 lg:grid-cols-2">
          {/* Left: Frosted glass 3D sphere */}
          <div
            ref={ref}
            className="relative mx-auto flex h-[300px] w-full min-w-0 max-w-md items-center justify-center [--sphere-r:108px] min-[420px]:h-[340px] min-[420px]:[--sphere-r:128px] sm:h-[420px] sm:[--sphere-r:175px]"
            style={{ perspective: 1000 }}
          >
            {/* Ambient multi-stop glow */}
            <div
              className="pointer-events-none absolute inset-4 rounded-full opacity-55 blur-3xl"
              style={{
                background:
                  'radial-gradient(circle, rgba(79,139,255,0.22) 0%, rgba(138,92,255,0.14) 45%, transparent 70%)',
              }}
              aria-hidden="true"
            />

            {/* Center glass readout (only visible while hovering a technology) */}
            {activeTech && (
              <div className="pointer-events-none relative z-10 rounded-2xl border border-white/15 bg-white/[0.06] px-4 py-2.5 text-center backdrop-blur-xl shadow-[0_8px_32px_rgba(0,0,0,0.4),inset_0_1px_0_rgba(255,255,255,0.18)] sm:px-5 sm:py-3">
                <div className="flex items-center justify-center gap-2 font-display text-lg font-bold tracking-tight text-white sm:gap-2.5 sm:text-xl">
                  <TechIcon tech={activeTech} className="h-4 w-4 sm:h-5 sm:w-5" />
                  {activeTech.name}
                </div>
                <div className="mt-1 font-mono text-[10px] uppercase tracking-[0.2em] text-[#7FE7FF] tabular-nums sm:text-[11px]">
                  {inferCategory(activeTech.name)}
                </div>
              </div>
            )}

            {/* Rotating group */}
            <motion.div
              className="pointer-events-none absolute inset-0 flex items-center justify-center"
              style={{ transformStyle: 'preserve-3d' }}
              animate={inView ? { rotateY: 360 } : {}}
              transition={{ duration: 40, repeat: Infinity, ease: 'linear' }}
            >
              {/* Wireframe rings (click-through so back badges stay hoverable) */}
              <div
                className="pointer-events-none absolute h-[calc(var(--sphere-r)*2)] w-[calc(var(--sphere-r)*2)] rounded-full border border-white/15"
                style={{ transform: 'translateZ(0)' }}
              />
              <div
                className="pointer-events-none absolute h-[calc(var(--sphere-r)*2)] w-[calc(var(--sphere-r)*2)] rounded-full border border-white/10"
                style={{ transform: 'rotateX(70deg)' }}
              />
              <div
                className="pointer-events-none absolute h-[calc(var(--sphere-r)*2)] w-[calc(var(--sphere-r)*2)] rounded-full border border-white/10"
                style={{ transform: 'rotateY(70deg)' }}
              />

              {/* Orbiting frosted badges */}
              {techs.map((tech, i) => {
                const p = positions[i];
                if (!p) return null;
                const isHovered = hovered === i;
                const matchesCategory =
                  activeCategory === 'All' ||
                  inferCategory(tech.name) === activeCategory;

                return (
                  <div
                    key={tech.name}
                    onMouseEnter={() => setHovered(i)}
                    onMouseLeave={() => setHovered(null)}
                    data-cursor="hover"
                    className="pointer-events-auto absolute left-1/2 top-1/2"
                    style={{
                      transform: `translate3d(calc(var(--sphere-r) * ${p.x}), calc(var(--sphere-r) * ${p.y}), calc(var(--sphere-r) * ${p.z}))`,
                      transformStyle: 'preserve-3d',
                    }}
                  >
                    <div
                      className={`flex h-9 px-2 -translate-x-1/2 -translate-y-1/2 cursor-pointer items-center justify-center gap-1.5 max-sm:whitespace-nowrap rounded-xl border font-mono text-[11px] font-medium backdrop-blur-xl transition-all duration-150 sm:h-11 sm:px-2.5 sm:text-xs ${
                        isHovered
                          ? 'border-[#7FE7FF]/70 bg-white/15 text-white shadow-[0_0_24px_rgba(127,231,255,0.4)]'
                          : matchesCategory
                            ? 'border-white/15 bg-white/[0.06] text-white/90 shadow-[inset_0_1px_0_rgba(255,255,255,0.16)]'
                            : 'border-white/5 bg-white/[0.02] text-white/30 opacity-35'
                      }`}
                    >
                      <TechIcon tech={tech} className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                      {tech.name}
                    </div>
                  </div>
                );
              })}
            </motion.div>
          </div>

          {/* Right: Eyebrow, Copy, Frosted Filter Chips & Pills */}
          <div className="min-w-0">
            <p className="font-mono text-xs font-medium uppercase tracking-wider text-[#7FE7FF]">
              Tech Stack
            </p>
            <h2 className="mt-2 font-display text-[28px] font-semibold leading-[34px] tracking-[-0.25px] text-white sm:text-[32px] sm:leading-[38px]">
              Every tool has a purpose
            </h2>
            <p className="mt-4 text-[15px] leading-[24px] text-white/60">
              These are the tools I use in coursework, peer projects and personal experiments.
            </p>

            {/* Category filter chips */}
            <div className="mt-6 flex flex-wrap gap-1.5">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setActiveCategory(cat)}
                  className={`rounded-lg border px-3 py-1 font-mono text-[11px] backdrop-blur-md transition-all duration-150 ${
                    activeCategory === cat
                      ? 'border-[#4F8BFF]/60 bg-[#4F8BFF]/20 text-white shadow-[0_0_16px_rgba(79,139,255,0.25)]'
                      : 'border-white/10 bg-white/[0.04] text-white/60 hover:border-white/20 hover:text-white'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            {/* Frosted tech pills */}
            <div className="mt-4 flex flex-wrap gap-2">
              {techs.map((tech, i) => {
                const matchesCategory =
                  activeCategory === 'All' ||
                  inferCategory(tech.name) === activeCategory;
                return (
                  <span
                    key={tech.name}
                    onMouseEnter={() => setHovered(i)}
                    onMouseLeave={() => setHovered(null)}
                    className={`cursor-default flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-medium backdrop-blur-xl transition-all duration-150 ${
                      hovered === i
                        ? 'border-[#7FE7FF]/60 bg-white/15 text-white shadow-[0_0_20px_rgba(127,231,255,0.3)]'
                        : matchesCategory
                          ? 'border-white/15 bg-white/[0.06] text-white/90 shadow-[inset_0_1px_0_rgba(255,255,255,0.12)] hover:border-white/25 hover:bg-white/[0.1]'
                          : 'border-white/5 bg-white/[0.02] text-white/30 opacity-40'
                    }`}
                  >
                    <TechIcon tech={tech} className="h-3.5 w-3.5" />
                    {tech.name}
                  </span>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
