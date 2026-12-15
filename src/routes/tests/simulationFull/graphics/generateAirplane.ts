import { scale } from 'svelte/transition';
import * as THREE from 'three';

export function generateAirplaneOld(material: THREE.Material) {
	const root = new THREE.Object3D();

	const wingL = new THREE.BoxGeometry(5, 0.2, 1.5);
	const wingR = new THREE.BoxGeometry(5, 0.2, 1.5);

	const stabs = new THREE.BoxGeometry(4, 0.15, 1);

	const tail = new THREE.ConeGeometry(0.5 ** 0.5, 6, 4);
	tail.rotateY(Math.PI / 4);
	tail.rotateX(Math.PI / 2);
	tail.translate(0, 0, 3);
	tail.scale(0.8, 1.2, 1);

	const rudder = new THREE.BoxGeometry(0.15, 2, 1);

	const body = new THREE.BoxGeometry(1, 1, 4);
	body.translate(0, 0, -2);
	body.scale(0.8, 1.2, 1);

	wingL.translate(-2.5, -0.5, -0.65);
	wingR.translate(2.5, -0.5, -0.65);

	wingL.rotateZ(Math.asin(-0.1));
	wingR.rotateZ(Math.asin(0.1));

	stabs.translate(0, 0, 4);

	rudder.translate(0, 1, 3.5);

	[wingL, wingR, body, stabs, rudder, tail].forEach((b) => {
		b.scale(0.2, 0.2, 0.2);

		const mesh = new THREE.Mesh(b, material);
		mesh.castShadow = true;

		root.add(mesh);
	});

	return root;
}

export function generateAirplaneNew(material: THREE.Material) {
	const root = new THREE.Object3D();

	const wingL = new THREE.BoxGeometry(6, 0.2, 1.5);
	const wingR = new THREE.BoxGeometry(6, 0.2, 1.5);

	const stabsL = new THREE.BoxGeometry(2, 0.15, 1);
	const stabsR = new THREE.BoxGeometry(2, 0.15, 1);

	const rudder = new THREE.BoxGeometry(0.15, 2, 1);

	rudder.rotateX(0.5);

	wingL.translate(-2.5, -0.4, -0.5);
	wingL.rotateY(0.5);

	wingR.translate(2.5, -0.4, -0.5);
	wingR.rotateY(-0.5);

	wingL.rotateZ(Math.asin(-0.1));
	wingR.rotateZ(Math.asin(0.1));

	stabsL.rotateY(0.5);
	stabsR.rotateY(-0.5);

	stabsL.translate(-1, 0, 4);
	stabsR.translate(1, 0, 4);

	rudder.translate(0, 1, 4);

	const body = new THREE.BoxGeometry(1, 1, 8);

	[wingL, wingR, body, stabsL, stabsR, rudder].forEach((b) => {
		b.scale(0.2, 0.2, 0.2);

		root.add(new THREE.Mesh(b, material));
	});

	return root;
}
