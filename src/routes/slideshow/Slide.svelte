<script lang="ts" module>
	export type SlideProps = {
		children?: Snippet;
		class?: string;
	};
</script>

<script lang="ts">
	import { cn } from '$lib/utils';

	import type { Snippet } from 'svelte';

	let { children, class: className = '' }: SlideProps = $props();
</script>

<div class={cn('h-dvh w-dvw overflow-hidden', className)}>
	{@render children?.()}
</div>
