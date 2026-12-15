import * as THREE from 'three';
import { fragmentShader } from './fragmentShader';
import { vertexShader } from './vertexShader';

export function makeQuadMeshMaterial(width: number, height: number) {
	const quadMaterial = new THREE.MeshStandardMaterial({
		side: 2
	});

	quadMaterial.onBeforeCompile = (shader) => {
		console.log(shader);

		shader.fragmentShader = fragmentShader;
		shader.vertexShader = vertexShader;

		shader.uniforms = {
			...shader.uniforms,
			uWidth: { value: width },
			uHeight: { value: height }
		};
	};

	// uniforms: {
	// 		uWidth: { value: width },
	// 		uHeight: { value: height }
	// 	}

	return quadMaterial;
}
