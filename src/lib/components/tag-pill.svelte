<script lang="ts">
	interface Props {
		children?: import('svelte').Snippet;
	}

	let { children }: Props = $props();
</script>

<span class="px-1 rounded bg-dark text-sm border-dark text-light opacity-75" data-nosnippet>
	{@render children?.()}
</span>
