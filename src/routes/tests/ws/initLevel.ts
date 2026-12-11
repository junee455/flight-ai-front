import * as THREE from 'three';

import { initThree } from '#lib/engine/index.ts';
import RAPIER from '@dimforge/rapier3d-compat';
import { initDI } from '../simulationFull/DI';
import { Simulation } from '../simulationFull/simulation';
import { generateQuadMesh } from '../levelGeneration/generateQuadMesh';
import { CameraRig } from '../simulationFull/utils/cameraRig';

export async function initLevel(canvasEl: HTMLCanvasElement) {
	await RAPIER.init();

	const context = initThree(canvasEl);
	const simulation = new Simulation();

	const { camera, scene, canvas } = context;

	await initDI(context, simulation, simulation.world);

	scene.add(new THREE.AmbientLight());

	scene.add(new THREE.DirectionalLight());

	const floor = generateQuadMesh(50, 50);
	floor.scale.set(4, 4, 4);
	floor.translateY(1);

	scene.add(floor);

	const cameraRig = new CameraRig(camera, scene, canvas, {
		alwaysDrag: true,
		offset: new THREE.Vector3(0, 0, 10)
	});

	const RAD = 1 / (180 / Math.PI);

	cameraRig.rotation = [45 * RAD, -45 * RAD];

	cameraRig.attach(floor);
	cameraRig.update();

	return { context, cameraRig };
}
