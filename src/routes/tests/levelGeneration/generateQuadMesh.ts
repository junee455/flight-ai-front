import * as THREE from 'three';
import { makeQuadMeshMaterial } from './quadMeshMaterial';

export function generateQuadMesh(width: number, height: number) {
	const planeGeometry = new THREE.PlaneGeometry(width, height);

	planeGeometry.rotateX(90 / (180 / Math.PI));

	return new THREE.Mesh(planeGeometry, makeQuadMeshMaterial(width, height));
}
