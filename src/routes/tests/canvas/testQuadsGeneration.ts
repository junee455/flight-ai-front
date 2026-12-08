import type { CanvasDrawer } from '#lib/canvas/canvasDrawer.ts';
import {
	buildConvexPolytope,
	generateRandomPoints,
	v2_add,
	v2_dot,
	v2_mulScalar,
	v2_sub,
	type Polygon2,
	type Vector2
} from '#lib';
import { attachDefaultControls } from '#lib/canvas/defaultControls.ts';
import { Line, Point, Polygon } from '#lib/canvas/primitives.ts';
import { onMount } from 'svelte';
import { generateTriangleStripData } from './randomMesh/triangleStrip';





export function testQuadsGeneration(canvasDrawer: CanvasDrawer, rect: Vector2) {
	
	const randomPoints = generateRandomPoints(10, rect);

	const data = generateTriangleStripData();

	// canvasDrawer.primitives.push(
	// 	new Polygon({
	// 		points: buildConvexPolytope(randomPoints),
	// 		stroke: '#ffff00',
	// 		strokeWidth: 1
	// 	})
	// );


	// canvasDrawer.primitives.push(
	// 	...quads.map((t, i) => {
	// 		const color = `0${(i * 8 + 100).toString(16)}`.slice(-2);

	// 		const stroke = i % 2 ? `#00${color}00` : `#${color}0000`;

	// 		console.log(color);

	// 		return new Polygon({
	// 			points: t,
	// 			stroke,
	// 			strokeWidth: 4
	// 		});
	// 	})
	// );

	canvasDrawer.primitives.push(
		new Line({
			points: data.sideLeft,
			color: '#ff0000'
		})
	);

	canvasDrawer.primitives.push(
		new Line({
			points: data.sideRight,
			color: '#ff0000'
		})
	);

	canvasDrawer.primitives.push(
		new Line({
			points: data.centerLine,
			color: '#ff00ff',
			width: 1
		})
	);

	canvasDrawer.primitives.push(
		...data.triangleStrip.map(
			(p) =>
				new Point({
					point: p,
					size: 4,
					color: '#00ff00'
				})
		)
	);

	canvasDrawer.primitives.push(
		new Point({
			point: [0, 0],
			size: 4,
			color: '#fff'
		}),
		new Point({
			point: [0, 10],
			size: 4,
			color: '#00ff00'
		}),
		new Point({
			point: [10, 0],
			size: 4,
			color: '#ff0000'
		})
	);

	canvasDrawer.redraw();
}
