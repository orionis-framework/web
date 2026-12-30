import type { DocumentationPage } from '@/lib/site';
import type { Locale } from '@/i18n/routing';

export type IconName =
  | 'server'
  | 'layers'
  | 'flask'
  | 'terminal'
  | 'fileCog'
  | 'workflow'
  | 'shieldCheck'
  | 'box'
  | 'blocks'
  | 'puzzle'
  | 'refreshCw'
  | 'bot'
  | 'badgeCheck'
  | 'database'
  | 'radio'
  | 'mail'
  | 'calendar'
  | 'key'
  | 'folder'
  | 'languages'
  | 'send'
  | 'scanSearch';

export type Accent = 'cyan' | 'gold' | 'blue';

export interface FeatureContent {
  title: string;
  tagline: string;
  summary: string;
  bullets: string[];
}

export interface Feature {
  guide: DocumentationPage;
  slug: string;
  order: number;
  icon: IconName;
  accent: Accent;
  content: Record<Locale, FeatureContent>;
}

export const features: Feature[] = [
  {
    slug: 'http',
    guide: 'http/routing',
    order: 1,
    icon: 'server',
    accent: 'blue',
    content: {
      en: {
        title: 'Python meets Rust. Requests take flight.',
        tagline: 'HTTP / ASGI + RSGI',
        summary:
          'One request API, two server interfaces. Granian supplies the Rust engine; Orionis brings compiled routing, middleware pipelines and streaming responses.',
        bullets: [
          'Native Granian RSGI and ASGI compatibility',
          'Typed routes and composable middleware',
          'JSON, files, streams and content negotiation',
        ],
      },
      es: {
        title: 'Python se encuentra con Rust. Tus peticiones despegan.',
        tagline: 'HTTP / ASGI + RSGI',
        summary:
          'Una API de solicitudes, dos interfaces de servidor. Granian aporta el motor Rust; Orionis reúne rutas compiladas, pipelines de middleware y respuestas en streaming.',
        bullets: [
          'RSGI nativo de Granian y compatibilidad ASGI',
          'Rutas tipadas y middleware componible',
          'JSON, archivos, streams y negociación de contenido',
        ],
      },
    },
  },
  {
    slug: 'realtime',
    guide: 'realtime/javascript-client',
    order: 2,
    icon: 'radio',
    accent: 'cyan',
    content: {
      en: {
        title: 'The moment it happens. Everywhere it matters.',
        tagline: 'Realtime / Typed hubs',
        summary:
          'Build collaborative experiences with bidirectional RPC, client events and streamed results. Typed hubs compile their invocation plans before the first connection.',
        bullets: [
          'Explicit @remote methods and injected services',
          'JSON or MessagePack over native WebSockets',
          'Groups and worker-local broadcast with bounded fan-out',
        ],
      },
      es: {
        title: 'Cuando sucede. Donde importa.',
        tagline: 'Realtime / Hubs tipados',
        summary:
          'Crea experiencias colaborativas con RPC bidireccional, eventos y resultados en streaming. Los hubs tipados compilan sus planes antes de la primera conexión.',
        bullets: [
          'Métodos @remote explícitos y servicios inyectados',
          'JSON o MessagePack sobre WebSockets nativos',
          'Grupos y broadcast local al worker con fan-out acotado',
        ],
      },
    },
  },
  {
    slug: 'streams',
    guide: 'realtime/streaming-and-sse',
    order: 3,
    icon: 'workflow',
    accent: 'cyan',
    content: {
      en: {
        title: 'Keep the conversation open.',
        tagline: 'WebSocket / SSE',
        summary:
          'Live dashboards, progress updates and long-lived connections belong in your framework, not in a separate stack.',
        bullets: [
          'WebSockets on ASGI and RSGI',
          'Typed ServerSentEvent encoding',
          'Streaming, disconnect handling and configurable budgets',
        ],
      },
      es: {
        title: 'Mantén la conversación abierta.',
        tagline: 'WebSocket / SSE',
        summary:
          'Dashboards en vivo, avances de procesos y conexiones persistentes forman parte de tu framework, no de otra pila de herramientas.',
        bullets: [
          'WebSockets sobre ASGI y RSGI',
          'Codificación tipada con ServerSentEvent',
          'Streaming, desconexiones y presupuestos configurables',
        ],
      },
    },
  },
  {
    slug: 'orm',
    guide: 'orm',
    order: 4,
    icon: 'database',
    accent: 'blue',
    content: {
      en: {
        title: 'Your data. A fluent language.',
        tagline: 'Async Active Record / ORM',
        summary:
          'Express your domain through models, relationships and fluent queries. Engine-neutral plans keep application code independent of the SQL dialect.',
        bullets: [
          'PostgreSQL, MySQL, SQLite, Oracle, SQL Server and Amazon Redshift',
          'Eager loading, pagination, scopes and soft deletes',
          'Migrations, transactions and model factories',
        ],
      },
      es: {
        title: 'Tus datos. Un lenguaje fluido.',
        tagline: 'Active Record asíncrono / ORM',
        summary:
          'Expresa tu dominio con modelos, relaciones y consultas fluidas. Los planes independientes del motor separan tu código del dialecto SQL.',
        bullets: [
          'PostgreSQL, MySQL, SQLite, Oracle, SQL Server y Amazon Redshift',
          'Eager loading, paginación, scopes y soft deletes',
          'Migraciones, transacciones y factories de modelos',
        ],
      },
    },
  },
  {
    slug: 'cache',
    guide: 'cache/caching-values',
    order: 5,
    icon: 'layers',
    accent: 'gold',
    content: {
      en: {
        title: 'Do the work. Reuse the result.',
        tagline: 'Cache / Five backends',
        summary:
          'One asynchronous API for cache-aside reads, batch operations and backend-aware locks. Stores initialize only when you need them.',
        bullets: [
          'Memory, file, Redis, Memcached and database',
          'TTL, counters and remember resolvers',
          'Source-aware caching for compiled artifacts',
        ],
      },
      es: {
        title: 'Haz el trabajo. Reutiliza el resultado.',
        tagline: 'Caché / Cinco backends',
        summary:
          'Una API asíncrona para cache-aside, operaciones por lotes y locks según el backend. Cada store se inicializa cuando lo necesitas.',
        bullets: [
          'Memoria, archivo, Redis, Memcached y base de datos',
          'TTL, contadores y resolvers remember',
          'Caché de artefactos invalidada por cambios de código',
        ],
      },
    },
  },
  {
    slug: 'queues',
    guide: 'queues/jobs-and-dispatch',
    order: 6,
    icon: 'blocks',
    accent: 'blue',
    content: {
      en: {
        title: 'Prevent duplicate invoice jobs.',
        tagline: 'Queues / Unique jobs',
        summary:
          'Give a job a string or integer key. On a database or Redis queue, a duplicate submission returns the existing job ID while the key is held.',
        bullets: [
          'Hold the key until completion or release it on the first reservation',
          'Set timeouts, reservation periods and retry delays per dispatch',
          'Run immediately with the sync driver',
        ],
      },
      es: {
        title: 'Evita duplicar jobs de facturación.',
        tagline: 'Colas / Jobs únicos',
        summary:
          'Asigna al job una clave de texto o un entero. En una cola de base de datos o Redis, un envío duplicado devuelve el ID del job existente mientras la clave siga reservada.',
        bullets: [
          'Conserva la clave hasta el final o libérala en la primera reserva',
          'Ajusta el tiempo de ejecución, la reserva y los reintentos en cada envío',
          'Ejecuta de inmediato con el driver sync',
        ],
      },
    },
  },
  {
    slug: 'mcp',
    guide: 'mcp/servers-and-routes',
    order: 7,
    icon: 'bot',
    accent: 'gold',
    content: {
      en: {
        title: 'Make your application agent-ready.',
        tagline: 'Native MCP / HTTP + STDIO',
        summary:
          'Expose your application to AI clients with typed tools, resources and prompts. The same compiled server definition works across transports.',
        bullets: [
          'Tools, resources and prompts as Python classes',
          'Schema validation and dependency injection',
          'HTTP, STDIO and an in-process testing client',
        ],
      },
      es: {
        title: 'Tu aplicación, al alcance de la IA.',
        tagline: 'MCP nativo / HTTP + STDIO',
        summary:
          'Expón tu aplicación a clientes de IA con tools, recursos y prompts tipados. La misma definición compilada funciona en distintos transportes.',
        bullets: [
          'Tools, recursos y prompts como clases Python',
          'Validación de schemas e inyección de dependencias',
          'HTTP, STDIO y cliente de pruebas en proceso',
        ],
      },
    },
  },
  {
    slug: 'container',
    guide: 'application/container',
    order: 8,
    icon: 'box',
    accent: 'cyan',
    content: {
      en: {
        title: 'Architecture that grows with you.',
        tagline: 'Container / Providers / Facades',
        summary:
          'Type annotations connect your services. Explicit lifetimes and eager or deferred providers keep dependencies predictable from controllers to jobs and tests.',
        bullets: [
          'Singleton, transient and context-local scopes',
          'Automatic callable and constructor injection',
          'Replaceable contracts and lazy service facades',
        ],
      },
      es: {
        title: 'Arquitectura que crece contigo.',
        tagline: 'Container / Providers / Facades',
        summary:
          'Las anotaciones conectan tus servicios. Los ciclos de vida explícitos y proveedores eager o deferred mantienen claras las dependencias, de controladores a jobs y tests.',
        bullets: [
          'Singleton, transient y scopes locales al contexto',
          'Inyección automática en callables y constructores',
          'Contratos reemplazables y fachadas de carga lazy',
        ],
      },
    },
  },
  {
    slug: 'http-client',
    guide: 'http-client',
    order: 9,
    icon: 'send',
    accent: 'blue',
    content: {
      en: {
        title: 'Call external APIs from controllers and jobs.',
        tagline: 'Async HTTP client',
        summary:
          'Choose a named client with an allowed HTTPS origin. Orionis reuses connections and enforces deadlines, concurrency limits and body size limits.',
        bullets: [
          'Named profiles for external services',
          'Structured searches with HTTP QUERY',
          'Record calls and reject unexpected requests in tests with Http.fake()',
        ],
      },
      es: {
        title: 'Llama a APIs externas desde controladores y jobs.',
        tagline: 'Cliente HTTP asíncrono',
        summary:
          'Selecciona un cliente por nombre y declara su origen HTTPS permitido. Orionis reutiliza conexiones y limita la duración, la concurrencia y el tamaño de las peticiones y respuestas.',
        bullets: [
          'Perfiles con nombre para servicios externos',
          'Búsquedas estructuradas con HTTP QUERY',
          'Registra llamadas y rechaza peticiones inesperadas en pruebas con Http.fake()',
        ],
      },
    },
  },
  {
    slug: 'inspector',
    guide: 'mcp/http-and-clients',
    order: 10,
    icon: 'scanSearch',
    accent: 'cyan',
    content: {
      en: {
        title: 'Orionis MCP Inspector',
        tagline: 'MCP / Browser testing',
        summary:
          'Explore tools, resources and prompts on a stateless MCP server from your browser. The Inspector connects directly to your HTTP endpoint.',
        bullets: [
          'Inspect schemas and run tests',
          'Export reports locally',
          'Add the Inspector origin to MCP allowed_origins and enable HTTP CORS preflight',
        ],
      },
      es: {
        title: 'Orionis MCP Inspector',
        tagline: 'MCP / Pruebas en el navegador',
        summary:
          'Explora tools, recursos y prompts de un servidor MCP stateless desde el navegador. El Inspector se conecta directamente a tu endpoint HTTP.',
        bullets: [
          'Inspecciona schemas y ejecuta pruebas',
          'Exporta los informes localmente',
          'Incluye el origen del Inspector en allowed_origins de MCP y habilita la solicitud previa de CORS en HTTP',
        ],
      },
    },
  },
];

export function getFeatures(): Feature[] {
  return [...features].sort((left, right) => left.order - right.order);
}

export function featureContent(feature: Feature, locale: Locale): FeatureContent {
  return feature.content[locale] ?? feature.content.en;
}

export interface EcosystemFeature {
  guide: DocumentationPage;
  slug: string;
  icon: IconName;
  content: Record<Locale, { title: string; summary: string }>;
}

export const ecosystemFeatures: EcosystemFeature[] = [
  {
    slug: 'auth',
    guide: 'authentication',
    icon: 'shieldCheck',
    content: {
      en: {
        title: 'Auth & permissions',
        summary:
          'Use sessions, personal tokens or optional JWT access with rotating refresh tokens. Enforce roles and resource policies.',
      },
      es: {
        title: 'Auth y permisos',
        summary:
          'Usa sesiones, tokens personales o acceso JWT opcional con rotación de tokens de renovación. Aplica roles y políticas por recurso.',
      },
    },
  },
  {
    slug: 'schemas',
    guide: 'validation',
    icon: 'badgeCheck',
    content: {
      en: {
        title: 'Typed schemas',
        summary: 'Compiled constraints, nested error collection and async validation rules.',
      },
      es: {
        title: 'Schemas tipados',
        summary: 'Restricciones compiladas, errores anidados y reglas de validación async.',
      },
    },
  },
  {
    slug: 'storage',
    guide: 'storage',
    icon: 'folder',
    content: {
      en: {
        title: 'Storage, anywhere',
        summary: 'One async API for memory, local files, S3, Azure Blob and Google Cloud Storage.',
      },
      es: {
        title: 'Almacenamiento',
        summary:
          'Una API asíncrona para memoria, archivos locales, S3, Azure Blob y Google Cloud Storage.',
      },
    },
  },
  {
    slug: 'mail',
    guide: 'mail',
    icon: 'mail',
    content: {
      en: {
        title: 'Expressive mail',
        summary:
          'Preview .eml files locally and send messages with attachments via SMTP or custom transports.',
      },
      es: {
        title: 'Correo expresivo',
        summary:
          'Revisa archivos .eml en local y envía mensajes con adjuntos por SMTP o con transportes propios.',
      },
    },
  },
  {
    slug: 'console',
    guide: 'console',
    icon: 'terminal',
    content: {
      en: {
        title: 'Orionis CLI',
        summary:
          'Generate components and run workers. Use uv run orionis bootstrap:config to restore missing configuration files. Live reload works in paths with spaces on Windows and Linux.',
      },
      es: {
        title: 'CLI de Orionis',
        summary:
          'Genera componentes y ejecuta workers. Usa uv run orionis bootstrap:config para restaurar los archivos de configuración que falten. La recarga automática admite rutas con espacios en Windows y Linux.',
      },
    },
  },
  {
    slug: 'scheduler',
    guide: 'console/task-scheduling',
    icon: 'calendar',
    content: {
      en: {
        title: 'Persistent scheduling',
        summary: 'Schedule registered commands with the integrated scheduling service.',
      },
      es: {
        title: 'Scheduling persistente',
        summary: 'Programa comandos registrados con el servicio de planificación integrado.',
      },
    },
  },
  {
    slug: 'testing',
    guide: 'testing',
    icon: 'flask',
    content: {
      en: {
        title: 'Application-aware tests',
        summary: 'Async unittest cases, injected services, Rich results and MCP integration tests.',
      },
      es: {
        title: 'Tests con contexto',
        summary: 'Casos unittest async, servicios inyectados, resultados Rich y pruebas MCP.',
      },
    },
  },
  {
    slug: 'views',
    guide: 'views',
    icon: 'puzzle',
    content: {
      en: {
        title: 'Async views',
        summary: 'Server-rendered templates connected to routes, sessions and localization.',
      },
      es: {
        title: 'Vistas asíncronas',
        summary:
          'Plantillas renderizadas en el servidor, conectadas a rutas, sesiones y traducciones.',
      },
    },
  },
  {
    slug: 'sessions',
    guide: 'sessions',
    icon: 'refreshCw',
    content: {
      en: {
        title: 'Lazy sessions',
        summary: 'Server-side state, flash data and secure identifiers, activated on first write.',
      },
      es: {
        title: 'Sesiones lazy',
        summary:
          'Estado en servidor, flash data e identificadores seguros desde la primera escritura.',
      },
    },
  },
  {
    slug: 'security',
    guide: 'cryptography/encryption',
    icon: 'key',
    content: {
      en: {
        title: 'Hashing & encryption',
        summary: 'Hash passwords with Argon2id or bcrypt and encrypt data with AES-GCM.',
      },
      es: {
        title: 'Hashing y cifrado',
        summary: 'Protege contraseñas con Argon2id o bcrypt y cifra datos con AES-GCM.',
      },
    },
  },
  {
    slug: 'logging',
    guide: 'logging/configuration',
    icon: 'fileCog',
    content: {
      en: {
        title: 'Logging & configuration',
        summary:
          'Lazy rotating log channels, typed environment values and validated configuration.',
      },
      es: {
        title: 'Logs y configuración',
        summary: 'Canales lazy con rotación, entorno tipado y configuración validada.',
      },
    },
  },
  {
    slug: 'localization',
    guide: 'localization',
    icon: 'languages',
    content: {
      en: {
        title: 'Built-in localization',
        summary: 'JSON translations, fallback locales, replacements and plural forms.',
      },
      es: {
        title: 'Localización integrada',
        summary: 'Traducciones JSON, idiomas fallback, reemplazos y formas plurales.',
      },
    },
  },
];
