<script lang="ts">
	import PageContainer from '#lib/components/page-container.svelte';
	import ModInfo from '#lib/components/mod-info/mod-info.svelte';
	import ModReadme from '#lib/components/mod-readme/mod-readme.svelte';
	import RelatedMods from '#lib/components/mod-info/related-mods.svelte';
	import { listedImageSize, websiteUrl } from '#lib/helpers/constants';
	import Comments from '#lib/components/comments.svelte';
	import { sortModList } from '#lib/helpers/mod-sorting';
	import NavigationMod from '#lib/components/navigation-mod.svelte';
	import { getModPreviewImageUrl, type Mod } from '#lib/helpers/api/get-mod-list';
	import type { HeadingStructure } from '#lib/helpers/api/get-mod-readme';
	import TableOfContents from '#lib/components/table-of-contents.svelte';

	interface Props {
		mod: Mod;
		modList: Mod[];
		readmeHtml?: string;
		headingStructure?: HeadingStructure[];
	}

	let { mod, modList, readmeHtml, headingStructure }: Props = $props();

	const otherMods = $derived(
		sortModList(
			modList.filter((otherMod) => otherMod.alpha == mod.alpha),
			'installs',
			0
		)
	);

	const currentModIndex = $derived(
		otherMods.findIndex((otherMod) => otherMod.uniqueName === mod.uniqueName)
	);
	const nextMod: Mod | undefined = $derived(
		currentModIndex === -1 ? undefined : otherMods[currentModIndex + 1]
	);
	const previousMod: Mod | undefined = $derived(
		currentModIndex === -1 ? undefined : otherMods[currentModIndex - 1]
	);
</script>

<svelte:head>
	<link
		rel="discord:component-embed"
		type="application/json"
		href={`${websiteUrl}/api/${mod.uniqueName}/discord-embed.json`}
	/>
</svelte:head>

<PageContainer
	title={mod.name}
	description="{mod.description} (by {mod.authorDisplay ?? mod.author})"
	imageUrl={getModPreviewImageUrl(mod)}
	imageWidth={listedImageSize.width}
	imageHeight={listedImageSize.height}
>
	<div class="hidden md:flex gap-2 mb-4 justify-between items-center min-w-0">
		<NavigationMod mod={previousMod} alpha={mod.alpha} isLeft={true} />
		<div class="flex items-center flex-1 w-0 overflow-hidden gap-1 opacity-30">
			<hr class="border-dashed border-white border-2 flex-1" />
			<span class="bg-white rounded-full w-2 h-2"></span>
			<hr class="border-dashed border-white border-2 flex-1" />
		</div>
		<NavigationMod mod={nextMod} alpha={mod.alpha} isLeft={false} />
	</div>
	<div class="flex flex-col md:flex-row gap-4">
		<div class="md:hidden">
			<ModInfo {mod} />
		</div>
		<div class="flex-1 min-w-0">
			{#if readmeHtml && mod.rawContentUrl}
				{#key mod.uniqueName}
					<ModReadme {readmeHtml} />
				{/key}
			{:else}
				<p>
					<strong>{mod.name}</strong> doesn't have a readme. Try
					<a class="link" href={mod.repo} target="_blank" rel="noopener noreferrer"
						>checking the source code</a
					> to learn more about the mod.
				</p>
			{/if}
		</div>
		<div class="shrink-0 md:w-52 mx-auto">
			<div class="hidden md:block mb-4">
				<ModInfo {mod} />
				{#if headingStructure && headingStructure.length > 1}
					<TableOfContents headings={headingStructure} />
				{/if}
			</div>
			<RelatedMods {mod} {modList} />
		</div>
	</div>
	<Comments id="mod: {mod.uniqueName}" />
</PageContainer>
