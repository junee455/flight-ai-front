import * as THREE from 'three';
import { fragmentShader } from './fragmentShader';
import { vertexShader } from './vertexShader';

export function makeSkyBox() {
	const skyboxMat = new THREE.MeshBasicMaterial({
		color: '#444',
		side: 1
	});

	const skybox = new THREE.Mesh(new THREE.SphereGeometry(10000 / 2), skyboxMat);

	skyboxMat.onBeforeCompile = (shader) => {
		console.log(shader);

		shader.fragmentShader = fragmentShader;
		shader.vertexShader = vertexShader;
	};

	return skybox;
}
