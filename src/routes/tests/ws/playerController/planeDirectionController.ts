import * as THREE from 'three';
import type { RigidBody } from '@dimforge/rapier3d-compat';
import type { Vector3 } from '#lib/math/3d/types.ts';
import type { AAircraft } from '../engine/Aircraft/AAircraft';
import { findRotationBetweenVectors } from '../../simulationFull/utils/findRotationBetweenVectors';

export type PlayerControllerData = {
	desiredDirection: THREE.Vector3Like;
	direction: THREE.Vector3Like;
	rollDiff: number;
	maneuverDiff: number;
};

export class PlaneDirectionController {
	desiredDirection: THREE.Vector3 = new THREE.Vector3(0, 0, -1);

	inputSensetivity = 1;

	rollDiff = 0;

	maneuverDiff = 0;

	rollError = 0;
	pitchError = 0;

	nextInputs: [number, number, number] = [0, 0, 0];

	constructor(private aircraft: AAircraft) {
		if (!aircraft.replicationData) {
			return;
		}

		this.desiredDirection = new THREE.Vector3(0, 1, -1).applyQuaternion(
			aircraft.replicationData!.rotation
		);
	}

	step(dt: number, override: Vector3 = [0, 0, 0]) {
		if (!this.aircraft.replicationData) {
			return;
		}

		const inputSensetivity = this.inputSensetivity;

		const clampSensetivity = (val: number) => {
			return Math.max(Math.min(val, inputSensetivity), -inputSensetivity);
		};

		const bodyRotation = new THREE.Quaternion().copy(this.aircraft.replicationData!.rotation);
		const bodyVelocity = new THREE.Vector3().copy(this.aircraft.replicationData!.linearVelocity);

		const planeVelocity = new THREE.Vector3().copy(bodyVelocity).normalize();
		const desiredDirection = this.desiredDirection.clone().normalize();

		let planeRightVector = new THREE.Vector3(1, 0, 0);
		planeRightVector = planeRightVector.applyQuaternion(bodyRotation.clone());

		let planeUpVector = new THREE.Vector3(0, 1, 0);
		planeUpVector = planeUpVector.applyQuaternion(bodyRotation.clone());

		const planeForwardVector = new THREE.Vector3(0, 0, -1).applyQuaternion(bodyRotation.clone());

		const maneuverRotatoin = findRotationBetweenVectors(planeVelocity, desiredDirection);
		let maneuverAngle = Math.max(maneuverRotatoin.angle ** 2 * 3, maneuverRotatoin.angle);

		let pitchInput = 0;
		let rollInput = 0;
		let rudderInput = 0;

		const pitchDirection = planeRightVector.dot(maneuverRotatoin.axis);
		pitchInput = pitchDirection * inputSensetivity * clampSensetivity(maneuverAngle);

		let rollRotation = findRotationBetweenVectors(planeRightVector, maneuverRotatoin.axis);
		let rollDirection = -Math.sign(rollRotation.axis.dot(planeForwardVector)) || 1;
		let rollAngle = Math.max(rollRotation.angle ** 2 * 5, rollRotation.angle * 3);
		rollInput = rollDirection * inputSensetivity * clampSensetivity(rollAngle);

		// if (rollRotation.angle < Math.PI * 0.1 && rollRotation.angle < Math.PI * 0.1) {
		// 	rollDirection = -rollDirection;
		// }
		// let rollAngle = rollRotation.angle;

		// rudder rotation

		const rudderRotation = maneuverRotatoin;
		const rudderDirectioon = maneuverRotatoin.axis.dot(planeUpVector);

		let rudderAngle = Math.max(rudderRotation.angle ** 2 * 3, rudderRotation.angle);
		rudderInput = rudderDirectioon * inputSensetivity * rudderAngle;

		// if (maneuverRotatoin.angle < 0.3 && rollAngle > Math.PI * 0.9) {
		// 	// rollInput = 0;

		// 	let rollRotation = findRotationBetweenVectors(
		// 		planeRightVector.clone().multiplyScalar(-1),
		// 		maneuverRotatoin.axis
		// 	);
		// 	let rollDirection = -Math.sign(rollRotation.axis.dot(planeForwardVector)) || 1;
		// 	let rollAngle = Math.max(rollRotation.angle ** 2 * 5, rollRotation.angle * 2);
		// 	rollInput = rollDirection * inputSensetivity * clampSensetivity(rollAngle);
		// }

		// const

		// if roll is close to 0 or 180deg
		// if (Math.abs(rollRotation.angle - Math.PI / 2) - Math.PI / 2 < 0.3) {
		// 	rollInput = 0;
		// }

		this.rollError += rollRotation.angle;

		this.rollError = this.rollError * rollRotation.angle;

		this.rollDiff = rollRotation.angle;

		this.pitchError += maneuverRotatoin.angle;
		this.pitchError = this.pitchError * maneuverRotatoin.angle;

		let angles: [number, number, number] = [pitchInput, rudderInput, rollInput];

		this.maneuverDiff = maneuverRotatoin.angle * pitchDirection;

		for (let i = 0; i < 3; i++) {
			if (Math.abs(override[i]) >= Math.abs(angles[i])) {
				angles[i] = override[i];
			}
		}

		this.nextInputs = angles;
	}
}
