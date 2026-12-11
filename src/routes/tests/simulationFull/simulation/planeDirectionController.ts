import * as THREE from 'three';
import type { RigidBody } from '@dimforge/rapier3d-compat';
import type { Aircraft } from './aircraft';
import { findRotationBetweenVectors } from '../utils/findRotationBetweenVectors';
import type { Vector3 } from '#lib/math/3d/types.ts';
import type { AAircraft } from '../../ws/engine/Aircraft/AAircraft';

export type PlayerControllerData = {
	desiredDirection: THREE.Vector3Like;
	direction: THREE.Vector3Like;
	rollDiff: number;
	maneuverDiff: number;
};

export class PlaneDirectionController {
	desiredDirection: THREE.Vector3;

	body: RigidBody;

	inputSensetivity = 1;

	rollDiff = 0;

	maneuverDiff = 0;

	rollError = 0;
	pitchError = 0;

	constructor(private aircraft: Aircraft) {
		this.body = aircraft.rootBody!;

		this.desiredDirection = new THREE.Vector3(0, 1, -1).applyQuaternion(this.body.rotation());
	}

	step(dt: number, override: Vector3 = [0, 0, 0]) {
		const inputSensetivity = this.inputSensetivity;

		const clampSensetivity = (val: number) => {
			return Math.max(Math.min(val, inputSensetivity), -inputSensetivity);
		};

		const bodyRotation = new THREE.Quaternion().copy(this.body.rotation());
		const bodyVelocity = new THREE.Vector3().copy(this.body.linvel());

		const from = new THREE.Vector3().copy(bodyVelocity).normalize();
		const to = this.desiredDirection.clone().normalize();

		let planeRightVector = new THREE.Vector3(1, 0, 0);
		planeRightVector = planeRightVector.applyQuaternion(bodyRotation.clone());

		const planeForwardVector = new THREE.Vector3(0, 0, -1).applyQuaternion(bodyRotation.clone());

		const maneuverRotatoin = findRotationBetweenVectors(from, to);

		const rollRotation = findRotationBetweenVectors(planeRightVector, maneuverRotatoin.axis);

		const pitchDirection = Math.sign(planeRightVector.dot(maneuverRotatoin.axis) || 1);

		let pitchInput = 0;
		let rollInput = 0;

		const rollDirection = -Math.sign(rollRotation.axis.dot(planeForwardVector)) || 1;

		rollInput = rollDirection * inputSensetivity * clampSensetivity(rollRotation.angle * 4);

		if (rollRotation.angle < Math.PI * 0.5) {
			pitchInput =
				pitchDirection *
				inputSensetivity *
				clampSensetivity(maneuverRotatoin.angle + this.pitchError);
		}

		// if roll is close to 0 or 180deg
		// if (Math.abs(rollRotation.angle - Math.PI / 2) - Math.PI / 2 < 0.3) {
		// 	rollInput = 0;
		// }

		this.rollError += rollRotation.angle;

		this.rollError = this.rollError * rollRotation.angle;

		this.rollDiff = rollRotation.angle;

		this.pitchError += maneuverRotatoin.angle;
		this.pitchError = this.pitchError * maneuverRotatoin.angle;

		let angles = [pitchInput, 0, rollInput];

		this.maneuverDiff = maneuverRotatoin.angle * pitchDirection;

		for (let i = 0; i < 3; i++) {
			if (Math.abs(override[i]) > Math.abs(angles[i])) {
				angles[i] = override[i];
			}
		}

		this.aircraft.applyRotationInput(new THREE.Euler(...angles));
	}
}
