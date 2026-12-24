<script lang="ts" module>
	export type Props = {
		data: {
			title: string;
			content: Snippet;
			slug: string;
			isDemo: string;
		};
	};
</script>

<script lang="ts">
	import type { Snippet } from 'svelte';
	import { Code, House, MousePointer2 } from '@nosuchwinds/juice-sv/icons';
	import { Button } from '@nosuchwinds/juice-sv';
	import 'mathlive/static.css';
	import { base } from '$app/paths';

	const { data }: Props = $props();
</script>

<svelte:head><title>{data.isDemo ? 'Info: ' : ''}{data.title} | Math Demos</title></svelte:head>

<div class="grid grid-cols-[minmax(1rem,1fr)_minmax(0,800px)_minmax(1rem,1fr)] *:col-start-2">
	<div class="sticky top-0 col-start-1! -col-end-1 grid grid-cols-subgrid bg-gray-100">
		<div class="col-start-2 flex flex-row justify-between py-2">
			<a href="{base}/" class="flex flex-row gap-2 font-medium"><House /> Math Demos</a>
			<a href="https://github.com/NoSuchWinds/math-demos/" target="_blank">
				<svg class="size-6" role="img" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
					<title>GitHub</title><path
						d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12"
					/>
				</svg>
			</a>
		</div>
	</div>

	<div class="prose mt-8 mb-32 max-w-none lg:prose-lg">
		<h1>{data.title}</h1>

		{#if data.isDemo}
			<div class="flex flex-row gap-4">
				<Button href="{base}/demo/{data.slug}" target="_blank" variant="outline">
					<MousePointer2 />View demo
				</Button>
				<Button
					href="https://github.com/NoSuchWinds/math-demos/blob/main/src/routes/demo/{data.slug}/%2Bpage.svelte"
					target="_blank"
					variant="outline"
				>
					<Code />View source
				</Button>
			</div>
		{/if}

		{@render data.content()}
	</div>
</div>
