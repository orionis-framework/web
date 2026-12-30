import { describe, expect, it } from 'vitest';
import { codeSamples, openApiRoute } from './code-samples';
import { frontends, inertiaFiles } from './inertia-samples';

function sample(id: string) {
  const entry = codeSamples.find((item) => item.id === id);
  if (!entry) throw new Error(`Missing sample: ${id}`);
  return entry;
}

function moduleName(fileName: string) {
  return fileName.replace(/\.py$/, '').replaceAll('/', '.');
}

describe('Python examples in the same Orionis application', () => {
  it.each(['http', 'httpClient', 'realtime', 'websocket', 'sse', 'cache', 'mcp'])(
    'registers the %s handler from its generated module',
    (id) => {
      const { code, fileName } = sample(id);
      const [body, routes] = code.split('# routes/');
      const handler = routes.match(/from app\.[\w.]+ import (\w+)/)?.[1];
      const registration = routes.split('\n').find((line) => /^# (Route|Mcp)\./.test(line));
      expect(handler).toBeDefined();
      expect(routes).toContain(`from ${moduleName(fileName)} import ${handler}`);
      expect(body).toContain(`class ${handler}`);
      expect(registration).toContain(handler);
    },
  );

  it('reuses the HTTP price service in the test and facade examples', () => {
    const controller = sample('http');
    const serviceImport = `from ${moduleName(controller.fileName)} import PriceService`;
    expect(controller.code).toContain('class PriceService:');
    expect(sample('tests').code).toContain(serviceImport);
    expect(sample('facades').code).toContain(serviceImport);
    expect(sample('tests').code).toContain(`tests --start-dir ${sample('tests').fileName}`);
    expect(controller.code).toContain('quantity * 250');
    expect(controller.code).toContain('/api/quotes/3 → {"quantity": 3, "total_cents": 750}');
    expect(sample('tests').code).toContain('assertEqual(prices.total(3), 750)');
    expect(openApiRoute).toContain('order.quantity * 250');
    expect(openApiRoute).toContain('response.schema(Quote(total_cents=total))');
  });

  it('creates the columns and defaults required by the customer query', () => {
    const migration = sample('migrations');
    const model = sample('orm').code;
    expect(migration.command).toBe('make:database-migration create_customers_table');
    expect(migration.code).toContain('Schema.create("customers")');
    expect(migration.code).toContain('Schema.drop("customers")');
    expect(model).toContain('Customer.where("status", "active")');
    expect(migration.code).toContain('table.id()');
    const fields = [...model.matchAll(/(\w+) = String\((.+)/g)];
    expect(fields.map((field) => field[1])).toEqual(['name', 'status', 'email']);
    for (const [, field, definition] of fields) {
      expect(migration.code).toContain(`table.string("${field}", ${definition}`);
    }
  });
});

describe('Inertia page contract', () => {
  it.each(frontends)('renders the server-provided project in the %s page', (frontend) => {
    const route = inertiaFiles.find((file) => file.framework === 'Python');
    const page = inertiaFiles.find((file) => file.framework === frontend);
    expect(route?.fileName).toBe('routes/pages.py');
    expect(route?.code).toContain('Route.get("/project", project)');
    expect(route?.code).toContain('"Project",');
    expect(route?.code).toContain('{"project": {"name": "Orionis", "url": "/"}}');
    expect(page?.fileName).toMatch(/^resources\/js\/Pages\/Project\.(vue|tsx|svelte)$/);
    expect(page?.code).toContain('project: { name: string; url: string }');
    expect(page?.code).toContain('project.name');
    expect(page?.code).toContain('project.url');
  });
});
