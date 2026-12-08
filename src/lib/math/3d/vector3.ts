import type { Vector3 } from './types';

export function v3_mulScalar(v: Vector3, s: number): Vector3 {
	return [v[0] * s, v[1] * s, v[2] * s];
}

export function v3_add(v1: Vector3, v2: Vector3): Vector3 {
	return [v1[0] + v2[0], v1[1] + v2[1], v1[2] + v2[2]];
}

export function v3_dot(v1: Vector3, v2: Vector3) {
	return v1[0] * v2[0] + v1[1] * v2[1] + v1[2] * v2[2];
}

export function v3_len(v: Vector3) {
	return v3_dot(v, v) ** 0.5;
}

export function v3_normalize(v: Vector3) {
	const len = v3_len(v);
	return v3_mulScalar(v, 1 / len);
}

export function v3_cross(v1: Vector3, v2: Vector3): Vector3 {
	return [
		v1[1] * v2[2] - v1[2] * v2[1],
		v1[2] * v2[0] - v1[0] * v2[2],
		v1[0] * v2[1] - v1[1] * v2[0]
	];
}
