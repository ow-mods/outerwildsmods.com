<script module lang="ts">
	export type TagStates = Record<string, TagState>;
	export type TagState = 'included' | 'excluded' | undefined;
	export const DLC_TAG = 'requires-dlc';
</script>

<script lang="ts">
	import { goto } from '$app/navigation';
	import ModCard from '#lib/components/mod-grid/mod-card.svelte';
	import {
		type SortOrderId,
		sortModList,
		sortOrders,
		isSortOrderId,
		sortOrderParamName,
	} from '#lib/helpers/mod-sorting';
	import TagsSelector from '../tags-selector.svelte';
	import { modTagParamName } from '#lib/helpers/get-mod-tags';
	import { modExcludeTagParamName } from '#lib/helpers/get-mod-tags';
	import type { Mod } from '#lib/helpers/api/get-mod-list';
	import CheckboxInput from '../checkbox-input.svelte';
	import { page } from '$app/state';
	import { onMount } from 'svelte';

	interface Props {
		mods?: Mod[];
		tagList?: string[];
		defaultSortOrder?: SortOrderId;
		tagBlockList?: string[];
		tagAllowList?: string[];
		allowFiltering?: boolean;
	}

	let {
		mods = [],
		tagList = [],
		defaultSortOrder = 'installs',
		tagBlockList = $bindable([]),
		tagAllowList = $bindable([]),
		allowFiltering = true,
	}: Props = $props();

	// Only use the initial default; later changes to the prop should not reset the selection.
	let selectedSortOrderId: SortOrderId = $state(defaultSortOrder);
	let filter = $state('');

	const anyIncludes = (term: string, list: (string | undefined)[]) => {
		if (!term) return true;

		for (const listItem of list) {
			if (!listItem) continue;

			if (cleanUpText(listItem).includes(cleanUpText(term))) return true;
		}
		return false;
	};

	const filteredMods = $derived(
		sortModList(mods, selectedSortOrderId).filter((mod: Mod) => {
			const containsBlockedTag = mod.tags.findIndex((tag) => tagBlockList.includes(tag)) != -1;
			const containsAllowedTag =
				tagAllowList.length == 0 || mod.tags.findIndex((tag) => tagAllowList.includes(tag)) != -1;

			return (
				containsAllowedTag &&
				!containsBlockedTag &&
				anyIncludes(filter, [
					mod.author,
					mod.description,
					mod.name,
					mod.uniqueName,
					mod.authorDisplay,
					...mod.tags,
				])
			);
		})
	);
	let tagStates: TagStates = $state({});
	let showDetails = $state(false);

	const tags = $derived(
		tagList.filter((tag) => mods.findIndex((mod) => mod.tags.includes(tag)) != -1)
	);

	const setSortOrder = (sortOrderId: string) => {
		if (isSortOrderId(sortOrderId)) {
			selectedSortOrderId = sortOrderId;

			const url = new URL(page.url.href);
			url.searchParams.set(sortOrderParamName, sortOrderId);
			goto(url.href, { reset: false });
		}
	};

	const cleanUpText = (text: string) =>
		text
			.toLowerCase()
			.replace(/\s/g, '')
			.normalize('NFD') // Decompose combined graphemes (è => e +  ̀)
			.replace(/[\u0300-\u036f]/g, ''); // Remove the diacritic part (è => e)

	const onToggleTag = (tag: string) => {
		setTagState(tag, tagStates[tag] === undefined ? 'included' : undefined);
	};

	const onExcludeTag = (tag: string) => {
		setTagState(tag, 'excluded');
	};

	const setTagState = (tag: string, state: TagState) => {
		const { [tag]: _previousState, ...currentTagStates } = tagStates;

		if (state !== undefined) currentTagStates[tag] = state;

		tagStates = currentTagStates;
		tagAllowList = [];
		tagBlockList = [];

		const url = new URL(page.url.href);
		url.searchParams.delete(modTagParamName);
		url.searchParams.delete(modExcludeTagParamName);
		for (const [tagName, tagValue] of Object.entries(tagStates)) {
			if (tagValue === 'included') {
				url.searchParams.append(modTagParamName, tagName);
				tagAllowList.push(tagName);
			} else if (tagValue === 'excluded') {
				url.searchParams.append(modExcludeTagParamName, tagName);
				tagBlockList.push(tagName);
			}
		}
		goto(url.href, { reset: false });
	};

	let filtersOpen = $state(false);
	const hasActiveFilters = $derived(filter !== '' || Object.keys(tagStates).length > 0);

	const onClearTags = () => {
		const url = new URL(page.url.href);
		url.searchParams.delete(modTagParamName);
		url.searchParams.delete(modExcludeTagParamName);
		tagBlockList = [];
		tagAllowList = [];
		tagStates = {};
		goto(url.href, { reset: false });
	};

	onMount(() => {
		const sortOrderParam = page.url.searchParams.get(sortOrderParamName) || '';
		if (isSortOrderId(sortOrderParam)) {
			selectedSortOrderId = sortOrderParam;
		}

		tagStates = {};
		tagAllowList = [];
		tagBlockList = [];
		const tagParams = page.url.searchParams.getAll(modTagParamName);
		for (const tagParam of tagParams) {
			tagStates[tagParam] = 'included';
			tagAllowList.push(tagParam);
		}
		const excludedTagParams = page.url.searchParams.getAll(modExcludeTagParamName);
		for (const tagParam of excludedTagParams) {
			tagStates[tagParam] = 'excluded';
			tagBlockList.push(tagParam);
		}
	});

	function getHideDlc(): boolean {
		return tagStates[DLC_TAG] === 'excluded';
	}

	function setHideDlc(hideDlc: boolean): void {
		setTagState(DLC_TAG, hideDlc ? 'excluded' : undefined);
	}
</script>

{#snippet grid()}
	<div class="grid grid-cols-1 gap-2 xs:grid-cols-2 lg:grid-cols-3">
		{#each filteredMods as mod, index (mod.uniqueName)}
			<ModCard lazy={index > 3} {mod} {showDetails} />
		{/each}
	</div>
{/snippet}

{#if allowFiltering}
	<div class="flex flex-col md:flex-row gap-3 items-start">
		<button
			class="button hoverable sticky top-2 z-10 w-full justify-between md:hidden"
			aria-expanded={filtersOpen}
			onclick={() => (filtersOpen = !filtersOpen)}
		>
			<span>⚙️ Settings{#if hasActiveFilters}<span class="text-accent ml-1" aria-hidden="true">*</span>{/if}</span>
			<span class="text-xs" class:rotate-180={filtersOpen} aria-hidden="true">▾</span>
		</button>
		<aside
			class="w-full md:w-56 md:shrink-0 text-sm flex-col gap-2 {filtersOpen ? 'flex' : 'hidden'} sticky top-14 z-10 max-h-[calc(100vh-4rem)] overflow-y-auto bg-background md:flex md:sticky md:top-4 md:max-h-[calc(100vh-2rem)] md:overflow-y-auto md:bg-transparent"
		>
			<div>
				{filteredMods.length} results
			</div>
			<div class="relative flex">
				<input
					class="input px-2 flex-1 h-7 placeholder:grayscale"
					bind:value={filter}
					placeholder="Search 🔎"
				/>
				{#if filter}
					<button
						class="hoverable absolute right-1 top-1 p-1 leading-none text-xs grayscale rounded"
						onclick={() => (filter = '')}
					>
						❌
					</button>
				{/if}
			</div>
			<select
				aria-label="Sort by"
				class="input w-full"
				value={selectedSortOrderId}
				onchange={(event) => {
					if (!event || !event.currentTarget) return;
					setSortOrder(event.currentTarget.value);
				}}
			>
				<option hidden value={selectedSortOrderId}>
					Sort by: {sortOrders[selectedSortOrderId].title}
				</option>
				{#each Object.entries(sortOrders) as [sortOrderId, sortOrder]}
					{#if sortOrderId !== selectedSortOrderId}
						<option value={sortOrderId}>{sortOrder.title}</option>
					{/if}
				{/each}
			</select>
			<CheckboxInput bind:checked={showDetails}>Show details</CheckboxInput>
			<!-- Relevant for mod addon pages and alpha mods list, only show the checkbox if there are actually mods displayed that require the DLC -->
			{#if mods.some((x) => x.tags.includes(DLC_TAG))}
				<CheckboxInput bind:checked={getHideDlc, setHideDlc}>Hide DLC mods</CheckboxInput>
			{/if}
			<TagsSelector {tagStates} {onToggleTag} {onExcludeTag} onClear={onClearTags} {tags} />
		</aside>
		<div class="flex-1 min-w-0 w-full">
			{@render grid()}
		</div>
	</div>
{:else}
	{@render grid()}
{/if}
