<script lang="ts">
	type UserID = string;

	type User = {
		id: UserID;
		pwd: string;
	};

	let newUserData = $state<User>();

	let error = $state<string>();

	async function onRegister() {
		const req = await fetch(`/api/register`, {
			method: 'POST'
		});

		try {
			const json = await req.json();
			newUserData = json;
		} catch (e) {
			error = `${e}`;
		}
	}
</script>

{#if !newUserData}
	<div>no registered</div>
{:else}
	<div>User data: {JSON.stringify(newUserData)}</div>
{/if}

{#if error}
	<div>{error}</div>
{/if}

<button onclick={onRegister}>Register</button>
