<script module lang="ts">
	export type HelpMenuActions = 'Continue' | 'Help' | 'Respawn';

	export type PauseMenuProps = {
		onActionClick?: (action: HelpMenuActions) => void;
	};
</script>

<script lang="ts">
	const { onActionClick }: PauseMenuProps = $props();
</script>

<!-- svelte-ignore a11y_click_events_have_key_events -->
<!-- svelte-ignore a11y_no_static_element_interactions -->
<div class="pauseMenu" onclick={(ev) => ev.stopPropagation()}>
	<h2>Pause</h2>
	<button onclick={() => onActionClick?.('Continue')}> Continue </button>
	<button onclick={() => onActionClick?.('Respawn')}>Respawn</button>
	<button onclick={() => onActionClick?.('Help')}>Help</button>
</div>

<style lang="scss">
	.pauseMenu {
		width: 200px;

		h2 {
			margin: 0;
		}

		position: absolute;
		left: 32px;
		bottom: 32px;
		background-color: grey;

		padding: 16px;

		display: flex;
		flex-direction: column;
		gap: 8px;
		align-items: stretch;

		button {
			font-size: 20px;
		}
	}
</style>
