import { v2_mul, v2_mulScalar, type Vector2 } from '#lib';
import type { CanvasDrawer } from '#lib/canvas/canvasDrawer.ts';
import { Line, Point } from '#lib/canvas/primitives.ts';
import { scale } from 'svelte/transition';

function lerp(a: number, b: number, dt: number) {
	return (b - a) * dt + a;
}

function quinticFade(t: number) {
	return 6 * t ** 5 - 15 * t ** 4 + 10 * t ** 3;
}

function qubicSmooth(t: number) {
	return 3 * t * t - 2 * t * t * t;
}

export class Perlin1D {
	points: number[] = [];

	constructor(numPoints: number) {
		this.points = new Array(numPoints).fill(0).map(() => Math.random());
	}

	val(x: number) {
		const index = x | 0;

		const p1 = this.points[index % this.points.length];
		const p2 = this.points[(index + 1) % this.points.length];

		const y = lerp(p1, p2, x - index);

		const height = p2 - p1;
		const offset = p1;

		return quinticFade((y - offset) / height) * height + offset;
	}
}

export function drawChart(canvasDrawer: CanvasDrawer, canvas: HTMLCanvasElement) {
	const numPoints = 20;
	const resolution = 20;
	const scaleX = 4;
	const scaleY = 10;

	const noise = new Perlin1D(10);

  let points: Vector2[] = [];
  
	for (let i = 0; i < 4000; i+=8) {
    points.push(v2_mulScalar([i / 100,  noise.val(i / 100) * 4], 200));
	}

  canvasDrawer.primitives.push(
			new Line({
				points,
				color: '#f00',
			})
		);

	canvasDrawer.redraw();
}
