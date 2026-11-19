<script lang="ts">
	import './layout.css';
	import favicon from '$lib/assets/favicon.svg';
	import { ResizeObserverProvider } from '@nosuchwinds/unidentified-sv';

	let { children } = $props();
</script>

<svelte:head><link rel="icon" href={favicon} /></svelte:head>
<ResizeObserverProvider>
	{@render children()}
</ResizeObserverProvider>
