<script lang="ts">
	import './layout.css';
	import favicon from '#lib/assets/favicon.svg';
	import { progressStore } from '#lib/stores/progress.svelte.ts';
	import { onMount } from 'svelte';
	import type { LayoutProps } from './$types';

	let { children }: LayoutProps = $props();

	onMount(() => {
		progressStore.init();
	});
</script>

<svelte:head>
	<link rel="icon" href={favicon} />
</svelte:head>

<div class="islamic-pattern min-h-screen">
	{@render children()}
</div>
