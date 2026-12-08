import type { Vector2 } from '../math';
import type { CanvasDrawer } from './canvasDrawer';

export function attachDefaultControls(canvasDrawer: CanvasDrawer, canvas: HTMLCanvasElement) {
	function scaleOnPoint(clientPoint: Vector2, delta: number) {
		const prevPoint = canvasDrawer.screenCoordsToCanvasCoords(clientPoint);

		canvasDrawer.scale = canvasDrawer.scale * 10 ** delta;

		const nextPoint = canvasDrawer.screenCoordsToCanvasCoords(clientPoint);

		const deltaV = [
			(nextPoint[0] - prevPoint[0]) * canvasDrawer.scale,
			(nextPoint[1] - prevPoint[1]) * -canvasDrawer.scale
		];

		canvasDrawer.pivotPoint = [
			canvasDrawer.pivotPoint[0] + deltaV[0],
			canvasDrawer.pivotPoint[1] + deltaV[1]
		];

		canvasDrawer.redraw();
	}

	canvas.addEventListener('wheel', (ev) => {
		if (ev.ctrlKey) {
			ev.preventDefault();
			ev.stopPropagation();

			scaleOnPoint([ev.clientX, ev.clientY], -ev.deltaY / 10000);
		}
	});

	let prevMouseMovementStartPoint: Vector2 = [0, 0];
	let dragScaleStarted = false;

	canvas.addEventListener('mousemove', (ev) => {
		// console.log(ev.buttons ^ 4);
		const middlePressed = !(ev.buttons ^ 4);

		if (!ev.ctrlKey) {
			dragScaleStarted = false;
		}

		if (middlePressed) {
			ev.preventDefault();
			ev.stopPropagation();

			if (ev.ctrlKey) {
				if (!dragScaleStarted) {
					dragScaleStarted = true;
					prevMouseMovementStartPoint = [ev.clientX, ev.clientY];
					return;
				}

				scaleOnPoint(prevMouseMovementStartPoint, ev.movementY / 1000);
			} else {
				canvasDrawer.pivotPoint = [
					canvasDrawer.pivotPoint[0] + ev.movementX,
					canvasDrawer.pivotPoint[1] + ev.movementY
				];

				canvasDrawer.redraw();
			}
		}
	});
}
