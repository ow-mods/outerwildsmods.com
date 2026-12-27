<script lang="ts">
	import HorizontalLine from './line/horizontal-line.svelte';
	import type { TagStates } from '#lib/helpers/get-mod-tags';

	interface Props {
		tagStates: TagStates;
		onToggleTag: (tag: string) => void;
		onExcludeTag: (tag: string) => void;
		onClear: () => void;
		tags: string[];
	}

	let { tagStates, onToggleTag, onExcludeTag, onClear, tags }: Props = $props();
</script>

<div class="flex flex-col gap-1 w-full">
	{#if tags.length > 0}
		<div class="flex items-center gap-2 mt-1">
			<HorizontalLine />
			<span>Tags</span>
			<HorizontalLine />
		</div>
	{/if}
	{#each tags as tag}
		{@const selected = tagStates[tag]}
		<div class="relative group w-full">
			<button
				class="hoverable w-full px-2 py-1 rounded group-hover:bg-background text-sm flex items-center gap-1"
				class:text-light={!selected}
				class:text-accent={selected === 'included'}
				class:text-error={selected === 'excluded'}
				onclick={() => onToggleTag(tag)}
				data-nosnippet
			>
				<span aria-hidden="true">
					{selected === 'included' ? '✔️' : selected === 'excluded' ? '❌' : '▫️'}
				</span>
				<span class:line-through={selected === 'excluded'}>{tag}</span>
			</button>
			{#if selected !== 'excluded'}
				<button
					class="hoverable absolute right-0.5 top-1/2 -translate-y-1/2 px-1 py-0.5 rounded group-hover:bg-background text-xs text-error opacity-0 group-hover:opacity-100 focus-visible:opacity-100 flex items-center"
					onclick={() => onExcludeTag(tag)}
					data-nosnippet
				>
					exclude
				</button>
			{/if}
		</div>
	{/each}

	{#if tags.length > 0 && Object.keys(tagStates).length > 0}
		<button
			class="hoverable w-full px-2 py-1 rounded text-sm text-light flex items-center gap-1"
			title="Clear"
			onclick={onClear}
			data-nosnippet
		>
			<span class="text-xs grayscale" aria-hidden="true">❌</span>
			<span>Reset</span>
		</button>
	{/if}
</div>
