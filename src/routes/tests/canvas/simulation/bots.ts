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
import { Perlin1D } from '../chart';
import type { IPhysicsBody } from './IPhysicsBody';

export class DefendingBotAI implements IPhysicsBody {
	position: Vector2 = [0, 0];
	velocity: Vector2 = [0, 0];
	rotation: number = 0;

	dragCoefficient = 0.05;
	mass = 1000;
	thrustForceMax = 10000;

	thrustForce = 10000;

	perlinNoise: Perlin1D = new Perlin1D(40);
	trackingPoint: Vector2 = [0, 0];

	rotationSpeedMax = 1 / (180 / Math.PI);

	constructor() {}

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
		// find target direction
		const targetDirection = v2_sub(this.trackingPoint, this.position);

		const directionRotation = findRotationBetweenVectors(
			v2_rotate([1, 0], this.rotation),
			targetDirection
		);
		const velocityRotation = findRotationBetweenVectors(this.velocity, targetDirection);

		const rotation = (directionRotation + velocityRotation) / 2;

		const dr = Math.min(Math.max(-this.rotationSpeedMax, rotation), this.rotationSpeedMax);

		if (Math.abs(rotation) > Math.abs(dr)) {
			this.thrustForce -= 10;
		} else {
			this.thrustForce = this.thrustForceMax;
		}

		this.rotation += dr;
	}

	step(dt: number, time: number) {
		this.trackManeuver(dt, time);

		const g: Vector2 = [0, 0];
		const thrustAcceleration = this.getThrustAcceleration();
		const dragAcceleration = this.getAirDragAcceleration(dt);
		const acceleration = v2_add(g, thrustAcceleration, dragAcceleration);

		this.velocity = v2_add(this.velocity, v2_mulScalar(acceleration, dt));

		this.position = v2_add(this.position, v2_mulScalar(this.velocity, dt));

		if (v2_len(v2_sub(this.position, this.trackingPoint)) < 10) {
			this.trackingPoint = [Math.random() * 2000 - 1000, Math.random() * 2000 - 1000];
		}
	}
}
