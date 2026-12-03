import { type CSSProperties, type FormEvent, useMemo, useState } from 'react';
import { useContent } from '@/components/providers/content-provider';
import { supabase, supabaseConfigured } from '@/lib/supabase';
import { resolveTechIcon } from '@/lib/tech-icons';
import type { TechItem } from '@/lib/content-types';

type IconName =
  | 'arrow'
  | 'external'
  | 'github'
  | 'linkedin'
  | 'mail'
  | 'menu'
  | 'spark'
  | 'twitter'
  | 'x';

function Icon({ name, size = 20 }: { name: IconName; size?: number }) {
  const paths: Record<IconName, React.ReactNode> = {
    arrow: (
      <>
        <path d="M5 12h14" />
        <path d="m13 6 6 6-6 6" />
      </>
    ),
    external: (
      <>
        <path d="M15 3h6v6" />
        <path d="m10 14 11-11" />
        <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
      </>
    ),
    github: (
      <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3.3-.4 6.8-1.6 6.8-7A5.4 5.4 0 0 0 19.4 4 5 5 0 0 0 19.3.5S18.2.1 15 1.8a13.4 13.4 0 0 0-7 0C4.8.1 3.7.5 3.7.5A5 5 0 0 0 3.6 4a5.4 5.4 0 0 0-1.4 3.7c0 5.4 3.5 6.6 6.8 7A4.8 4.8 0 0 0 8 18v4" />
    ),
    linkedin: (
      <>
        <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-4 0v7h-4v-7a6 6 0 0 1 6-6Z" />
        <path d="M2 9h4v12H2z" />
        <path d="M4 6a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z" />
      </>
    ),
    mail: (
      <>
        <rect width="20" height="16" x="2" y="4" rx="2" />
        <path d="m22 7-10 6L2 7" />
      </>
    ),
    menu: (
      <>
        <path d="M4 7h16" />
        <path d="M4 12h16" />
        <path d="M4 17h16" />
      </>
    ),
    spark: (
      <path d="m12 3-1.2 4.1a5.3 5.3 0 0 1-3.7 3.7L3 12l4.1 1.2a5.3 5.3 0 0 1 3.7 3.7L12 21l1.2-4.1a5.3 5.3 0 0 1 3.7-3.7L21 12l-4.1-1.2a5.3 5.3 0 0 1-3.7-3.7L12 3Z" />
    ),
    twitter: (
      <path d="M22 4s-.7 2.1-2 3.4c1.6 10-9.4 17.3-18 11.6 2.2.1 4.4-.6 6-2C3 15.5.5 9.6 3 5c2.2 2.6 5.6 4.1 9 4-.9-4.2 4-6.6 7-3.8 1.1 0 3-1.2 3-1.2z" />
    ),
    x: (
      <>
        <path d="m18 6-12 12" />
        <path d="m6 6 12 12" />
      </>
    ),
  };

  return (
    <svg
      aria-hidden="true"
      fill="none"
      height={size}
      viewBox="0 0 24 24"
      width={size}
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.8"
    >
      {paths[name]}
    </svg>
  );
}

function TechBadgeIcon({ tech }: { tech: TechItem }) {
  const [imgFailed, setImgFailed] = useState(false);
  const resolved = resolveTechIcon(tech);

  if (resolved?.kind === 'svg') {
    return (
      <svg viewBox="0 0 24 24" width="28" height="28" aria-hidden="true">
        <path d={resolved.path} fill="currentColor" />
      </svg>
    );
  }

  if (resolved?.kind === 'url' && !imgFailed) {
    return (
      <img
        src={resolved.url}
        alt=""
        width={28}
        height={28}
        onError={() => setImgFailed(true)}
        className="h-7 w-7 object-contain"
      />
    );
  }

  return (
    <span className="marquee-letter" aria-hidden="true">
      {tech.name.trim().charAt(0).toUpperCase() || '?'}
    </span>
  );
}

function initialsOf(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('');
}

function fillMarqueeRow(items: TechItem[]): TechItem[] {
  if (items.length === 0) return [];
  const out: TechItem[] = [];
  while (out.length < 8) {
    out.push(...items);
  }
  return out;
}

const SOCIAL_ICON: Record<string, IconName> = {
  mail: 'mail',
  github: 'github',
  linkedin: 'linkedin',
  twitter: 'twitter',
};

function renderProjectVisual(image: string) {
  if (image === 'preview:atlas') {
    return (
      <div className="atlas-ui" aria-hidden="true">
        <div className="atlas-map">
          <span className="map-line line-one" />
          <span className="map-line line-two" />
          <span className="map-dot dot-one" />
          <span className="map-dot dot-two" />
          <span className="map-dot dot-three" />
        </div>
        <div className="atlas-card">
          <span className="visual-kicker">UP NEXT</span>
          <strong>Fushimi Inari</strong>
          <span>Kyoto · 9:30 AM</span>
        </div>
      </div>
    );
  }
  if (image === 'preview:relay') {
    return (
      <div className="relay-ui" aria-hidden="true">
        <div className="relay-sidebar">
          <span className="relay-logo">R</span>
          <span />
          <span />
          <span />
        </div>
        <div className="relay-content">
          <div className="relay-topline">
            <span>Weekly pulse</span>
            <i />
          </div>
          <div className="relay-stats">
            <strong>82%</strong>
            <span>Projects on track</span>
          </div>
          <div className="relay-chart">
            {[38, 52, 44, 68, 58, 79, 88].map((height, idx) => (
              <i key={idx} style={{ height: `${height}%` }} />
            ))}
          </div>
        </div>
      </div>
    );
  }
  if (image === 'preview:tide') {
    return (
      <div className="tide-ui" aria-hidden="true">
        <div className="tide-phone">
          <span className="tide-notch" />
          <div className="tide-screen">
            <span className="visual-kicker">DEEP FOCUS</span>
            <strong>24:18</strong>
            <div className="tide-button">Pause</div>
          </div>
        </div>
        <span className="tide-orbit orbit-one" />
        <span className="tide-orbit orbit-two" />
      </div>
    );
  }
  return null;
}

export function Portfolio() {
  const {
    techs,
    skills,
    projects,
    experience,
    testimonials,
    aboutPillars,
    contactLinks,
    settings,
  } = useContent();

  const [menuOpen, setMenuOpen] = useState(false);

  // Contact form state
  const [contactForm, setContactForm] = useState({
    name: '',
    email: '',
    message: '',
  });
  const [contactStatus, setContactStatus] = useState<
    'idle' | 'sending' | 'sent' | 'error'
  >('idle');
  const [contactFeedback, setContactFeedback] = useState('');

  // Testimonial submission form state
  const [testimonyOpen, setTestimonyOpen] = useState(false);
  const [testimonyForm, setTestimonyForm] = useState({
    name: '',
    role: '',
    quote: '',
  });
  const [testimonyStatus, setTestimonyStatus] = useState<
    'idle' | 'sending' | 'sent' | 'error'
  >('idle');
  const [testimonyError, setTestimonyError] = useState('');

  const hasProjects = projects.length > 0;
  const hasTechs = techs.length > 0;
  const hasEducation = experience.length > 0;

  const stackRows = useMemo(() => {
    if (techs.length === 0) return [];
    if (techs.length <= 3) return [fillMarqueeRow(techs)];
    const mid = Math.ceil(techs.length / 2);
    return [
      fillMarqueeRow(techs.slice(0, mid)),
      fillMarqueeRow(techs.slice(mid)),
    ];
  }, [techs]);

  const mailLink = contactLinks.find((l) => l.icon === 'mail');
  const heroEmailHref = mailLink?.href || 'mailto:hello@mayachen.dev';
  const heroEmailText = mailLink?.value || 'hello@mayachen.dev';

  // Sequential 01..0N labels across whichever sections are currently visible
  let sectionCounter = 0;
  const nextSectionNum = () => String(++sectionCounter).padStart(2, '0');
  const aboutNum = nextSectionNum();
  const workNum = hasProjects ? nextSectionNum() : '';
  const stackNum = hasTechs ? nextSectionNum() : '';
  const educationNum = hasEducation ? nextSectionNum() : '';
  const testimonialsNum = nextSectionNum();
  const contactNum = nextSectionNum();

  const closeMenu = () => setMenuOpen(false);

  const handleContactSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const name = contactForm.name.trim();
    const email = contactForm.email.trim();
    const message = contactForm.message.trim();
    if (!name || !email || !message) return;

    if (!supabaseConfigured) {
      setContactStatus('error');
      setContactFeedback('Contact submissions are unavailable right now.');
      return;
    }

    setContactStatus('sending');
    setContactFeedback('');
    try {
      const { error } = await supabase
        .from('messages')
        .insert({ name, email, message });
      if (error) throw error;
      setContactStatus('sent');
      setContactFeedback(
        'Thanks — your note is ready for the next conversation.'
      );
      setContactForm({ name: '', email: '', message: '' });
      window.setTimeout(() => setContactStatus('idle'), 5000);
    } catch {
      setContactStatus('error');
      setContactFeedback('Could not send right now. Please try again shortly.');
    }
  };

  const handleTestimonySubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const name = testimonyForm.name.trim();
    const role = testimonyForm.role.trim();
    const quote = testimonyForm.quote.trim();
    if (!name || !quote) return;

    if (!supabaseConfigured) {
      setTestimonyStatus('error');
      setTestimonyError('Submissions are currently unavailable.');
      return;
    }

    setTestimonyStatus('sending');
    setTestimonyError('');
    try {
      const { error } = await supabase.from('testimonials').insert({
        name,
        role,
        quote,
        approved: false,
      });
      if (error) throw error;
      setTestimonyStatus('sent');
      setTestimonyForm({ name: '', role: '', quote: '' });
    } catch {
      setTestimonyStatus('error');
      setTestimonyError('Could not submit right now. Please try again later.');
    }
  };

  return (
    <div className="site-shell">
      <header className="site-header">
        <a className="brand" href="#top" aria-label="Maya Chen, home">
          MC<span>.</span>
        </a>
        <nav
          className={menuOpen ? 'nav-links open' : 'nav-links'}
          aria-label="Main navigation"
        >
          <a href="#about" onClick={closeMenu}>
            About
          </a>
          {hasProjects && (
            <a href="#work" onClick={closeMenu}>
              Work
            </a>
          )}
          {hasTechs && (
            <a href="#stack" onClick={closeMenu}>
              Stack
            </a>
          )}
          {hasEducation && (
            <a href="#education" onClick={closeMenu}>
              Education
            </a>
          )}
          <a href="#contact" onClick={closeMenu}>
            Contact
          </a>
          <a className="nav-resume" href="#contact" onClick={closeMenu}>
            Let&apos;s talk <Icon name="arrow" size={16} />
          </a>
        </nav>
        <button
          className="menu-button"
          type="button"
          aria-expanded={menuOpen}
          aria-label={menuOpen ? 'Close menu' : 'Open menu'}
          onClick={() => setMenuOpen((value) => !value)}
        >
          <Icon name={menuOpen ? 'x' : 'menu'} />
        </button>
      </header>

      <main>
        <section className="hero section-pad" id="top">
          <div className="hero-copy">
            <div className="eyebrow">
              <span className="status-dot" />
              Available for select projects
            </div>
            <h1>
              I design and build <em>thoughtful</em> digital experiences.
            </h1>
            <p className="hero-intro">
              I&apos;m Maya, a creative developer based in Toronto. I turn
              complex ideas into useful, memorable products.
            </p>
            <div className="hero-actions">
              <a
                className="button button-primary"
                href={hasProjects ? '#work' : '#contact'}
              >
                {hasProjects ? 'Explore my work' : 'Get in touch'}{' '}
                <Icon name="arrow" />
              </a>
              <a className="text-link" href={heroEmailHref}>
                {heroEmailText}
              </a>
            </div>
          </div>

          <div className="hero-art" aria-label="Abstract code illustration">
            <span className="art-orbit art-orbit-one" />
            <span className="art-orbit art-orbit-two" />
            <div className="code-card">
              <div className="code-card-top">
                <div className="window-dots">
                  <span />
                  <span />
                  <span />
                </div>
                <span>create.ts</span>
              </div>
              <div className="code-lines">
                <p>
                  <span className="c-purple">const</span>{' '}
                  <span className="c-blue">idea</span> = {'{'}
                </p>
                <p className="indent">
                  purpose: <span className="c-green">&apos;clear&apos;</span>,
                </p>
                <p className="indent">
                  details:{' '}
                  <span className="c-green">&apos;considered&apos;</span>,
                </p>
                <p className="indent">
                  people: <span className="c-purple">true</span>
                </p>
                <p>{'}'}</p>
                <p className="code-gap">
                  <span className="c-purple">return</span>{' '}
                  <span className="c-blue">build</span>(idea)
                </p>
              </div>
              <span className="code-badge">
                <Icon name="spark" size={15} /> Made with intent
              </span>
            </div>
            <span className="floating-tag tag-react">React</span>
            <span className="floating-tag tag-ux">UX minded</span>
          </div>

          <a
            className="scroll-cue"
            href="#about"
            aria-label="Scroll to about section"
          >
            <span>SCROLL</span>
            <i />
          </a>
        </section>

        <section className="about section-pad" id="about">
          <div className="section-label">
            <span>{aboutNum}</span>
            About me
          </div>
          <div className="about-grid">
            <h2>
              Equal parts <em>designer</em> and developer.
            </h2>
            <div className="about-copy">
              {aboutPillars.length > 0 ? (
                aboutPillars.map((pillar, index) => (
                  <p key={pillar.id} className={index === 0 ? 'lead' : undefined}>
                    {pillar.body}
                  </p>
                ))
              ) : (
                <>
                  <p className="lead">
                    I care about the space where design, technology, and human
                    behavior overlap.
                  </p>
                  <p>
                    For the past 7 years, I&apos;ve helped startups and product
                    teams ship digital experiences that feel simple, perform
                    beautifully, and make a real difference. I&apos;m happiest
                    moving between Figma and code, shaping both the idea and the
                    details.
                  </p>
                  <p>
                    When I&apos;m not at my desk, you&apos;ll find me collecting
                    print magazines, cycling around the city, or trying to
                    perfect homemade noodles.
                  </p>
                </>
              )}
            </div>
          </div>
          {skills.length > 0 && (
            <div className="skill-row">
              {skills.map((skill) => (
                <span key={skill.id}>{skill.name}</span>
              ))}
            </div>
          )}
        </section>

        {hasProjects && (
          <section className="work section-pad" id="work">
            <div className="work-heading">
              <div>
                <div className="section-label">
                  <span>{workNum}</span>
                  Selected work
                </div>
                <h2>Projects with purpose.</h2>
              </div>
              <p>
                A selection of products I&apos;ve designed and built, from first
                sketch to final commit.
              </p>
            </div>
            <div className="project-list">
              {projects.map((project, index) => {
                const num = String(index + 1).padStart(2, '0');
                return (
                  <article
                    className="project"
                    key={project.id}
                    style={{ '--stack': index } as CSSProperties}
                  >
                    <div className={`project-visual tone-${index % 3}`}>
                      {renderProjectVisual(project.image) ??
                        (project.image ? (
                          <div className="project-photo-frame">
                            <img src={project.image} alt={project.title} />
                          </div>
                        ) : (
                          <div
                            className={`project-fallback-card ${
                              index % 2 ? 'alt' : ''
                            }`}
                            aria-hidden="true"
                          >
                            <span className="visual-kicker">PROJECT {num}</span>
                            <span className="project-fallback-title">
                              {project.title}
                            </span>
                            <span className="visual-kicker">
                              {project.tech.slice(0, 3).join(' · ') ||
                                'CASE STUDY'}
                            </span>
                          </div>
                        ))}
                    </div>
                    <div className="project-info">
                      <span className="project-number">{num}</span>
                      <h3>{project.title}</h3>
                      <p>{project.description}</p>
                      {project.tech.length > 0 && (
                        <div className="project-tags">
                          {project.tech.map((tag) => (
                            <span key={tag}>{tag}</span>
                          ))}
                        </div>
                      )}
                      {(project.url || project.github_url) && (
                        <div className="project-links">
                          {project.url && (
                            <a
                              href={project.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              aria-label={`View ${project.title}`}
                            >
                              View case study <Icon name="external" size={18} />
                            </a>
                          )}
                          {project.github_url && (
                            <a
                              href={project.github_url}
                              target="_blank"
                              rel="noopener noreferrer"
                              aria-label={`View ${project.title} source on GitHub`}
                            >
                              GitHub <Icon name="external" size={18} />
                            </a>
                          )}
                        </div>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        )}

        {hasTechs && (
          <section className="stack section-pad" id="stack">
            <div className="section-label">
              <span>{stackNum}</span>
              Tech stack
            </div>
            <h2>
              Tools I <em>reach for</em>.
            </h2>
            <div className="marquee-wrap">
              {stackRows.map((row, r) => (
                <div
                  className={r % 2 ? 'marquee reverse' : 'marquee'}
                  key={r}
                  aria-hidden={r > 0 ? true : undefined}
                >
                  {[0, 1].map((copy) => (
                    <ul
                      className="marquee-track"
                      key={copy}
                      aria-hidden={copy ? true : undefined}
                    >
                      {row.map((tech, idx) => {
                        const resolved = resolveTechIcon(tech);
                        const brandColor =
                          resolved?.kind === 'svg'
                            ? `#${resolved.hex}`
                            : '#264d39';
                        return (
                          <li
                            key={`${tech.id}-${idx}`}
                            style={{ '--brand': brandColor } as CSSProperties}
                          >
                            <TechBadgeIcon tech={tech} />
                            <span>{tech.name}</span>
                          </li>
                        );
                      })}
                    </ul>
                  ))}
                </div>
              ))}
            </div>
          </section>
        )}

        {hasEducation && (
          <section className="education section-pad" id="education">
            <div className="section-label">
              <span>{educationNum}</span>
              Education
            </div>
            <h2>
              Always <em>learning</em>.
            </h2>
            <ol className="edu-list">
              {experience.map((item) => (
                <li key={item.id}>
                  <span className="edu-years">{item.period}</span>
                  <div>
                    <h3>{item.company || item.role}</h3>
                    {item.company && (
                      <p className="edu-degree">{item.role}</p>
                    )}
                  </div>
                  <p className="edu-note">{item.description}</p>
                </li>
              ))}
            </ol>
          </section>
        )}

        <section
          className="testimonials section-pad"
          aria-labelledby="testimonials-title"
        >
          <div className="section-label">
            <span>{testimonialsNum}</span>
            Kind words
          </div>
          <h2 id="testimonials-title">
            What people <em>say</em>.
          </h2>

          {testimonials.length > 0 && (
            <div className="quote-grid">
              {testimonials.map((t) => (
                <figure key={t.id}>
                  <blockquote>{t.quote}</blockquote>
                  <figcaption>
                    <span className="avatar" aria-hidden="true">
                      {initialsOf(t.name)}
                    </span>
                    <span>
                      <strong>{t.name}</strong>
                      {t.role}
                    </span>
                  </figcaption>
                </figure>
              ))}
            </div>
          )}

          <div className="quote-cta">
            <p>Worked with me?</p>
            <button
              type="button"
              className="button button-primary"
              onClick={() => {
                setTestimonyOpen((open) => !open);
                setTestimonyStatus('idle');
                setTestimonyError('');
              }}
            >
              Leave a testimony
              <Icon name="arrow" size={16} />
            </button>
          </div>

          {testimonyOpen && (
            <div className="testimony-panel">
              <div className="testimony-panel-head">
                <div>
                  <h3>Leave a testimony</h3>
                  <p className="testimony-panel-sub">
                    Submitted testimonials are reviewed before appearing on the
                    site.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setTestimonyOpen(false)}
                  aria-label="Close testimonial form"
                  className="text-link"
                >
                  Close
                </button>
              </div>

              {testimonyStatus === 'sent' ? (
                <div className="testimony-status">
                  Thank you for sharing! Your testimonial has been submitted and
                  will appear once approved.
                </div>
              ) : (
                <form className="testimony-form" onSubmit={handleTestimonySubmit}>
                  <div className="testimony-fields">
                    <label>
                      Your name *
                      <input
                        type="text"
                        required
                        maxLength={100}
                        placeholder="Jane Doe"
                        value={testimonyForm.name}
                        onChange={(e) =>
                          setTestimonyForm((f) => ({
                            ...f,
                            name: e.target.value,
                          }))
                        }
                      />
                    </label>
                    <label>
                      Role &amp; company
                      <input
                        type="text"
                        maxLength={120}
                        placeholder="Senior Engineer, Acme Corp"
                        value={testimonyForm.role}
                        onChange={(e) =>
                          setTestimonyForm((f) => ({
                            ...f,
                            role: e.target.value,
                          }))
                        }
                      />
                    </label>
                  </div>
                  <label>
                    Your testimonial *
                    <textarea
                      required
                      rows={4}
                      maxLength={800}
                      placeholder="Share what it was like working together..."
                      value={testimonyForm.quote}
                      onChange={(e) =>
                        setTestimonyForm((f) => ({
                          ...f,
                          quote: e.target.value,
                        }))
                      }
                    />
                  </label>
                  {testimonyStatus === 'error' && testimonyError && (
                    <div className="testimony-error">{testimonyError}</div>
                  )}
                  <div className="testimony-form-actions">
                    <button
                      type="button"
                      className="button button-ghost-dark"
                      onClick={() => setTestimonyOpen(false)}
                      disabled={testimonyStatus === 'sending'}
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="button button-primary"
                      disabled={testimonyStatus === 'sending'}
                    >
                      {testimonyStatus === 'sending'
                        ? 'Submitting...'
                        : 'Submit testimony'}
                      <Icon name="arrow" size={16} />
                    </button>
                  </div>
                </form>
              )}
            </div>
          )}
        </section>

        <section className="contact section-pad" id="contact">
          <div className="contact-intro">
            <div className="section-label light">
              <span>{contactNum}</span>
              Get in touch
            </div>
            <h2>
              Have a good idea? <em>Let&apos;s make it real.</em>
            </h2>
            <p>
              I&apos;m always interested in thoughtful products, ambitious
              teams, and problems worth solving.
            </p>
            {settings.location && (
              <p className="contact-location">{settings.location}</p>
            )}
            {contactLinks.length > 0 && (
              <div className="social-links">
                {contactLinks.map((link) => {
                  const iconName = SOCIAL_ICON[link.icon] ?? 'mail';
                  return (
                    <a
                      key={link.id}
                      href={link.href}
                      aria-label={link.label}
                      target={
                        link.href.startsWith('http') ? '_blank' : undefined
                      }
                      rel={
                        link.href.startsWith('http')
                          ? 'noopener noreferrer'
                          : undefined
                      }
                    >
                      <Icon name={iconName} />
                    </a>
                  );
                })}
              </div>
            )}
          </div>

          <form className="contact-form" onSubmit={handleContactSubmit}>
            <label>
              Your name
              <input
                name="name"
                type="text"
                placeholder="Jane Smith"
                required
                value={contactForm.name}
                onChange={(e) =>
                  setContactForm((f) => ({ ...f, name: e.target.value }))
                }
              />
            </label>
            <label>
              Email address
              <input
                name="email"
                type="email"
                placeholder="jane@company.com"
                required
                value={contactForm.email}
                onChange={(e) =>
                  setContactForm((f) => ({ ...f, email: e.target.value }))
                }
              />
            </label>
            <label>
              Tell me about your project
              <textarea
                name="message"
                placeholder="A little about what you're building, your timeline, and how I can help..."
                rows={5}
                required
                value={contactForm.message}
                onChange={(e) =>
                  setContactForm((f) => ({ ...f, message: e.target.value }))
                }
              />
            </label>
            <button
              className="button button-light"
              type="submit"
              disabled={contactStatus === 'sending'}
            >
              {contactStatus === 'sending' ? 'Sending...' : 'Send message'}{' '}
              <Icon name="arrow" />
            </button>
            <p
              className={`form-note ${
                contactStatus === 'sent' || contactStatus === 'error'
                  ? 'visible'
                  : ''
              } ${contactStatus === 'error' ? 'error' : ''}`}
              aria-live="polite"
            >
              {contactFeedback}
            </p>
          </form>
        </section>
      </main>

      <footer className="site-footer">
        <a className="brand footer-brand" href="#top" aria-label="Back to top">
          MC<span>.</span>
        </a>
        <p>Designed and built with care in Toronto.</p>
        <p>© {new Date().getFullYear()} Maya Chen</p>
      </footer>
    </div>
  );
}
