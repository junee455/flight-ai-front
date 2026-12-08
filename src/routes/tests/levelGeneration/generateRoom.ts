import * as THREE from 'three';

import { generateQuadMesh } from './generateQuadMesh';

export function generateRoom() {
	const tileSize = 2;

	const width = ((Math.random() * 10) | (0 + 1)) * tileSize;
	const length = ((Math.random() * 10) | (0 + 1)) * tileSize;

	const floor = generateQuadMesh(width, length);

	const exitMeshMaterial = new THREE.MeshBasicMaterial({
		color: '#ff0000'
	});



	const exitGeometry = new THREE.PlaneGeometry(1, 1);
	exitGeometry.rotateX(-Math.PI / 2);

  exitGeometry.translate(width / 2 + 0.5, 0, 0);

	const exitMesh = new THREE.Mesh(exitGeometry, exitMeshMaterial);

	floor.add(exitMesh);

	return floor;
}
