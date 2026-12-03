import type { SimpleIcon } from 'simple-icons';
import {
  siApachekafka,
  siC,
  siCloudflare,
  siCplusplus,
  siCss,
  siDjango,
  siDocker,
  siExpress,
  siFastapi,
  siFigma,
  siFirebase,
  siFlask,
  siFramer,
  siGit,
  siGithub,
  siGnubash,
  siGo,
  siGraphql,
  siHtml5,
  siJavascript,
  siKubernetes,
  siLaravel,
  siLinux,
  siMongodb,
  siMysql,
  siNextdotjs,
  siNginx,
  siNodedotjs,
  siOpenjdk,
  siPhp,
  siPostgresql,
  siPostman,
  siPrisma,
  siPython,
  siRabbitmq,
  siReact,
  siRedis,
  siRust,
  siSqlite,
  siStorybook,
  siSupabase,
  siTailwindcss,
  siThreedotjs,
  siTypescript,
  siVercel,
  siVite,
} from 'simple-icons';
import type { TechItem } from '@/lib/content-types';

const SIMPLE_ICONS = 'https://cdn.simpleicons.org';
const DEVICON = 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons';

const LOCAL_ICONS: SimpleIcon[] = [
  siGo,
  siPython,
  siTypescript,
  siJavascript,
  siHtml5,
  siCss,
  siGit,
  siGithub,
  siDocker,
  siLinux,
  siMysql,
  siPostgresql,
  siRedis,
  siMongodb,
  siKubernetes,
  siNextdotjs,
  siNodedotjs,
  siReact,
  siSupabase,
  siTailwindcss,
  siFramer,
  siNginx,
  siExpress,
  siFastapi,
  siDjango,
  siFlask,
  siGraphql,
  siApachekafka,
  siRabbitmq,
  siGnubash,
  siPostman,
  siPrisma,
  siVercel,
  siCloudflare,
  siFirebase,
  siCplusplus,
  siC,
  siRust,
  siOpenjdk,
  siPhp,
  siLaravel,
  siSqlite,
  siFigma,
  siStorybook,
  siThreedotjs,
  siVite,
];

const BY_SLUG = new Map(LOCAL_ICONS.map((icon) => [icon.slug, icon]));

type IconSource = { si: string } | { url: string };

const NAME_TO_ICON: [RegExp, IconSource][] = [
  [/^go\b|golang/, { si: 'go' }],
  [/python/, { si: 'python' }],
  [/typescript/, { si: 'typescript' }],
  [/javascript|\bjs\b/, { si: 'javascript' }],
  [/^html\b/, { si: 'html5' }],
  [/^css\b/, { si: 'css' }],
  [/^git\b/, { si: 'git' }],
  [/github/, { si: 'github' }],
  [/docker/, { si: 'docker' }],
  [/\blinux\b/, { si: 'linux' }],
  [/mysql/, { si: 'mysql' }],
  [/postgres|\bpg\b/, { si: 'postgresql' }],
  [/redis/, { si: 'redis' }],
  [/mongo/, { si: 'mongodb' }],
  [/kubernetes|k8s/, { si: 'kubernetes' }],
  [/\baws\b|amazon web/, { url: `${DEVICON}/amazonwebservices/amazonwebservices-original.svg` }],
  [/next\.?js/, { si: 'nextdotjs' }],
  [/node\.?js/, { si: 'nodedotjs' }],
  [/react/, { si: 'react' }],
  [/supabase/, { si: 'supabase' }],
  [/tailwind/, { si: 'tailwindcss' }],
  [/framer/, { si: 'framer' }],
  [/\bgrpc\b/, { url: `${DEVICON}/grpc/grpc-original.svg` }],
  [/nginx/, { si: 'nginx' }],
  [/express\.?js|\bexpress\b/, { si: 'express' }],
  [/fastapi/, { si: 'fastapi' }],
  [/django/, { si: 'django' }],
  [/flask/, { si: 'flask' }],
  [/graphql/, { si: 'graphql' }],
  [/kafka/, { si: 'apachekafka' }],
  [/rabbitmq/, { si: 'rabbitmq' }],
  [/\bbash\b|shell/, { si: 'gnubash' }],
  [/vs ?code|visual studio code/, { url: `${DEVICON}/vscode/vscode-original.svg` }],
  [/postman/, { si: 'postman' }],
  [/prisma/, { si: 'prisma' }],
  [/\bvercel\b/, { si: 'vercel' }],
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
  [/figma/, { si: 'figma' }],
  [/storybook/, { si: 'storybook' }],
  [/three\.?js/, { si: 'threedotjs' }],
  [/vite/, { si: 'vite' }],
];

export type ResolvedTechIcon =
  | { kind: 'svg'; hex: string; path: string }
  | { kind: 'url'; url: string }
  | null;

export function resolveTechIcon(tech: Pick<TechItem, 'name' | 'icon'>): ResolvedTechIcon {
  const explicit = tech.icon?.trim();
  if (explicit) {
    if (/^https?:\/\//.test(explicit)) {
      return { kind: 'url', url: explicit };
    }
    const slug = explicit.toLowerCase();
    const local = BY_SLUG.get(slug);
    if (local) return { kind: 'svg', hex: local.hex, path: local.path };
    return { kind: 'url', url: `${SIMPLE_ICONS}/${slug}` };
  }

  const name = tech.name.trim().toLowerCase();
  if (!name) return null;
  for (const [pattern, source] of NAME_TO_ICON) {
    if (pattern.test(name)) {
      if ('url' in source) return { kind: 'url', url: source.url };
      const local = BY_SLUG.get(source.si);
      if (local) return { kind: 'svg', hex: local.hex, path: local.path };
      return { kind: 'url', url: `${SIMPLE_ICONS}/${source.si}` };
    }
  }
  return null;
}
