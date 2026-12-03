interface InertiaPreviewFile {
  framework: 'Vue' | 'React' | 'Svelte';
  language: 'xml' | 'javascript';
  fileName: string;
  code: string;
}

export function inertiaPreviewFiles(announcement: string): InertiaPreviewFile[] {
  return [
    {
      framework: 'Vue',
      language: 'xml',
      fileName: 'pages/Project.vue',
      code: `<!-- ${announcement} -->
<script setup>
import { Link } from '@inertiajs/vue3';

defineProps({ project: { type: Object, required: true } });
</script>

<template>
  <Link :href="project.url">{{ project.name }}</Link>
</template>`,
    },
    {
      framework: 'React',
      language: 'javascript',
      fileName: 'pages/Project.jsx',
      code: `// ${announcement}
import { Link } from '@inertiajs/react';

export default function Project({ project }) {
  return <Link href={project.url}>{project.name}</Link>;
}`,
    },
    {
      framework: 'Svelte',
      language: 'xml',
      fileName: 'pages/Project.svelte',
      code: `<!-- ${announcement} -->
<script>
  import { Link } from '@inertiajs/svelte';

  let { project } = $props();
</script>

<Link href={project.url}>{project.name}</Link>`,
    },
  ];
}
