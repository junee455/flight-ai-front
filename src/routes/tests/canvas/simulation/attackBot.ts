import {
	v2_add,
	v2_dot,
	v2_sub,
	v2_len,
	v2_mulScalar,
	v2_normalize,
	v2_rotate,
	type Vector2,
	findRotationBetweenVectors
} from '#lib';
import type { CanvasDrawer } from '#lib/canvas/canvasDrawer.ts';
import { Perlin1D } from '../chart';
import { Bullet } from './bullet';
import type { IPhysicsBody } from './IPhysicsBody';

export class AttackingBotAI implements IPhysicsBody {
	position: Vector2 = [1000, 0];
	velocity: Vector2 = [0, 0];
	rotation: number = 0;

	dragCoefficient = 0.05;
	mass = 1000;
	thrustForceMax = 10000;

	thrustForce = 10000;

	perlinNoise: Perlin1D = new Perlin1D(40);
	trackingBody?: IPhysicsBody;

	rotationSpeedMax = 10 / (180 / Math.PI);

	bullets: Bullet[] = [];

	constructor(private canvasDrawer: CanvasDrawer) {}

	spawnBullet() {
		const bullet = new Bullet(this.canvasDrawer);

		bullet.rotation = this.rotation;
		bullet.position = this.position;
		bullet.initialVelocity = [...this.velocity];

		this.bullets.push(bullet);
	}

	track(body: IPhysicsBody) {
		this.trackingBody = body;
	}

	getThrustAcceleration() {
		let directionVector = v2_rotate([1, 0], this.rotation);
		let accelerationVector = v2_mulScalar(directionVector, this.thrustForce / this.mass);

		return accelerationVector;
	}

	getAirDragAcceleration(dt: number) {
		const dragForce = v2_dot(this.velocity, this.velocity) * this.dragCoefficient;

		return v2_mulScalar(v2_normalize(v2_mulScalar(this.velocity, -1)), dragForce * dt);
	}

	trackManeuver(dt: number, time: number) {
		if (!this.trackingBody) {
			return;
		}

		// find target direction
		const targetDirection = v2_sub(this.trackingBody.position, this.position);

		const rotation = findRotationBetweenVectors(v2_rotate([1, 0], this.rotation), targetDirection);

		this.rotation += Math.min(Math.max(-this.rotationSpeedMax, rotation), this.rotationSpeedMax);
	}

	step(dt: number, time: number) {
		if (time % 2 < 0.1) {
			this.spawnBullet();
		}

		this.bullets.forEach((b) => b.step(dt, time));

		this.trackManeuver(dt, time);

		const g: Vector2 = [0, 0];
		const thrustAcceleration = this.getThrustAcceleration();
		const dragAcceleration = this.getAirDragAcceleration(dt);
		const acceleration = v2_add(g, thrustAcceleration, dragAcceleration);

		this.velocity = v2_add(this.velocity, v2_mulScalar(acceleration, dt));

		this.position = v2_add(this.position, v2_mulScalar(this.velocity, dt));
	}
}
