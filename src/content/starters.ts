import { site, type DocumentationPage } from '@/lib/site';

type Frontend = 'vue' | 'react' | 'svelte';
type Starter =
  'slim_api' | 'master' | 'blank' | 'ssr' | 'slim_mcp' | 'slim_realtime' | 'slim_worker' | Frontend;

interface Recipe {
  folder: string;
  guide: DocumentationPage;
  check: string;
  migrate?: boolean;
  frontend?: Frontend;
}

// These are the ten public templates accepted by orionis-installer.
// The three Inertia variants share a stack and select different frontend adapters.
export const starters: Record<Starter, Recipe> = {
  slim_api: { folder: 'shop', guide: 'getting-started/quick-start', check: 'GET /api/example' },
  master: { folder: 'team', guide: 'authentication', check: '/', migrate: true },
  ssr: { folder: 'portal', guide: 'views', check: '/', migrate: true },
  blank: { folder: 'workspace', guide: 'http/routing', check: '/up' },
  slim_mcp: { folder: 'tools', guide: 'mcp/http-and-clients', check: '/mcp' },
  slim_realtime: { folder: 'live', guide: 'realtime/javascript-client', check: '/realtime/echo' },
  slim_worker: { folder: 'jobs', guide: 'queues/workers', check: 'schedule:list', migrate: true },
  vue: { folder: 'vue-app', guide: 'inertia', check: '/', frontend: 'vue', migrate: true },
  react: { folder: 'react-app', guide: 'inertia', check: '/', frontend: 'react', migrate: true },
  svelte: { folder: 'svelte-app', guide: 'inertia', check: '/', frontend: 'svelte', migrate: true },
};

export const starterIds = Object.keys(starters) as Starter[];

export function starterCommands(id: Starter): string[] {
  const { folder, frontend, migrate } = starters[id];
  const stack = frontend ? `inertia --frontend ${frontend}` : id;
  const setup = [
    `${site.installCommand} ${folder} --stack ${stack}${migrate ? ' --migrate' : ''} --no-interaction`,
    `cd ${folder}`,
  ];
  if (frontend) {
    return [
      ...setup,
      'npm install --include=dev --save-dev @orionis-framework/vite-plugin@latest',
      'npm run check',
      `${site.projectCli} serve --hot`,
    ];
  }
  if (id === 'slim_worker') return [...setup, `${site.projectCli} schedule:list`];
  if (id === 'slim_mcp') setup.push(`${site.projectCli} mcp:list`);
  return [...setup, `${site.projectCli} serve`];
}
