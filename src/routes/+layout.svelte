<script lang="ts">
	import './layout.css';
	import favicon from '$lib/assets/favicon.svg';
	import { ResizeObserverProvider, Tooltip } from '@nosuchwinds/juice-sv';

	let { children } = $props();
</script>

<svelte:head><link rel="icon" href={favicon} /></svelte:head>
<ResizeObserverProvider>
	<Tooltip.Provider>
		{@render children()}
	</Tooltip.Provider>
</ResizeObserverProvider>
