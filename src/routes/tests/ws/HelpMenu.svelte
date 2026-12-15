<script lang="ts">
	type HelpMenuProps = {
		onClose?: () => void;
		open?: boolean;
	};

	const { onClose, open = false }: HelpMenuProps = $props();

	const mouseControls: [string, string][] = [
		['Mouse', 'aim'],
		['LMB', 'shoot'],
		['RMB', 'zoom']
	];

	const controls: [string, string][] = [
		['W', 'pitch up'],
		['S', 'pitch down'],

		['A', 'roll left'],
		['D', 'roll right'],

		['Q', 'rudder left'],
		['E', 'rudder right'],

		['R', 'throttle up'],
		['F', 'throttle down'],

		['C', 'free view'],
		['Esc', 'pause']
	];
</script>

{#if open}
	<!-- svelte-ignore a11y_click_events_have_key_events -->
	<!-- svelte-ignore a11y_no_static_element_interactions -->
	<div
		onclick={(ev) => {
			ev.stopPropagation();
		}}
		class="helpMenu"
	>
		<h2>Help</h2>

		<div class="keys">
			{#snippet HelpRow(key: string, annotation: string)}
				<div class="helpRow">
					<div class="key">{key}</div>
					<div>- {annotation}</div>
				</div>
			{/snippet}

			<div>
				{#each mouseControls as controlRow, i}
					{@render HelpRow(controlRow[0], controlRow[1])}
				{/each}
			</div>

			<div>
				{#each controls as controlRow, i}
					{@render HelpRow(controlRow[0], controlRow[1])}
					{#if i % 2}
						<br />
					{/if}
				{/each}
			</div>
		</div>

		<button onclick={onClose}> Close </button>
	</div>
{/if}

<style lang="scss">
	.controls {
		display: flex;
		flex-direction: row;
		gap: 32px;

		align-items: center;
	}

	.keys {
		display: flex;
		flex-direction: row;
		gap: 32px;

		& > div {
			display: flex;
			flex-direction: column;
			gap: 8px;

			br {
				height: 0;
			}
		}
	}

	.mouse {
		scale: 0.8;

		width: 100px;
		height: 150px;

		background-color: #333;
		border-radius: 32px;

		content: '';

		display: flex;
		flex-direction: row;
		justify-content: space-between;

		.btn {
			border: 3px solid grey;
			content: '';
			width: 32px;
			height: 48px;
			margin: -3px;
		}

		.wheel {
			margin-top: 8px;
			border: 3px solid grey;
			width: 12px;
			height: 32px;
		}
	}

	.keyboardGrid {
		display: grid;
		grid-template-columns: repeat(4, auto);
		gap: 6px;

		.row2 {
			display: contents;

			div {
				margin-left: 12px;
				margin-right: -12px;
			}
		}

		.row3 {
			display: contents;

			div {
				margin-left: 24px;
				margin-right: -24px;
			}
		}
	}

	.key {
		min-width: 32px;
		min-height: 32px;

		padding: 6px;

		border-radius: 2px;
		background-color: #333;
		color: white;
		display: flex;
		flex-direction: row;
		justify-content: space-around;
		align-items: center;
	}

	.helpRow {
		display: flex;
		flex-direction: row;
		gap: 16px;
		align-items: center;

		font-size: 20px;
	}

	.helpMenu {
		h2,
		h4 {
			margin: 0;
		}

		min-width: 200px;

		padding: 16px;
		position: absolute;
		top: 200px;
		left: 50%;
		transform: translateX(-50%);

		background-color: grey;
		display: flex;
		flex-direction: column;
		gap: 8px;
	}
</style>
