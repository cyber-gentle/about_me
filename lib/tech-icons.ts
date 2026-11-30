import type { TechItem } from '@/lib/content-types';

/**
 * Resolves a technology's brand icon URL.
 *
 * Order of precedence:
 *  1. An explicit `icon` set from the admin dashboard: a full URL (any
 *     icon CDN) or a Simple Icons slug (simpleicons.org).
 *  2. A built-in name lookup matching common spellings.
 *  3. null - the UI falls back to a letter badge.
 *
 * Simple Icons hosts most logos; AWS, VS Code and gRPC were removed from
 * it for trademark reasons, so those come from the Devicon CDN instead.
 * Dark brand colors are overridden with the site's off-white so logos
 * stay visible on the dark glass background.
 */

const SIMPLE_ICONS = 'https://cdn.simpleicons.org';
const DEVICON = 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons';

const LIGHT = 'E2E5EF';

type IconSource = { si: string; color?: string } | { url: string };

const NAME_TO_ICON: [RegExp, IconSource][] = [
  [/^go\b|golang/, { si: 'go' }],
  [/python/, { si: 'python' }],
  [/typescript/, { si: 'typescript' }],
  [/javascript|\bjs\b/, { si: 'javascript' }],
  [/^html\b/, { si: 'html5' }],
  [/^css\b/, { si: 'css' }],
  [/^git\b/, { si: 'git' }],
  [/github/, { si: 'github', color: LIGHT }],
  [/docker/, { si: 'docker' }],
  [/\blinux\b/, { si: 'linux' }],
  [/mysql/, { si: 'mysql' }],
  [/postgres|\bpg\b/, { si: 'postgresql' }],
  [/redis/, { si: 'redis' }],
  [/mongo/, { si: 'mongodb' }],
  [/kubernetes|k8s/, { si: 'kubernetes' }],
  [/\baws\b|amazon web/, { url: `${DEVICON}/amazonwebservices/amazonwebservices-original.svg` }],
  [/next\.?js/, { si: 'nextdotjs', color: LIGHT }],
  [/node\.?js/, { si: 'nodedotjs' }],
  [/react/, { si: 'react' }],
  [/supabase/, { si: 'supabase' }],
  [/tailwind/, { si: 'tailwindcss' }],
  [/framer/, { si: 'framer' }],
  [/\bgrpc\b/, { url: `${DEVICON}/grpc/grpc-original.svg` }],
  [/nginx/, { si: 'nginx' }],
  [/express\.?js|\bexpress\b/, { si: 'express', color: LIGHT }],
  [/fastapi/, { si: 'fastapi' }],
  [/django/, { si: 'django' }],
  [/flask/, { si: 'flask' }],
  [/graphql/, { si: 'graphql' }],
  [/kafka/, { si: 'apachekafka' }],
  [/rabbitmq/, { si: 'rabbitmq' }],
  [/\bbash\b|shell/, { si: 'gnubash' }],
  [/vs ?code|visual studio code/, { url: `${DEVICON}/vscode/vscode-original.svg` }],
  [/postman/, { si: 'postman' }],
  [/prisma/, { si: 'prisma', color: LIGHT }],
  [/\bvercel\b/, { si: 'vercel', color: LIGHT }],
  [/cloudflare/, { si: 'cloudflare' }],
  [/firebase/, { si: 'firebase' }],
  [/^c\+\+/, { si: 'cplusplus' }],
  [/\bc#/, { si: 'csharp' }],
  [/\bc\b/, { si: 'c' }],
  [/\brust\b/, { si: 'rust' }],
  [/\bjava\b(?!script)/, { si: 'openjdk' }],
  [/\bphp\b/, { si: 'php' }],
  [/\blaravel\b/, { si: 'laravel' }],
  [/\bsqlite\b/, { si: 'sqlite' }],
];

export function techIconUrl(tech: Pick<TechItem, 'name' | 'icon'>): string | null {
  const explicit = tech.icon?.trim();
  if (explicit) {
    // Full URLs are used verbatim so any icon CDN works; otherwise the
    // value is treated as a Simple Icons slug.
    return /^https?:\/\//.test(explicit)
      ? explicit
      : `${SIMPLE_ICONS}/${explicit.toLowerCase()}`;
  }
  const name = tech.name.trim().toLowerCase();
  if (!name) return null;
  for (const [pattern, icon] of NAME_TO_ICON) {
    if (pattern.test(name)) {
      return 'url' in icon ? icon.url : `${SIMPLE_ICONS}/${icon.si}${icon.color ? `/${icon.color}` : ''}`;
    }
  }
  return null;
}
