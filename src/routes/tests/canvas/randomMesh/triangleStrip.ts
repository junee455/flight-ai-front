import { v2_add, v2_dot, v2_mulScalar, v2_sub, type Polygon2, type Vector2 } from '#lib';

interface TriangleStripOptions {
	start: Vector2;
	direction: Vector2;
	length: number;
	width: number;
	segments: number;

	// Maximum random change in direction, in radians.
	curvature?: number;

	// Random variation in width (0..1).
	widthVariation?: number;
}

function randomRange(min: number, max: number): number {
	return min + Math.random() * (max - min);
}

function generateTriangleStrip(options: TriangleStripOptions): Vector2[] {
	const {
		start,
		direction,
		length,
		width,
		segments,
		curvature = 0.15,
		widthVariation = 0.2
	} = options;

	const vertices: Vector2[] = [];

	let position = start;
	let angle = Math.atan2(direction[1], direction[0]);

	const step = length / segments;

	for (let i = 0; i <= segments; i++) {
		// Slightly randomize strip width.
		const w = width * (1 + randomRange(-widthVariation, widthVariation));

		// Perpendicular direction.
		const normal: Vector2 = [-Math.sin(angle), Math.cos(angle)];

		const offset = v2_mulScalar(normal, w * 0.5);

		const left = v2_add(position, offset);
		const right = v2_sub(position, offset);

		vertices.push(left, right);

		// Advance along the centerline.
		position = v2_add(position, v2_mulScalar([Math.cos(angle), Math.sin(angle)], step));

		// Randomly change direction.
		angle += randomRange(-curvature, curvature);
	}

	return vertices;
}

function v2_triangleCircumcenter(a: Vector2, b: Vector2, c: Vector2): Vector2 | null {
	const ab = v2_sub(b, a);
	const ac = v2_sub(c, a);

	const abLenSq = v2_dot(ab, ab);
	const acLenSq = v2_dot(ac, ac);

	const det = 2 * (ab[0] * ac[1] - ab[1] * ac[0]);

	// Degenerate triangle.
	if (Math.abs(det) < 0) {
		return null;
	}

	const abMid = v2_mulScalar(v2_add(a, b), 0.5);

	const acMid = v2_mulScalar(v2_add(a, c), 0.5);

	const offset: Vector2 = [
		(abLenSq * ac[1] - acLenSq * ab[1]) / det,
		(ab[0] * acLenSq - ac[0] * abLenSq) / det
	];

	return v2_add(a, offset);
}

export function generateTriangleStripData() {
	let triangleStrip: Polygon2 = [];
	let tris: Polygon2[] = [];
	let quads: Polygon2[] = [];
	let sideLeft: Vector2[] = [];
	let sideRight: Vector2[] = [];
	let centerLine: Vector2[] = [];

	triangleStrip = generateTriangleStrip({
		start: [0, 0],
		direction: [0, 1],
		length: 3000,
		width: 100,
		segments: 30,
		curvature: 1,
		widthVariation: 0.2
	});

	function findCenterPoint(p1: Vector2, p2: Vector2) {
		return v2_add(v2_mulScalar(v2_sub(p1, p2), 0.5), p2);
	}

	for (let start = 0; start < triangleStrip.length - 2; start++) {
		const slice = triangleStrip.slice(start, start + 3) as [Vector2, Vector2, Vector2];

		tris.push([slice[0], slice[1], slice[2]]);
	}

	for (let start = 0; start < triangleStrip.length - 3; start += 2) {
		const slice = triangleStrip.slice(start, start + 4) as [Vector2, Vector2, Vector2, Vector2];

		quads.push([slice[0], slice[1], slice[3], slice[2]]);

		sideLeft.push(slice[0]);
		sideRight.push(slice[1]);

		const centerPoint = findCenterPoint(slice[0], slice[1]);

		centerLine.push(centerPoint);
	}

	sideLeft.push(triangleStrip.slice(-2)[0]);
	sideRight.push(triangleStrip.slice(-1)[0]);

	centerLine.push(findCenterPoint(...(triangleStrip.slice(-2) as [Vector2, Vector2])));

	return {
		triangleStrip,
		tris,
		quads,
		sideLeft,
		sideRight,
		centerLine
	};
}
