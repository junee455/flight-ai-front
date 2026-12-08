<script lang="ts">
	import { CanvasDrawer, type Primitive } from '#lib/canvas/canvasDrawer.ts';
	import { attachDefaultControls } from '#lib/canvas/defaultControls.ts';
	import { onMount } from 'svelte';
	import { testQuadsGeneration } from './testQuadsGeneration';
	import { Line, Point, Polygon } from '#lib/canvas/primitives.ts';
	import {
		buildConvexPolytope,
		generateRandomPoints,
		rotatePoints,
		translatePoints,
		v2_add,
		v2_mulScalar,
		v2_rotate,
		type Polygon2,
		type Vector2
	} from '#lib';
	import { drawChart, Perlin1D } from './chart';
	import { DefendingBotAI } from './simulation/bots';
	import { AttackingBotAI } from './simulation/attackBot';
	import { Bullet } from './simulation/bullet';

	let canvas: HTMLCanvasElement | undefined;

	onMount(() => {
		if (!canvas) {
			return;
		}

		const rect = canvas.getBoundingClientRect();

		const canvasWidth = rect.width;
		const canvasHeight = rect.height;

		const canvasDrawer = new CanvasDrawer(canvas);

		attachDefaultControls(canvasDrawer, canvas);

		canvasDrawer.scale = 1;

		canvasDrawer.pivotPoint = [canvasWidth / 2, canvasHeight / 2];

		canvasDrawer.clear();

		// drawChart(canvasDrawer, canvas);

		// return;

		// testQuadsGeneration(canvasDrawer, [canvasWidth, canvasHeight]);

		const randomPoint = new Point({
			point: [0, 0],
			color: '#ffff00',
			size: 4
		});

		const planePoints: Polygon2 = [
			[0, 0],
			[-8, 12],
			[20, 0],
			[-8, -12],
			[0, 0]
		];

		const defendingBot = new Polygon({
			points: planePoints,
			fill: '#f00'
		});

		const attackingBot = new Polygon({
			points: planePoints,
			fill: '#0f0'
		});

		const defendingBotAI = new DefendingBotAI();

		const attackingBotAI = new AttackingBotAI(canvasDrawer);

		attackingBotAI.track(defendingBotAI);

		canvasDrawer.primitives.push(randomPoint, defendingBot, attackingBot);

		// let angle = 0;

		// const noise1D = new Perlin1D(20);

		let simulationTick = 0;
		// let intervalTick = 0;

		// const lerp = (a: number, b: number, dt: number) => (b - a) * dt + a;

		// let botPosition: Vector2 = [0, 0];

		// const randomPointInterval = setInterval(() => {
		// 	randomPoint.point = [Math.random() * 1500 - 750, Math.random() * 800 - 400];
		// }, 1000 / 30);

		let timeTotal = 0;

		// generate asteroids

		for (let i = 0; i < 10; i++) {
			let asteroid = buildConvexPolytope(generateRandomPoints(10, [-100, 100]));

			const positionRange = [2000, 1000];

			let position: Vector2 = [
				Math.random() * positionRange[0] - positionRange[0] / 2,
				Math.random() * positionRange[1] - positionRange[1] / 2
			];

			asteroid = translatePoints(asteroid, position);

			canvasDrawer.primitives.push(
				new Polygon({
					points: asteroid,
					fill: '#555'
				})
			);
		}

		const waypoint = new Point({
			point: [0, 0],
			color: '#ffff00',
			size: 4
		});

		canvasDrawer.primitives.push(waypoint);

		const intervalSimulation = setInterval(() => {
			const dt = 100 / 1000;

			timeTotal += dt;

			attackingBotAI.step(dt, timeTotal);
			defendingBotAI.step(dt, timeTotal);
		}, 10);

		const intervalRedraw = setInterval(() => {
			// 	intervalTick = intervalTick + 1;

			// 	angle += (noise1D.val(intervalTick * 0.2) - 0.5) * 0.4;

			// 	let direction = v2_rotate([1, 0], angle);

			// 	botPosition = v2_add(botPosition, v2_mulScalar(direction, 4));

			// 	const rotated = rotatePoints(planePoints, angle);

			attackingBot.points = translatePoints(
				// planePoints,
				rotatePoints(planePoints, attackingBotAI.rotation),
				attackingBotAI.position
			);

			defendingBot.points = translatePoints(
				// planePoints,
				rotatePoints(planePoints, defendingBotAI.rotation),
				defendingBotAI.position
			);

			waypoint.point = defendingBotAI.trackingPoint;

			canvasDrawer.redraw();
		}, 30);

		return () => {
			clearInterval(intervalSimulation);
			clearInterval(intervalRedraw);
		};
	});
</script>

<canvas bind:this={canvas}></canvas>

<h1>Canvas test</h1>

<style lang="scss">
	:global(body, html) {
		margin: 0;
		padding: 0;
	}

	h1 {
		margin: 0;
		position: relative;
		color: white;
	}

	canvas {
		position: fixed;
		width: 100%;
		height: 100%;
		top: 0;
		left: 0;
	}
</style>
