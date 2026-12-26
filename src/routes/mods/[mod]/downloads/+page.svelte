<script lang="ts">
	import PageContainer from '#lib/components/page-container.svelte';
	import LinkButton from '#lib/components/button/link-button.svelte';
	import PageSectionTitle from '#lib/components/page-section/page-section-title.svelte';
	import DownloadsChart from '#lib/components/downloads-chart/downloads-chart.svelte';
	import type { PageData } from './$types';
	import { listedImageSize } from '#lib/helpers/constants';
	import { getModPreviewImageUrl, type Mod } from '#lib/helpers/api/get-mod-list';

	interface Props {
		data: PageData;
	}

	let { data }: Props = $props();
	const modDownloadHistory = $derived(data.modDownloadHistory);
	const mod = $derived(data.mod);
	const modList = $derived(data.modList);

	let compareWithMod: Mod | null = $state(null);
	let compareWithHistory = $state([]);

	$effect(() => {
		(async () => {
			if (compareWithMod) {
				const modDownloadHistoryResponse = await fetch(
					`/api/${compareWithMod.uniqueName}/downloads.json`
				);

				if (modDownloadHistoryResponse.ok) {
					compareWithHistory = await modDownloadHistoryResponse.json();
				}
			} else {
				compareWithHistory = [];
			}
		})();
	});

	const modsExceptSelf = $derived(
		modList.filter(({ uniqueName }) => uniqueName !== mod.uniqueName)
	);
</script>

<PageContainer
	title="{mod.name} - Downloads Chart - Outer Wilds Mods"
	description="Download history graph for the Outer Wilds Mod '{mod.name}'"
	imageUrl={getModPreviewImageUrl(mod)}
	imageWidth={listedImageSize.width}
	imageHeight={listedImageSize.height}
>
	<div>
		<div class="flex mb-4">
			<LinkButton href=".." isSmall>‹ Back to {mod.name}</LinkButton>
		</div>
		<PageSectionTitle id="downloads">{mod.name} downloads over time</PageSectionTitle>
		<div class="mb-2">
			<span>Compare with:</span>
			<select
				class="input w-full py-0"
				onchange={(event) => {
					compareWithMod =
						modsExceptSelf.find((mod) => mod.uniqueName === event.currentTarget.value) || null;
				}}
			>
				<option value={null}>None</option>
				{#each modsExceptSelf as mod}
					<option value={mod.uniqueName}>{mod.name}</option>
				{/each}
			</select>
		</div>
		<DownloadsChart
			historyPoints={modDownloadHistory}
			comparePoints={compareWithHistory}
			{mod}
			{compareWithMod}
		/>
	</div></PageContainer
>
