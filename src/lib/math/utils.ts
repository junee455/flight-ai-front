import type { Vector2 } from './2d';

export function clampFloat(val: number, range: Vector2) {
	return Math.min(Math.max(range[0], val), range[1]);
}
