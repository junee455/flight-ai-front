import * as THREE from 'three';
import type { Aircraft } from './aircraft';
import { PlaneDirectionController } from './planeDirectionController';

export class PlaneAIController {
	directionController: PlaneDirectionController;

	time = 0;

	nextPoint = new THREE.Vector3(0, 0, 0);

	prevPointTime = 0;

	nextPointTimeInterval = 3;

	constructor(private aircraft: Aircraft) {
		this.directionController = new PlaneDirectionController(aircraft);
	}

	generateNextPoint() {
		let dHeight = 0;

		const aircraftPosition = this.aircraft.rootBody!.translation();

		if (Math.abs(aircraftPosition.x) < 100) {
			aircraftPosition.x = 0;
		}

		if (Math.abs(aircraftPosition.z) < 100) {
			aircraftPosition.z = 0;
		}

		const height = aircraftPosition.y;

		const desiredHeight = 100;

		if (height < desiredHeight) {
			dHeight = 1 - height / desiredHeight;
		}

		let randomDirection = new THREE.Vector3(
			-aircraftPosition.x + Math.random() * 2 - 1,
			0,
			-aircraftPosition.z + Math.random() * 2 - 1
		).normalize();
		randomDirection.y = dHeight;
		randomDirection.normalize();

		this.directionController.desiredDirection = randomDirection;
	}

	step(dt: number) {
		this.time += dt;

		if (this.time - this.prevPointTime > this.nextPointTimeInterval) {
			this.prevPointTime = this.time | 0;
			this.generateNextPoint();
		}

		this.directionController.step(dt);
	}
}
