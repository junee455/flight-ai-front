<script lang="ts">
	import { onMount } from 'svelte';
	import { initDI } from '../../routes/tests/simulationFull/DI';
	import { initThree } from '../engine';
	import RAPIER from '@dimforge/rapier3d-compat';
	import { Simulation } from '../../routes/tests/simulationFull/simulation';

	import * as THREE from 'three';
	import { makeSkyBox } from '../../routes/tests/ws/skyBox';
	import { generateQuadMesh } from '../../routes/tests/levelGeneration/generateQuadMesh';

	let canvasEl = $state<HTMLCanvasElement>();

	onMount(async () => {
		if (!canvasEl) {
			return;
		}

		await RAPIER.init();

		const context = initThree(canvasEl);

		const simulation = new Simulation();

		await initDI(context, simulation, simulation.world);

		const { renderer, scene, camera } = context;
		renderer.shadowMap.enabled = true;
		renderer.shadowMap.type = THREE.PCFShadowMap;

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
		floor.receiveShadow = true;

		scene.add(floor);

		const cameraParent = new THREE.Object3D();

		scene.add(cameraParent);

		cameraParent.add(camera);

		camera.rotateX(-0.3);
		camera.translateZ(7);
		camera.translateY(1);

		const testCube = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1));

		scene.add(testCube);

		context.callbacks.push((ctx) => {
			cameraParent.rotateY(0.1 * ctx.deltaTime);
		});
	});
</script>

<div class="canvasContainer">
	<canvas
		oncontextmenu={(ev) => {
			ev.preventDefault();
		}}
		bind:this={canvasEl}
	></canvas>
</div>

<style lang="scss">
	.canvasContainer {
		position: fixed;
		width: 100%;
		height: 100%;
		top: 0;
		left: 0;
		background-color: black;
	}
</style>
