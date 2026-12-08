import type { Matrix2, Vector2 } from './types';

export function detMatrix2(mrx: Matrix2) {
	return mrx[0] * mrx[3] - mrx[1] * mrx[2];
}

export function rotationMatrixFromSinCos(sinus: number, cosinus: number): Matrix2 {
	return [cosinus, -sinus, sinus, cosinus];
}

export function getRotationMatrix2(angle: number): Matrix2 {
	const cos = Math.cos(angle);
	const sin = Math.sin(angle);

	return rotationMatrixFromSinCos(sin, cos);
}

export function multiplyMatrixVector2(point: Vector2, matrix: Matrix2): Vector2 {
	return [point[0] * matrix[0] + point[1] * matrix[1], point[0] * matrix[2] + point[1] * matrix[3]];
}
