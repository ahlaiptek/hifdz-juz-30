<script lang="ts">
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import HafalUrutanTrainer from '#lib/components/HafalUrutanTrainer.svelte';
</script>

<HafalUrutanTrainer
	onExit={() => void goto(resolve('/'))}
	onOpenQuiz={() => void goto(resolve('/kuis/[mode]', { mode: 'urutan' }))}
/>
