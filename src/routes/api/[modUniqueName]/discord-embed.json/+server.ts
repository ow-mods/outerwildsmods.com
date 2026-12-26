import { error, json, type RequestHandler } from '@sveltejs/kit';
import { getModList, getModPreviewImageUrl, type Mod } from '#lib/helpers/api/get-mod-list';
import { websiteUrl } from '#lib/helpers/constants';
import { getModAuthorIcon } from '#lib/helpers/get-mod-author-icon';

const maxPayloadBytes = 3000;

const encoder = new TextEncoder();
const byteLength = (text: string) => encoder.encode(text).length;

const buildComponent = (mod: Mod, description: string) => {
	const bannerUrl = getModPreviewImageUrl(mod);
	const modUrl = `${websiteUrl}/mods/${mod.slug}/`;

	return {
		type: 17,
		accent_color: 0xe8742a,
		components: [
			{
				type: 10,
				content: `# <:owmods:1586409965697110016> [${mod.name}](${modUrl})\n-# *${getModAuthorIcon(mod)} ${mod.authorDisplay ?? mod.author}*`,
			},

			{ type: 10, content: description },

			{ type: 12, items: [{ media: { url: bannerUrl } }] },

			{ type: 10, content: `-# <:github:1085179483784499260> [Source Code](${mod.repo})` },
		],
	};
};

const getDiscordEmbedPayload = (mod: Mod) => {
	let description = mod.description;
	let component = buildComponent(mod, description);

	while (byteLength(JSON.stringify({ component })) > maxPayloadBytes) {
		const nextDescription = `${description.slice(0, Math.max(0, description.length - 20)).trimEnd()}…`;
		if (nextDescription === description) break;
		description = nextDescription;
		component = buildComponent(mod, description);
	}

	return { component };
};

type Params = {
	modUniqueName: string;
};

export const prerender = true;

export async function entries() {
	const modList = await getModList();

	return modList.map(({ uniqueName }) => ({ modUniqueName: uniqueName }));
}

export const GET: RequestHandler<Params> = async ({ params, fetch }) => {
	const { modUniqueName } = params;

	const modList = (await (await fetch('/api/mods.json')).json()) as Mod[];

	const mod = modList.find(({ uniqueName }) => uniqueName === modUniqueName);

	if (!mod) {
		error(404, `Failed to find mod ${modUniqueName}`);
	}

	return json(getDiscordEmbedPayload(mod));
};
