import * as THREE from 'three';

import { initThree } from '#lib/engine/index.ts';
import RAPIER from '@dimforge/rapier3d-compat';
import { initDI } from '../simulationFull/DI';
import { Simulation } from '../simulationFull/simulation';
import { generateQuadMesh } from '../levelGeneration/generateQuadMesh';
import { CameraRig } from '../simulationFull/utils/cameraRig';
import { makeSkyBox } from './skyBox';

export async function initLevel(canvasEl: HTMLCanvasElement) {
	await RAPIER.init();

	const context = initThree(canvasEl);
	const simulation = new Simulation();

	const { camera, scene, canvas, renderer } = context;

	renderer.shadowMap.enabled = true;
	renderer.shadowMap.type = THREE.PCFShadowMap;

	await initDI(context, simulation, simulation.world);

	scene.add(makeSkyBox());

	scene.add(new THREE.AmbientLight(new THREE.Color(), 0.8));

	const light = new THREE.DirectionalLight();

	const lightTarget = new THREE.Object3D();

	scene.add(lightTarget);

	lightTarget.position.set(20, -20, 10);

	light.target = lightTarget;
	light.castShadow = true;

	const d = 150;

	light.translateY(d);

	light.shadow.camera.left = -d;
	light.shadow.camera.right = d;
	light.shadow.camera.top = d;
	light.shadow.camera.bottom = -d;
	light.shadow.camera.near = 0.1;
	light.shadow.camera.far = d * 2;

	light.shadow.bias = -0.0001;
	light.shadow.mapSize.set(2048, 2048);

	scene.add(light);

	const floor = generateQuadMesh(50, 50);
	floor.scale.set(4, 4, 4);
	floor.translateY(1);
	floor.receiveShadow = true;

	scene.add(floor);

	const cameraRig = new CameraRig(camera, scene, canvas, {
		offset: new THREE.Vector3(0, 0, 10)
	});

	const RAD = 1 / (180 / Math.PI);

	cameraRig.rotation = [45 * RAD, -45 * RAD];

	cameraRig.attach(floor);
	cameraRig.update();

	return { context, cameraRig };
}
