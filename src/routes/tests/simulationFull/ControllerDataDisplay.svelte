<script lang="ts">
	import * as THREE from 'three';

	import type {
		PlaneDirectionController,
		PlayerControllerData
	} from './simulation/planeDirectionController';
	import { untrack } from 'svelte';

	type ControllerDataDisplayProps = {
		controller: PlayerControllerData;
		stepDt: number;
	};

	let { controller, stepDt }: ControllerDataDisplayProps = $props();

	let dataPoints: PlayerControllerData[] = $state([]);
	// = [...(dataPoints || []), controller.desiredDirection];
	$effect(() => {
		const dataPoint = { ...controller };

		untrack(() => {
			dataPoints = [...dataPoints, dataPoint].slice(-100);
		});
	});
</script>

<br />

<div class="flex">
	<div class="chart x">
		{#each dataPoints as dp, i (i)}
			<p
				style={`
left: ${i}px;
bottom: ${dp.direction.x * 50 + 50}px;
background-color: white;
`}
			></p>
			<p
				style={`
left: ${i}px;
bottom: ${dp.desiredDirection.x * 50 + 50}px;
`}
			></p>
		{/each}
	</div>

	<div class="chart y">
		{#each dataPoints as dp, i (i)}
			<p
				style={`
left: ${i}px;
bottom: ${dp.direction.y * 50 + 50}px;
background-color: white;
`}
			></p>
			<p
				style={`
left: ${i}px;
bottom: ${dp.desiredDirection.y * 50 + 50}px;
`}
			></p>
		{/each}
	</div>

	<div class="chart z">
		{#each dataPoints as dp, i (i)}
			<p
				style={`
left: ${i}px;
bottom: ${dp.direction.z * 50 + 50}px;
background-color: white;
`}
			></p>
			<p
				style={`
left: ${i}px;
bottom: ${dp.desiredDirection.z * 50 + 50}px;
`}
			></p>
		{/each}
	</div>
</div>

<div class="flex">
	<div>
		<div>Maneuver diff</div>

		<div class="chart">
			{#each dataPoints as dp, i (i)}
				<p
					style={`
left: ${i}px;
bottom: ${(dp.maneuverDiff / Math.PI) * 50 + 50}px;
background-color: white;
`}
				></p>
			{/each}
			<p
				style={`
left: 100px;
bottom: 50px;
background-color: red;
`}
			></p>
		</div>
	</div>

	<div>
		<div>Roll diff</div>
		<div class="chart">
			{#each dataPoints as dp, i (i)}
				<p
					style={`
left: ${i}px;
bottom: ${(dp.rollDiff / Math.PI) * 50 + 50}px;
background-color: white;
`}
				></p>
			{/each}

			<p
				style={`
left: 100px;
bottom: 50px;
background-color: red;
`}
			></p>
		</div>
	</div>
</div>

<style lang="scss">
	.flex {
		display: flex;
		flex-direction: row;
		gap: 8px;
	}

	.chart {
		padding: 4px;

		position: relative;
		box-sizing: border-box;

		width: 100px;
		height: 100px;

		&.x {
			p {
				background-color: red;
			}
		}
		&.y {
			p {
				background-color: green;
			}
		}
		&.z {
			p {
				background-color: blue;
			}
		}

		p {
			margin: 0;
			padding: 0;

			box-sizing: border-box;

			width: 2px;
			height: 2px;
			content: '';
			position: absolute;
		}
	}
</style>
