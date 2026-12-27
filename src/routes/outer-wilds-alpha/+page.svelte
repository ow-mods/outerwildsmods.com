<script lang="ts">
	import LinkButton from '#lib/components/button/link-button.svelte';
	import PageContainer from '#lib/components/page-container.svelte';
	import PageSectionColumns from '#lib/components/page-section/page-section-columns.svelte';
	import PageSectionDescription from '#lib/components/page-section/page-section-description.svelte';
	import PageSectionImage from '#lib/components/page-section/page-section-image.svelte';
	import PageSection from '#lib/components/page-section/page-section.svelte';
	import ModBrowser from '#lib/components/mod-browser.svelte';
	import type { PageData } from './$types';
	import { websiteUrl } from '#lib/helpers/constants';

	interface Props {
		data: PageData;
	}

	let { data }: Props = $props();
	const modList = $derived(data.modList);
	const tagList = $derived(data.tagList);

	const mods = $derived(modList.filter((mod) => mod.alpha));
</script>

<PageContainer
	title="Outer Wilds Alpha - Outer Wilds Mods"
	description="Download Outer Wilds Alpha. Find all of the available mods for the Alpha version of Outer Wilds."
	imageUrl="{websiteUrl}/images/alpha.webp"
	imageWidth={700}
	imageHeight={400}
	maxWidthClass="max-w-[1260px]"
>
	<PageSection title="Outer Wilds Alpha" id="alpha" isNarrow>
		<PageSectionColumns>
			<PageSectionImage
				imageUrl="/images/alpha.webp"
				title="Outer Wilds Alpha"
				width={679}
				height={388}
			/>
			<PageSectionDescription
				description="While Outer Wilds was still in development, an Alpha release was made available for download. The files are no longer available on the official website, but can be obtained using the Wayback Machine."
			/>
		</PageSectionColumns>
		<div class="mt-4">
			<LinkButton href="https://archive.org/details/outer-wilds-alpha-1-2" isExternal>
				Download the Outer Wilds Alpha 1.2 via Wayback Machine
			</LinkButton>
			<div class="text-center m-4">or</div>
			<LinkButton href="https://archive.org/details/outer-wilds-alpha-demo-pc" isExternal>
				Download the Outer Wilds Alpha Demo via Wayback Machine
			</LinkButton>
			<div class="text-center m-4">
				(Tech Demo requires <a class="link" href="/mods/spoilerquarantinerelease"
					>Spoiler Quarantine Release</a
				>)
			</div>
		</div>
	</PageSection>
	<PageSection title="Mods for Outer Wilds Alpha" id="mods">
		<p>
			The <a class="link" href="/mod-manager#legacy-manager">Legacy Mod Manager</a> also supports the
			Alpha version of Outer Wilds. To install mods with it, go to the legacy manager settings and change
			the "Game version to use" setting.
		</p>
		<ModBrowser {mods} {tagList} />
	</PageSection>
</PageContainer>
