<script lang="ts">
	import type { Mod } from '#lib/helpers/api/get-mod-list';
	import ModCard from '#lib/components/mod-grid/mod-card.svelte';

	interface Props {
		mods?: Mod[];
		showDetails?: boolean;
		columnsClass?: string;
	}

	let {
		mods = [],
		showDetails = false,
		columnsClass = 'xs:grid-cols-2 md:grid-cols-3',
	}: Props = $props();
</script>

<div class="grid grid-cols-1 gap-2 {columnsClass}">
	{#each mods as mod, index (mod.uniqueName)}
		<ModCard lazy={index > 3} {mod} {showDetails} />
	{/each}
</div>
