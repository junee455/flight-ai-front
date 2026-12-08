import * as THREE from 'three';

export function findRotationBetweenVectors(from: THREE.Vector3, to: THREE.Vector3) {
	let res = new THREE.Quaternion();

	let cross = from.clone().cross(to);

	const angle = cross.length();
	const axis = cross.normalize();

	res.setFromAxisAngle(axis, angle);

	return {
		rotation: res,
		axis,
		angle: Math.asin(angle)
	};
}
