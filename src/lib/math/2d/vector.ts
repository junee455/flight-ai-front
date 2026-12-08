import { multiplyMatrixVector2, getRotationMatrix2 } from './matrix';
import type { Transform, Vector2 } from './types';

export function v2_len(vector: Vector2) {
	return Math.sqrt(vector[0] * vector[0] + vector[1] * vector[1]);
}

export function v2_normalize(vector: Vector2): Vector2 {
	const len = v2_len(vector);

	if (len < Number.EPSILON) {
		return [0, 0];
	}

	return [vector[0] / len, vector[1] / len];
}

export function v2_dot(a: Vector2, b: Vector2) {
	return a[0] * b[0] + a[1] * b[1];
}

// a - b
export function v2_sub(a: Vector2, b: Vector2): Vector2 {
	return [a[0] - b[0], a[1] - b[1]];
}

export function v2_add(...vectors: Vector2[]): Vector2 {
	return vectors.reduce((p, c) => [p[0] + c[0], p[1] + c[1]], [0, 0]);
}

export function v2_mul(vector: Vector2, scale: Vector2): Vector2 {
	return [vector[0] * scale[0], vector[1] * scale[1]];
}

export function v2_mulScalar(point: Vector2, scalar: number): Vector2 {
	return [point[0] * scalar, point[1] * scalar];
}

export function v2_rotate(vector: Vector2, angle: number): Vector2 {
	return multiplyMatrixVector2(vector, getRotationMatrix2(angle));
}

export function v2_transform(point: Vector2, transform: Transform) {
	const rotationMrx = getRotationMatrix2(transform.rotation);

	const scaledPoint = [point[0] * transform.scale[0], point[1] * transform.scale[1]] as Vector2;

	return v2_add(multiplyMatrixVector2(scaledPoint, rotationMrx), transform.origin);
}
