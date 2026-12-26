<script lang="ts">
	interface Props {
		clicked?: boolean;
		title?: string;
		children?: import('svelte').Snippet;
	}

	let { clicked = $bindable(false), title = '', children }: Props = $props();

	let snippet: HTMLDivElement;

	const copyText = () => {
		navigator.clipboard.writeText(snippet.innerText);
		clicked = true;
		setTimeout(() => (clicked = false), 500);
	};
</script>

<div>
	<div class="flex justify-between items-end gap-2">
		<span>{title}</span>
		<button
			class="button link hover:bg-background bg-dark justify-center gap-1 px-2 py-0.5 text-xs"
			onclick={copyText}
			aria-label="Copy code snippet to clipboard"
		>
			<span>{clicked ? '✅' : '📋'}</span>
			<span>Copy</span>
		</button>
	</div>
	<div
		bind:this={snippet}
		class="text-xs text-light bg-darker opacity-60 p-1 rounded break-words block whitespace-pre-wrap text-left w-full font-mono select-text"
	>
		{@render children?.()}
	</div>
</div>
