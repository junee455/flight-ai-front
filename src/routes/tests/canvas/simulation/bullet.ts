import {
	rotatePoints,
	translatePoints,
	v2_add,
	v2_mulScalar,
	v2_rotate,
	type Polygon2,
	type Vector2
} from '#lib';
import type { CanvasDrawer, Primitive } from '#lib/canvas/canvasDrawer.ts';
import { Polygon } from '#lib/canvas/primitives.js';
import type { IPhysicsBody } from './IPhysicsBody';

const makePoints = () =>
	[
		[-8, -2],
		[-8, 2],
		[8, 2],
		[8, -2]
	] as Polygon2;

const makePolygon = (points: Polygon2) =>
	new Polygon({
		points,
		fill: '#ffff00',
		strokeWidth: 0
	});

export class Bullet implements IPhysicsBody {
	position: Vector2 = [0, 0];
	velocity: Vector2 = [0, 0];
	rotation: number = 0;

	points: Polygon2;
	primitive: Polygon;

	timeStart = -1;

	maxVelocity = 700;

	initialVelocity: Vector2 = [0, 0];

	constructor(private ctx: CanvasDrawer) {
		this.points = makePoints();
		this.primitive = makePolygon(this.points);

		ctx.primitives.push(this.primitive);
	}

	step(dt: number, time: number) {
		if (this.timeStart === -1) {
			this.timeStart = time;
		}

		if (time - this.timeStart > 10) {
			this.ctx.primitives = this.ctx.primitives.filter((p) => p !== this.primitive);
		}

		let velocity = v2_rotate([1, 0], this.rotation);
		velocity = v2_mulScalar(v2_add(velocity), this.maxVelocity * dt);

		velocity = v2_add(velocity, v2_mulScalar(this.initialVelocity, dt));
		this.position = v2_add(this.position, velocity);

		this.primitive.points = translatePoints(
			rotatePoints(this.points, this.rotation),
			this.position
		);
	}
}
