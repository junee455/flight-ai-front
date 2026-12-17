<script lang="ts">
	import { tick, untrack } from 'svelte';
	import type { ChatStream, Message } from './types';

	let {
		stream,
		focused = false,
		onBlur
	}: {
		stream?: ChatStream;
		focused?: boolean;
		onBlur?: () => void;
	} = $props();

	let messagesEl = $state<HTMLDivElement>();

	let inputEl = $state<HTMLInputElement>();

	let messages = $state<Message[]>([]);

	let textInput = $state('');

	let showWidget = $state(focused);

	const widgetPopupTimeMs = 1500;

	$effect(() => {
		if (showWidget && !focused) {
			const timeout = setTimeout(() => (showWidget = false), widgetPopupTimeMs);
			return () => clearTimeout(timeout);
		}

		if (focused) {
			showWidget = true;
		} else {
			const timeout = setTimeout(() => (showWidget = false), widgetPopupTimeMs);
			return () => clearTimeout(timeout);
		}
	});

	const sendMessage = async () => {
		if (!textInput.trim().length) {
			textInput = '';
			inputEl?.blur();
			onBlur?.();
			return;
		}

		await fetch('/api/messages/send', {
			method: 'POST',
			body: JSON.stringify({ message: textInput })
		});
		textInput = '';
	};

	$effect(() => {
		if (stream) {
			const subscriber = (s: Message[]) => {
				messages?.push(...s);
				showWidget = true;

				tick().then(() => {
					if (messagesEl) {
						messagesEl.scrollTop = messagesEl.scrollHeight * 2;
					}
				});
			};

			untrack(() => {
				stream.subscribe(subscriber);
			});
		}
	});

	$effect(() => {
		if (showWidget && inputEl) {
			inputEl.focus();
		}
	});
</script>

{#if showWidget}
	<div class="chat">
		<div bind:this={messagesEl} class="messages">
			{#if !messages.length}
				<div class="message">No messages yet</div>
			{/if}

			{#each messages as msg (msg.id)}
				<div class="message">
					<div>{msg.userName}:</div>
					<div>{msg.message}</div>
				</div>
			{/each}
		</div>

		{#if focused}
			<input
				bind:this={inputEl}
				bind:value={textInput}
				onblur={() => {
					if (focused && inputEl) {
						inputEl.focus();
					}
				}}
				placeholder="press Enter to send"
				onkeydown={(ev) => {
					if (ev.code === 'Enter') {
						console.log('capture game chat');
						ev.preventDefault();
						sendMessage();
					}
				}}
			/>
		{/if}
	</div>
{/if}

<style lang="scss">
	input {
		outline: none;
		border: none;
		box-shadow: none;
		background-color: transparent;
		color: white;
	}

	.chat {
		position: absolute;
		left: 0;
		bottom: 0;

		pointer-events: all;

		padding: 16px;
		background-color: rgba(black, 0.7);

		width: 400px;
		max-height: 400px;

		display: flex;
		flex-direction: column;
		gap: 16px;

		overflow: hidden;

		.messages {
			flex-grow: 1;

			display: grid;
			grid-template-columns: fit-content(200px) auto;

			overflow-y: auto;

			gap: 8px;
		}
	}

	.message {
		padding: 6px;
		display: contents;

		color: white;

		div:first-child {
			white-space: nowrap;
			overflow-x: hidden;
		}

		:first-child {
			text-align: right;
			margin-right: 8px;
			color: darkgray;
		}
	}
</style>
