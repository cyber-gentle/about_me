// Supabase Edge Function: returns the real GitHub contribution calendar
// for the profile owner, fetched from the GitHub GraphQL API.
//
// Setup (one time):
//   supabase secrets set GITHUB_TOKEN=ghp_your_token GITHUB_USERNAME=cyber-gentle
//   supabase functions deploy github-contributions
//
// The token needs the `read:user` scope only. It never reaches the browser.

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers':
    'authorization, x-client-info, apikey, content-type',
};

const QUERY = `
query($login: String!) {
  user(login: $login) {
    contributionsCollection {
      contributionCalendar {
        totalContributions
        weeks {
          contributionDays {
            date
            contributionCount
          }
        }
      }
    }
  }
}`;

type GhDay = { date: string; contributionCount: number };
type CalDay = { date: string; count: number; level: 0 | 1 | 2 | 3 | 4 };

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' },
  });
}

Deno.serve(async (_req: Request) => {
  const token = Deno.env.get('GITHUB_TOKEN');
  const login = Deno.env.get('GITHUB_USERNAME') ?? 'cyber-gentle';
  if (!token) {
    return json({ error: 'GITHUB_TOKEN secret is not set' }, 500);
  }

  try {
    const ghRes = await fetch('https://api.github.com/graphql', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ query: QUERY, variables: { login } }),
    });
    if (!ghRes.ok) throw new Error(`GitHub API responded ${ghRes.status}`);

    const payload = await ghRes.json();
    if (payload.errors?.length) {
      throw new Error(payload.errors[0]?.message ?? 'GitHub GraphQL error');
    }

    const calendar = payload.data?.user?.contributionsCollection
      ?.contributionCalendar;
    if (!calendar?.weeks) throw new Error('Unexpected GitHub response shape');

    // GitHub-style 0-4 levels: quartile thresholds over the non-zero days.
    const allDays: GhDay[] = calendar.weeks.flatMap(
      (w: { contributionDays: GhDay[] }) => w.contributionDays,
    );
    const nonZero = allDays
      .map((d) => d.contributionCount)
      .filter((c) => c > 0)
      .sort((a, b) => a - b);
    const quantile = (p: number) =>
      nonZero.length
        ? nonZero[Math.min(nonZero.length - 1, Math.floor(p * nonZero.length))]
        : 0;
    const t1 = quantile(0.25);
    const t2 = quantile(0.5);
    const t3 = quantile(0.75);

    const weeks: { days: CalDay[] }[] = calendar.weeks.map(
      (w: { contributionDays: GhDay[] }) => ({
        days: w.contributionDays.map((d: GhDay) => {
          const c = d.contributionCount;
          const level: 0 | 1 | 2 | 3 | 4 =
            c === 0 ? 0 : c <= t1 ? 1 : c <= t2 ? 2 : c <= t3 ? 3 : 4;
          return { date: d.date, count: c, level };
        }),
      }),
    );

    return json({ total: calendar.totalContributions, weeks });
  } catch (err) {
    return json({ error: err instanceof Error ? err.message : String(err) }, 502);
  }
});
