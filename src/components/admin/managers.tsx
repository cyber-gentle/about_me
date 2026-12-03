import { useEffect, useState } from 'react';
import { BookOpen, Check, EyeOff, Layers, Loader2, MapPin, Plus, Trash2 } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useContent } from '@/components/providers/content-provider';
import type {
  AboutPillarItem,
  AboutStatItem,
  ContactLinkItem,
  ExperienceItem,
  GithubLanguageItem,
  GithubRepoItem,
  GithubStatItem,
  ProcessStepItem,
  ProjectItem,
  SkillRow,
  TechItem,
  TestimonialItem,
  WritingPostItem,
} from '@/lib/content-types';
import { ListManager, type FieldDef } from '@/components/admin/list-manager';
import { Btn, ErrorBanner, Field, TextArea } from '@/components/admin/crud';
import { DEFAULT_PROCESS_STEPS } from '@/components/Extras';

const splitList = (v: string) =>
  v
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

const TECH_FIELDS: FieldDef[] = [
  { key: 'name', label: 'Name', required: true, half: true, placeholder: 'PostgreSQL' },
  { key: 'short', label: 'Short label', half: true, placeholder: 'PG' },
  {
    key: 'icon',
    label: 'Icon slug (simpleicons.org, optional)',
    half: true,
    placeholder: 'postgresql',
  },
];

export function TechStackManager() {
  return (
    <ListManager<TechItem>
      table="tech_stack"
      what="Technologies"
      fields={TECH_FIELDS}
      titleOf={(r) => r.name}
      subtitleOf={(r) => r.short}
    />
  );
}

const SKILL_FIELDS: FieldDef[] = [
  { key: 'category', label: 'Category', required: true, half: true, placeholder: 'Backend' },
  { key: 'level', label: 'Level (0-100)', type: 'number', half: true, default: '80' },
  { key: 'name', label: 'Skill', required: true, placeholder: 'Go (Golang)' },
];

export function SkillsManager() {
  return (
    <ListManager<SkillRow>
      table="skills"
      what="Skills"
      fields={SKILL_FIELDS}
      titleOf={(r) => r.name}
      subtitleOf={(r) => `${r.category} - ${r.level}%`}
    />
  );
}

const PROJECT_FIELDS: FieldDef[] = [
  { key: 'title', label: 'Title', required: true },
  { key: 'description', label: 'Description', type: 'textarea', rows: 3 },
  {
    key: 'tech',
    label: 'Tech tags (comma separated)',
    placeholder: 'Go, Redis, Docker',
    parse: splitList,
  },
  { key: 'stars', label: 'GitHub stars', type: 'number', half: true, default: '0' },
  { key: 'url', label: 'Live demo URL', half: true, placeholder: 'https://...' },
  { key: 'github_url', label: 'GitHub repository', placeholder: 'https://github.com/...' },
  { key: 'image', label: 'Image URL', placeholder: 'https://...' },
];

export function ProjectsManager() {
  return (
    <ListManager<ProjectItem>
      table="projects"
      what="Projects"
      fields={PROJECT_FIELDS}
      titleOf={(r) => r.title}
      subtitleOf={(r) => (r.stars ? `${r.stars} stars` : '')}
      detail={(r) =>
        r.tech?.length ? (
          <div className="mt-1.5 flex flex-wrap gap-1">
            {r.tech.map((t) => (
              <span
                key={t}
                className="rounded-md border border-white/10 bg-white/5 px-1.5 py-0.5 font-mono text-[10px] text-white/50"
              >
                {t}
              </span>
            ))}
          </div>
        ) : null
      }
    />
  );
}

const EXPERIENCE_FIELDS: FieldDef[] = [
  {
    key: 'entry_type',
    label: 'Type',
    type: 'select',
    half: true,
    default: 'work',
    options: [
      { value: 'work', label: 'Work' },
      { value: 'education', label: 'Education' },
    ],
  },
  { key: 'period', label: 'Period', half: true, placeholder: '2023 - Present' },
  { key: 'role', label: 'Role / Qualification', required: true },
  { key: 'company', label: 'Company / School' },
  { key: 'description', label: 'Description', type: 'textarea', rows: 3 },
  {
    key: 'tags',
    label: 'Tags (comma separated)',
    placeholder: 'Go, Kubernetes, gRPC',
    parse: splitList,
  },
];

export function ExperienceManager() {
  return (
    <ListManager<ExperienceItem>
      table="experience"
      what="Experience"
      fields={EXPERIENCE_FIELDS}
      titleOf={(r) => r.role}
      subtitleOf={(r) =>
        `${r.entry_type === 'education' ? 'Education' : 'Work'} - ${r.company} (${r.period})`
      }
    />
  );
}

const TESTIMONIAL_FIELDS: FieldDef[] = [
  { key: 'quote', label: 'Quote', type: 'textarea', rows: 4, required: true },
  { key: 'name', label: 'Name', required: true, half: true, placeholder: 'Sarah Chen' },
  { key: 'role', label: 'Role / Company', half: true, placeholder: 'VP Engineering, Nebula Cloud' },
  {
    key: 'approved',
    label: 'Visibility',
    type: 'select',
    default: 'true',
    options: [
      { value: 'true', label: 'Approved (visible on site)' },
      { value: 'false', label: 'Pending approval' },
    ],
    parse: (v) => v === 'true',
  },
];

export function TestimonialsManager() {
  const { reload } = useContent();

  return (
    <ListManager<TestimonialItem>
      table="testimonials"
      what="Testimonials"
      fields={TESTIMONIAL_FIELDS}
      titleOf={(r) => r.name}
      subtitleOf={(r) => r.role}
      headerExtra={(rows) => {
        const pending = rows.filter((r) => !r.approved).length;
        if (pending === 0) return null;
        return (
          <span className="rounded-full border border-amber-400/40 bg-amber-500/15 px-2.5 py-0.5 font-mono text-[10px] font-medium text-amber-200">
            {pending} pending approval
          </span>
        );
      }}
      detail={(r) => (
        <div className="mt-2 space-y-2">
          <p className="line-clamp-2 text-xs leading-relaxed text-white/60">
            &ldquo;{r.quote}&rdquo;
          </p>
          <span
            className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 font-mono text-[10px] ${
              r.approved
                ? 'border-emerald-400/30 bg-emerald-500/10 text-emerald-300'
                : 'border-amber-400/40 bg-amber-500/15 text-amber-200'
            }`}
          >
            {r.approved ? 'Approved' : 'Pending approval'}
          </span>
        </div>
      )}
      itemActions={(r, { update, busy }) => (
        <button
          type="button"
          title={r.approved ? 'Hide from site' : 'Approve and publish'}
          disabled={busy}
          onClick={async () => {
            if (await update(r.id, { approved: !r.approved })) {
              await reload();
            }
          }}
          className={`flex h-7 items-center gap-1 rounded-md border px-2 text-[11px] font-medium transition-all disabled:opacity-30 ${
            r.approved
              ? 'border-white/10 bg-white/5 text-white/60 hover:border-amber-400/40 hover:text-amber-200'
              : 'border-emerald-400/40 bg-emerald-500/15 text-emerald-200 hover:bg-emerald-500/25'
          }`}
        >
          {r.approved ? <EyeOff size={11} /> : <Check size={11} />}
          {r.approved ? 'Hide' : 'Approve'}
        </button>
      )}
    />
  );
}

const STAT_FIELDS: FieldDef[] = [
  { key: 'label', label: 'Label', required: true, half: true, placeholder: 'Years Learning' },
  { key: 'suffix', label: 'Suffix', half: true, placeholder: '+' },
  { key: 'value', label: 'Number', type: 'number', default: '0' },
];

const PILLAR_FIELDS: FieldDef[] = [
  { key: 'title', label: 'Title', required: true, half: true, placeholder: 'Bio' },
  { key: 'body', label: 'Text', type: 'textarea', rows: 3 },
];

export function AboutManager() {
  return (
    <div className="flex flex-col gap-12">
      <ListManager<AboutStatItem>
        table="about_stats"
        what="Stats"
        fields={STAT_FIELDS}
        titleOf={(r) => r.label}
        subtitleOf={(r) => `${r.value.toLocaleString()}${r.suffix}`}
      />
      <ListManager<AboutPillarItem>
        table="about_pillars"
        what="Pillars"
        fields={PILLAR_FIELDS}
        titleOf={(r) => r.title}
      />
    </div>
  );
}

const REPO_FIELDS: FieldDef[] = [
  { key: 'name', label: 'Repository name', required: true, placeholder: 'go-api-gateway' },
  { key: 'description', label: 'Description', type: 'textarea', rows: 2 },
  { key: 'language', label: 'Language', half: true, placeholder: 'Go' },
  { key: 'stars', label: 'Stars', type: 'number', half: true, default: '0' },
  { key: 'forks', label: 'Forks', type: 'number', half: true, default: '0' },
];

const GH_STAT_FIELDS: FieldDef[] = [
  { key: 'label', label: 'Label', required: true, half: true, placeholder: 'Total Stars' },
  { key: 'value', label: 'Value', half: true, placeholder: '1.2k' },
];

const LANGUAGE_FIELDS: FieldDef[] = [
  { key: 'name', label: 'Language', required: true, half: true, placeholder: 'Go' },
  { key: 'pct', label: 'Percent (0-100)', type: 'number', half: true, default: '0' },
  { key: 'color', label: 'Color (hex)', half: true, default: '#4F8BFF', placeholder: '#4F8BFF' },
];

export function GithubManager() {
  return (
    <div className="flex flex-col gap-12">
      <ListManager<GithubRepoItem>
        table="github_repos"
        what="Repositories"
        fields={REPO_FIELDS}
        titleOf={(r) => r.name}
        subtitleOf={(r) => `${r.stars} stars - ${r.forks} forks`}
      />
      <ListManager<GithubStatItem>
        table="github_stats"
        what="Stat cards"
        fields={GH_STAT_FIELDS}
        titleOf={(r) => r.label}
        subtitleOf={(r) => r.value}
      />
      <ListManager<GithubLanguageItem>
        table="github_languages"
        what="Languages"
        fields={LANGUAGE_FIELDS}
        titleOf={(r) => r.name}
        subtitleOf={(r) => `${r.pct}%`}
      />
    </div>
  );
}

const LINK_FIELDS: FieldDef[] = [
  {
    key: 'icon',
    label: 'Icon',
    type: 'select',
    half: true,
    default: 'mail',
    options: [
      { value: 'mail', label: 'Email' },
      { value: 'github', label: 'GitHub' },
      { value: 'linkedin', label: 'LinkedIn' },
      { value: 'twitter', label: 'Twitter' },
    ],
  },
  { key: 'label', label: 'Label', required: true, half: true, placeholder: 'Email' },
  { key: 'value', label: 'Display text', placeholder: 'hello@mayachen.dev' },
  { key: 'href', label: 'Link URL', placeholder: 'mailto:... or https://...' },
];

export function ContactManager() {
  return (
    <div className="flex flex-col gap-12">
      <ListManager<ContactLinkItem>
        table="contact_links"
        what="Social links"
        fields={LINK_FIELDS}
        titleOf={(r) => r.label}
        subtitleOf={(r) => r.value}
      />
      <LocationEditor />
    </div>
  );
}

function LocationEditor() {
  const [location, setLocation] = useState('');
  const [resumeUrl, setResumeUrl] = useState('');
  const [timezone, setTimezone] = useState('');
  const [deskStatus, setDeskStatus] = useState('');
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState('');
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    let cancelled = false;
    supabase
      .from('site_settings')
      .select('value')
      .eq('key', 'contact')
      .maybeSingle()
      .then(({ data, error: err }) => {
        if (cancelled) return;
        if (err) setError(err.message);
        else {
          const v = data?.value as {
            location?: string;
            resumeUrl?: string;
            timezone?: string;
            deskStatus?: string;
          } | null;
          setLocation(v?.location ?? '');
          setResumeUrl(v?.resumeUrl ?? '');
          setTimezone(v?.timezone ?? '');
          setDeskStatus(v?.deskStatus ?? '');
        }
        setLoaded(true);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const save = async () => {
    setBusy(true);
    setSaved(false);
    setError('');
    const { error: err } = await supabase.from('site_settings').upsert({
      key: 'contact',
      value: { location, resumeUrl, timezone, deskStatus },
      updated_at: new Date().toISOString(),
    });
    if (err) setError(err.message);
    else setSaved(true);
    setBusy(false);
  };

  return (
    <div className="rounded-2xl glass-card p-5">
      <div className="mb-4 flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-gradient-to-br from-[#4F8BFF]/25 to-[#8A5CFF]/15">
          <MapPin size={16} className="text-[#7FE7FF]" />
        </div>
        <div>
          <h2 className="text-lg font-semibold">Location &amp; Resume</h2>
          <p className="text-xs text-white/40">
            Location shown in Contact; resume URL used by Hero and Footer download links.
          </p>
        </div>
      </div>
      <ErrorBanner message={error} />
      {!loaded ? (
        <Loader2 size={18} className="animate-spin text-[#7FE7FF]" />
      ) : (
        <div className="space-y-3">
          <div className="grid gap-3 sm:grid-cols-2">
            <Field
              label="Location text"
              value={location}
              onChange={setLocation}
              placeholder="Toronto, Canada"
            />
            <Field
              label="Resume PDF URL"
              value={resumeUrl}
              onChange={setResumeUrl}
              placeholder="/maya-chen-resume.pdf or https://..."
            />
            <Field
              label="IANA Timezone (live hero clock)"
              value={timezone}
              onChange={setTimezone}
              placeholder="America/Toronto"
            />
            <Field
              label="Desk status (hero & contact)"
              value={deskStatus}
              onChange={setDeskStatus}
              placeholder="Building design tooling"
            />
          </div>
          <Btn variant="primary" onClick={save} disabled={busy}>
            {busy ? <Loader2 size={12} className="animate-spin" /> : null}
            {saved ? 'Saved' : 'Save'}
          </Btn>
        </div>
      )}
    </div>
  );
}

export function WritingManager() {
  const [posts, setPosts] = useState<WritingPostItem[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    supabase
      .from('site_settings')
      .select('value')
      .eq('key', 'writing')
      .maybeSingle()
      .then(({ data, error: err }) => {
        if (cancelled) return;
        if (err) setError(err.message);
        else {
          const v = data?.value as { posts?: WritingPostItem[] } | null;
          setPosts(Array.isArray(v?.posts) ? v.posts : []);
        }
        setLoaded(true);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const save = async (next: WritingPostItem[]) => {
    setBusy(true);
    setSaved(false);
    setError('');
    const { error: err } = await supabase.from('site_settings').upsert({
      key: 'writing',
      value: { posts: next },
      updated_at: new Date().toISOString(),
    });
    if (err) setError(err.message);
    else setSaved(true);
    setBusy(false);
  };

  const addPost = () => {
    setPosts((p) => [
      ...p,
      {
        id: `post-${Date.now()}`,
        cat: 'Engineering',
        date: '2026',
        read: '5 min',
        title: '',
        text: '',
        body: '',
        url: '',
      },
    ]);
  };

  const updatePost = (id: string, patch: Partial<WritingPostItem>) => {
    setPosts((p) => p.map((item) => (item.id === id ? { ...item, ...patch } : item)));
  };

  const removePost = (id: string) => {
    setPosts((p) => p.filter((item) => item.id !== id));
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-gradient-to-br from-[#4F8BFF]/25 to-[#8A5CFF]/15">
            <BookOpen size={18} className="text-[#7FE7FF]" />
          </div>
          <div>
            <h2 className="text-lg font-semibold">Writing &amp; Process</h2>
            <p className="text-xs text-white/40">
              Manage Notes from the desk articles (empty hides the Writing section).
            </p>
          </div>
        </div>
        <div className="flex gap-2">
          <Btn onClick={addPost}>
            <Plus size={13} />
            Add article
          </Btn>
          <Btn variant="primary" onClick={() => save(posts)} disabled={busy}>
            {busy ? <Loader2 size={12} className="animate-spin" /> : null}
            {saved ? 'Saved' : 'Save articles'}
          </Btn>
        </div>
      </div>

      <ErrorBanner message={error} />

      {!loaded ? (
        <Loader2 size={20} className="animate-spin text-[#7FE7FF]" />
      ) : posts.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-white/10 px-4 py-8 text-center text-sm text-white/40">
          No articles yet. Click &ldquo;Add article&rdquo; to publish your first note.
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          {posts.map((post) => (
            <div key={post.id} className="rounded-2xl glass-card p-4 space-y-3">
              <div className="grid gap-3 sm:grid-cols-3">
                <Field
                  label="Category"
                  value={post.cat}
                  onChange={(v) => updatePost(post.id, { cat: v })}
                  placeholder="Design Systems"
                />
                <Field
                  label="Date"
                  value={post.date}
                  onChange={(v) => updatePost(post.id, { date: v })}
                  placeholder="Mar 2025"
                />
                <Field
                  label="Read time"
                  value={post.read}
                  onChange={(v) => updatePost(post.id, { read: v })}
                  placeholder="6 min"
                />
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <Field
                  label="Title"
                  value={post.title}
                  onChange={(v) => updatePost(post.id, { title: v })}
                  placeholder="Article title"
                />
                <Field
                  label="External URL (optional)"
                  value={post.url ?? ''}
                  onChange={(v) => updatePost(post.id, { url: v })}
                  placeholder="https://..."
                />
              </div>
              <TextArea
                label="Summary"
                rows={2}
                value={post.text}
                onChange={(v) => updatePost(post.id, { text: v })}
                placeholder="Short summary..."
              />
              <TextArea
                label="Full article body (optional, opens in-site reader when External URL is blank)"
                rows={5}
                value={post.body ?? ''}
                onChange={(v) => updatePost(post.id, { body: v })}
                placeholder="Write paragraphs separated by blank lines. Use ## Heading for subheadings and > Quote for callouts."
              />
              <div className="flex justify-end">
                <Btn variant="danger" onClick={() => removePost(post.id)}>
                  <Trash2 size={12} />
                  Remove
                </Btn>
              </div>
            </div>
          ))}
        </div>
      )}

      <ProcessEditor />
    </div>
  );
}

function ProcessEditor() {
  const [steps, setSteps] = useState<ProcessStepItem[]>(DEFAULT_PROCESS_STEPS);
  const [loaded, setLoaded] = useState(false);
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    supabase
      .from('site_settings')
      .select('value')
      .eq('key', 'process')
      .maybeSingle()
      .then(({ data, error: err }) => {
        if (cancelled) return;
        if (err) setError(err.message);
        else {
          const v = data?.value as { steps?: ProcessStepItem[] } | null;
          if (Array.isArray(v?.steps) && v.steps.length > 0) {
            setSteps(v.steps);
          }
        }
        setLoaded(true);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const save = async () => {
    setBusy(true);
    setSaved(false);
    setError('');
    const { error: err } = await supabase.from('site_settings').upsert({
      key: 'process',
      value: { steps },
      updated_at: new Date().toISOString(),
    });
    if (err) setError(err.message);
    else setSaved(true);
    setBusy(false);
  };

  return (
    <div className="rounded-2xl glass-card p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-gradient-to-br from-[#4F8BFF]/25 to-[#8A5CFF]/15">
            <Layers size={16} className="text-[#7FE7FF]" />
          </div>
          <div>
            <h2 className="text-lg font-semibold">Process steps</h2>
            <p className="text-xs text-white/40">
              4 steps shown in &ldquo;How I work&rdquo;.
            </p>
          </div>
        </div>
        <Btn variant="primary" onClick={save} disabled={busy || !loaded}>
          {busy ? <Loader2 size={12} className="animate-spin" /> : null}
          {saved ? 'Saved' : 'Save steps'}
        </Btn>
      </div>
      <ErrorBanner message={error} />
      <div className="grid gap-4 sm:grid-cols-2">
        {steps.map((step, i) => (
          <div key={i} className="rounded-xl border border-white/10 bg-white/[0.02] p-3 space-y-2.5">
            <Field
              label={`Step 0${i + 1} title`}
              value={step.title}
              onChange={(v) =>
                setSteps((s) => s.map((item, idx) => (idx === i ? { ...item, title: v } : item)))
              }
            />
            <TextArea
              label="Description"
              rows={2}
              value={step.text}
              onChange={(v) =>
                setSteps((s) => s.map((item, idx) => (idx === i ? { ...item, text: v } : item)))
              }
            />
            <Field
              label="Deliverable footer"
              value={step.out}
              onChange={(v) =>
                setSteps((s) => s.map((item, idx) => (idx === i ? { ...item, out: v } : item)))
              }
            />
          </div>
        ))}
      </div>
    </div>
  );
}
