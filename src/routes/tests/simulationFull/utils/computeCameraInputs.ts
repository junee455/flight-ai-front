import * as THREE from 'three';

import type { Vector2 } from '#lib';
import type { Vector3 } from '#lib/math/3d/types.ts';

export function computeCameraInputs(
	bodyPosition: Vector3,
	bodyRotation: THREE.Quaternion,
	camera: THREE.Camera,
	pointerPosition: Vector2
): Vector3 {
	const inputSensetivity = 1;

	const angles: Vector3 = [0, 0, 0];

	const screenDimentions: Vector2 = [window.innerWidth, window.innerHeight];

	const screenDimentionsHalf: Vector2 = [window.innerWidth / 2, window.innerHeight / 2];

	const direction = [screenX - window.innerWidth / 2, screenY - window.innerHeight / 2];

	// find direction angle

	const directionLen = (direction[0] ** 2 + direction[1] ** 2) ** 0.5;

	const cos = direction[1] / directionLen;
	const sign = Math.sign(-direction[0]) || 1;

	const angle = Math.acos(cos) * sign * (180 / Math.PI);

	const bodyRotationEuler = new THREE.Euler().setFromQuaternion(bodyRotation);

	const dAngle = angle - bodyRotationEuler.z * (180 / Math.PI);

	const inputPitch = (Math.min(Math.max(-100, direction[1]), 100) / 100) * inputSensetivity;

	const inputRoll = (Math.min(Math.max(-50, dAngle), 50) / 50) * inputSensetivity;

	// if (Math.abs(angles[0]) <= Number.EPSILON) {
	// 	angles[0] = inputPitch;
	// }

	if (Math.abs(angles[2]) <= Number.EPSILON) {
		angles[2] = inputRoll;
	}

	return [0, 0, 0];
}
