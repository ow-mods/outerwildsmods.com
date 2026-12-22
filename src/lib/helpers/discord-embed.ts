import { websiteUrl } from '#lib/helpers/constants';
import type { Mod } from '#lib/helpers/api/get-mod-list';

const maxPayloadBytes = 3000;

const byteLength = (text: string) => new TextEncoder().encode(text).length;

const serialize = (payload: unknown) => JSON.stringify(payload).replaceAll('<', '\\u003c');

const buildPayload = (mod: Mod, description: string) => {
	const iconUrl = mod.imageUrl;
	const bannerUrl = mod.openGraphImageUrl ?? mod.imageUrl;
	const modUrl = `${websiteUrl}/mods/${mod.uniqueName}/`;

    const updatedDate = new Date(mod.repoUpdatedAt);
    const updated = Number.isNaN(updatedDate.getTime())
        ? ''
        : ` · 🕐 Updated ${updatedDate.toLocaleDateString('en-US', { // discord is no want the <t: > thingy :((
                year: 'numeric',
                month: 'short',
                day: 'numeric',
                timeZone: 'UTC',
            })}`;

    const title = {
        type: 10,
        content: `# ${mod.name}\n*by ${mod.authorDisplay}*`,
    };

	return {
		component: {
			type: 17,
			accent_color: 0xe8742a,
			components: [
				iconUrl
					? { type: 9, components: [title], accessory: { type: 11, media: { url: iconUrl } } }
					: title,

				{ type: 10, content: description },

				{
					type: 10,
					content: `📥 **${mod.formattedDownloadCount}** downloads · 🛠️ **${mod.formattedInstallCountWithRequired}** monthly installs${updated}`,
				},

				...(bannerUrl ? [{ type: 12, items: [{ media: { url: bannerUrl } }] }] : []),

				{ type: 14, spacing: 1, divider: true },

				{
					type: 1,
					components: [
						{ type: 2, style: 5, label: 'View mod page', url: modUrl, emoji: { name: '🪐' } },
						{ type: 2, style: 5, label: 'Download', url: mod.downloadUrl, emoji: { name: '⬇️' } },
						{ type: 2, style: 5, label: 'Source', url: `https://github.com/${mod.repo}`, emoji: { name: '💻' } },
					],
				},

				{ type: 10, content: '*Outer Wilds Mods*' },
			],
		},
	};
};

export const getDiscordEmbedJson = (mod: Mod): string => {
	let description = mod.description;
	let json = serialize(buildPayload(mod, description));

	while (byteLength(json) > maxPayloadBytes && description.length > 0) {
		description = `${description.slice(0, Math.max(0, description.length - 20)).trimEnd()}…`;
		json = serialize(buildPayload(mod, description));
	}

	return json;
};