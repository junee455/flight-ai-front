import { clampFloat } from '../utils';
import { detMatrix2, getRotationMatrix2, multiplyMatrixVector2 } from './matrix';
import type { Polygon2, Transform, Vector2 } from './types';
import { v2_len, v2_add, v2_sub, v2_dot, v2_normalize, v2_mulScalar, v2_rotate } from './vector';

export function isPointInsidePolygon(point: Vector2, polygon: Polygon2) {
	let prevPoint = polygon[0];

	let sign = Math.sign(detMatrix2([...v2_sub(point, prevPoint), ...v2_sub(polygon[1], prevPoint)]));

	for (let i = 1; i < polygon.length + 1; i++) {
		const nextPoint = polygon[i % polygon.length];

		const newSign = Math.sign(
			detMatrix2([...v2_sub(point, prevPoint), ...v2_sub(nextPoint, prevPoint)])
		);

		if (newSign === 0) {
			return true;
		}

		if (newSign !== sign) {
			return false;
		}

		prevPoint = nextPoint;
	}

	return true;
}

export function transformPolygon(polygon: Polygon2, transform: Transform) {
	const rotationMrx = getRotationMatrix2(transform.rotation);

	const polygonTransformed = polygon.map((point) => {
		const scaledPoint = [point[0] * transform.scale[0], point[1] * transform.scale[1]] as Vector2;

		return v2_add(multiplyMatrixVector2(scaledPoint, rotationMrx), transform.origin);
	});

	return polygonTransformed;
}

export function diffLengthPoint2(a: Vector2, b: Vector2) {
	return v2_len(v2_sub(a, b));
}

export function findClosestPoint(p: Vector2, points: Vector2[]) {
	const distances = points
		.map((pp, i) => ({
			distance: diffLengthPoint2(p, pp),
			point: pp
		}))
		.sort((a, b) => a.distance - b.distance);

	return distances[0].point;
}

export function buildConvexPolytope(points: Vector2[], tolerance = 0): Polygon2 {
	let result: Polygon2 = [];

	let startPoint: Vector2 = points[0];

	points.slice(1).forEach((p) => {
		if (p[1] > startPoint[1]) {
			startPoint = p;
		}
	});

	result.push(startPoint);

	let nextDirection: Vector2 = [-1, 0];

	let shouldBreak = false;

	let greatestDotProduct = -2;

	let iterations = 0;

	let potentialNext: Vector2;

	while (!shouldBreak) {
		iterations++;

		if (iterations > 1000) {
			shouldBreak = true;
		}

		points.forEach((p) => {
			if (result.slice(1).includes(p)) {
				return;
			}

			const _p = v2_normalize(v2_sub(p, startPoint));

			const nextDP = v2_dot(nextDirection, _p);

			if (nextDP > greatestDotProduct) {
				potentialNext = p;
				greatestDotProduct = nextDP;
			}
		});

		if (potentialNext! === result[0]) {
			return result;
		}

		result.push(potentialNext! as Vector2);
		nextDirection = v2_normalize(v2_sub(potentialNext!, startPoint));
		startPoint = potentialNext!;

		greatestDotProduct = -2;
	}

	return result;
}

export function doSegmentsIntersect(segments: [Vector2, Vector2, Vector2, Vector2]) {
	const segOne = [segments[0], segments[1]];
	const segTwo = [segments[2], segments[3]];

	const dirSegOne = v2_sub(segOne[1], segOne[0]);

	const dirSegTwo = v2_sub(segTwo[1], segTwo[0]);

	let detOne = detMatrix2([...dirSegOne, ...v2_sub(segTwo[0], segOne[0])]);

	let detTwo = detMatrix2([...dirSegOne, ...v2_sub(segTwo[1], segOne[0])]);

	const firstIntersect =
		Math.sign(detTwo) !== Math.sign(detOne) ||
		Math.abs(detOne) <= Number.EPSILON ||
		Math.abs(detTwo) <= Number.EPSILON;

	detOne = detMatrix2([...dirSegTwo, ...v2_sub(segOne[0], segTwo[0])]);

	detTwo = detMatrix2([...dirSegTwo, ...v2_sub(segOne[1], segTwo[0])]);

	const secondIntersect =
		Math.sign(detTwo) !== Math.sign(detOne) ||
		Math.abs(detOne) <= Number.EPSILON ||
		Math.abs(detTwo) <= Number.EPSILON;

	return firstIntersect && secondIntersect;
}

export function isConvex(line: Vector2[], tolerance = 0) {
	const convexPolytope = buildConvexPolytope(line);

	const isConvex = line.length === convexPolytope.length;

	let pointsInside: Vector2[] = [];

	let pointsInsideIndices: number[] = [];

	if (!isConvex) {
		for (let i = 0; i < line.length; i++) {
			if (!convexPolytope.includes(line[i])) {
				pointsInside.push(line[i]);
				pointsInsideIndices.push(i);
			}
		}
	}

	return {
		isConvex,
		convexPolytope,
		pointsInside,
		pointsInsideIndices
	};
}

export function generateRandomPoints(n: number, range: Vector2) {
	let polygon: Polygon2 = [];

	for (let i = 0; i < n; i++) {
		polygon.push([
			Math.random() * range[0] - range[0] / 2,
			Math.random() * range[1] - range[1] / 2
		]);
	}

	return polygon;
}

export function getSupportPoint(polygon: Polygon2, direction: Vector2): Vector2 {
	let greatestProduct = v2_dot(direction, polygon[0]);
	let greatestProductVector: Vector2 = polygon[0];

	for (let i = 0; i < polygon.length; i++) {
		const product = v2_dot(direction, polygon[i]);

		if (product > greatestProduct) {
			greatestProduct = product;
			greatestProductVector = polygon[i];
		}
	}

	return greatestProductVector;
}

export function polygonAverage(polygon: Polygon2) {
	let average: Vector2 = [0, 0];

	polygon.forEach((p) => {
		average = v2_add(average, p);
	});

	average = v2_mulScalar(average, 1 / polygon.length);

	return average;
}

export function translatePoints(points: Vector2[], dt: Vector2) {
	return points.map((p) => v2_add(p, dt));
}

export function rotatePoints(points: Vector2[], angle: number) {
	const rotationMatrix = getRotationMatrix2(angle);

	return points.map((p) => multiplyMatrixVector2(p, rotationMatrix));
}

export function findRotationBetweenVectors(v1: Vector2, v2: Vector2) {
	const nv1 = v2_normalize(v1);
	const nv2 = v2_normalize(v2);

	const cos = clampFloat(v2_dot(nv1, nv2), [-1, 1]);
	const sin = clampFloat(detMatrix2([...nv1, ...nv2]) || 1, [-1, 1]);

	return Math.acos(cos) * Math.sign(sin);
}
