<script lang="ts">
	import type { LayoutProps } from './$types';

	import './global.scss';

	let { children }: LayoutProps = $props();
</script>

{@render children()}
