<script lang="ts" module>
	export type GlassPaneProps = {
		children?: Snippet;
		class?: string;
	};
</script>

<script lang="ts">
	import type { Snippet } from 'svelte';
	import { cn } from './utils';

	let { children, class: className = '' }: GlassPaneProps = $props();
</script>

<div
	class={cn(
		'rounded-lg glassy p-4 shadow-[0_1px_4px_0_var(--tw-shadow-color,rgb(0_0_0/0.1)),0_1px_4px_-1px_var(--tw-shadow-color,rgb(0_0_0/0.1))]',
		className
	)}
>
	{@render children?.()}
</div>
