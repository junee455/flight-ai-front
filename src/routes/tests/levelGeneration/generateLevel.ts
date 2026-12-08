import * as THREE from 'three';
import { generateQuadMesh } from './generateQuadMesh';
import { generateRoom } from './generateRoom';

function randomVector(range = [0, 1]) {
	const w = range[1] - range[0];

	const num = () => Math.random() * w + range[0];

	return new THREE.Vector3(num(), num(), num());
}

function ranomInt(range = [0, 100]) {
	const w = range[1] - range[0];

	return (Math.random() * w) | (0 + range[0]);
}

export function generateLevel() {
	const scene = new THREE.Scene();

	const roomsNumber = 5;

	for (let i = 0; i < roomsNumber; i++) {
		const position = randomVector([-10, 10]);

		const w = ranomInt([2, 10]);
		const h = ranomInt([2, 10]);

		const mesh = generateRoom();

		mesh.position.copy(position);

    mesh.rotateY(Math.random() * Math.PI * 2);

		scene.add(mesh);
	}

  return scene;
}
