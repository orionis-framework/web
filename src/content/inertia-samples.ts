export const frontends = ['Vue', 'React', 'Svelte'] as const;
export type Frontend = (typeof frontends)[number];

interface InertiaFile {
  framework: Frontend | 'Python';
  language: 'xml' | 'javascript' | 'python';
  fileName: string;
  code: string;
}

export const inertiaFiles: InertiaFile[] = [
  {
    framework: 'Python',
    language: 'python',
    fileName: 'routes/pages.py',
    code: `from orionis.http import Response
from orionis.support.facades import Inertia, Route


async def project() -> Response:
    return await Inertia.render(
        "Project",
        {"project": {"name": "Orionis", "url": "/"}},
    )


Route.get("/project", project)`,
  },
  {
    framework: 'Vue',
    language: 'xml',
    fileName: 'resources/js/Pages/Project.vue',
    code: `<script setup lang="ts">
import { Link } from '@inertiajs/vue3';

defineProps<{
  project: { name: string; url: string };
}>();
</script>

<template>
  <Link :href="project.url">{{ project.name }}</Link>
</template>`,
  },
  {
    framework: 'React',
    language: 'javascript',
    fileName: 'resources/js/Pages/Project.tsx',
    code: `import { Link } from '@inertiajs/react';

type Props = {
  project: { name: string; url: string };
};

export default function Project({ project }: Props) {
  return <Link href={project.url}>{project.name}</Link>;
}`,
  },
  {
    framework: 'Svelte',
    language: 'xml',
    fileName: 'resources/js/Pages/Project.svelte',
    code: `<script lang="ts">
  import { Link } from '@inertiajs/svelte';

  type Props = {
    project: { name: string; url: string };
  };

  let { project }: Props = $props();
</script>

<Link href={project.url}>{project.name}</Link>`,
  },
];
