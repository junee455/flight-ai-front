<script lang="ts">
	import * as THREE from 'three';
	import { initThree } from '#lib/engine/init.ts';
	import { onMount } from 'svelte';
	import { generateQuadMesh } from '../levelGeneration/generateQuadMesh';
	import { generateAirplaneNew, generateAirplaneOld } from './graphics/generateAirplane';
	import { initSimulation } from './initSimulation';
	import { CameraRig } from './utils/cameraRig';
	import type { Vector3 } from '#lib/math/3d/types.ts';
	import { findRotationBetweenVectors } from './utils/findRotationBetweenVectors';
	import { initTargets } from './utils/initRapier';
	import { DI, initDI } from './DI';
	import { Simulation } from './simulation';
	import {
		PlaneDirectionController,
		type PlayerControllerData
	} from './simulation/planeDirectionController';
	import { PlaneAIController } from './simulation/planeAIController';
	import ControllerDataDisplay from './ControllerDataDisplay.svelte';
	import RAPIER from '@dimforge/rapier3d-compat';

	let canvas: HTMLCanvasElement;

	let aimDirectionEl: HTMLDivElement;

	let angleIndicatorEl: HTMLDivElement;

	let trackObject: (obj: '1' | '2') => void = $state(() => {});

	let sPlayerController = $state<PlayerControllerData>();

	let showPauseMenu = $state(false);

	onMount(async () => {
		const context = initThree(canvas);

		await RAPIER.init();
		const simulation = new Simulation();

		await initDI(context, simulation, simulation.world);

		if (!canvas) {
			return;
		}

		const { scene, camera, renderer } = context;

		initTargets(simulation.world, scene);

		// sky blue
		// renderer.setClearColor(new THREE.Color('#87CEEB'));
		renderer.setClearColor(new THREE.Color('#555'));

		const cubeMesh = new THREE.Mesh(
			new THREE.BoxGeometry(),
			new THREE.MeshBasicMaterial({
				color: '#ff0000'
			})
		);

		// const controlls = new OrbitControls(camera, canvas);

		const floor = generateQuadMesh(60, 60);
		floor.position.set(0, 1, 0);
		floor.scale.set(20, 10, 20);

		scene.add(floor);

		camera.position.set(10, 10, 10);
		// controlls.update();

		const materialRed = new THREE.MeshStandardMaterial({
			color: '#ff0000',
			flatShading: true
		});

		const plane1 = generateAirplaneOld(materialRed);

		plane1.translateY(10);

		scene.add(plane1);

		scene.add(cubeMesh);

		scene.add(new THREE.AmbientLight());

		scene.add(new THREE.DirectionalLight());

		const cameraRig = new CameraRig(camera, scene, canvas, {
			alwaysDrag: true,
			offset: new THREE.Vector3(0, 0, 10)
		});

		cameraRig.attach(plane1);

		let keysDown: string[] = [];

		let mouseShoot = false;

		let mouseZoom = false;

		const cameraFov = camera.fov;

		const updateCameraFov = () => {
			if (mouseZoom) {
				cameraRig.inputSensetivity = 0.003 * 0.3;
				camera.fov = cameraFov * 0.3;
				camera.updateProjectionMatrix();
			} else {
				cameraRig.inputSensetivity = 0.003;
				camera.fov = cameraFov;
				camera.updateProjectionMatrix();
			}
		};

		canvas.addEventListener('mousedown', (ev) => {
			if (ev.buttons & 1) {
				mouseShoot = true;
			}

			if (ev.buttons & 2) {
				mouseZoom = true;
				updateCameraFov();
			}
		});

		canvas.addEventListener('mouseup', (ev) => {
			if (!(ev.buttons & 1)) {
				mouseShoot = false;
			}

			if (!(ev.buttons & 2)) {
				mouseZoom = false;
				updateCameraFov();
			}
		});

		window.addEventListener('keydown', (ev) => {
			// ev.preventDefault();

			const codes = ['KeyW', 'KeyA', 'KeyS', 'KeyD', 'KeyQ', 'KeyE', 'Space'];

			if (codes.includes(ev.code)) {
				keysDown = Array.from(new Set([...keysDown, ev.code]));
				console.log(keysDown);
			}
		});

		window.addEventListener('keyup', (ev) => {
			keysDown = keysDown.filter((v) => v !== ev.code);
		});

		trackObject = (obj) => {
			if (obj === '1') {
				cameraRig.attach(plane1);
			}
		};

		const { playerPlane, bots } = initSimulation(plane1, 5, scene);

		const physicsStepSeconds = 1 / 60;
		setInterval(() => {
			simulation.step(physicsStepSeconds);

			sPlayerController = {
				desiredDirection: playerController.desiredDirection,
				direction: new THREE.Vector3(0, 0, -1).applyQuaternion(playerController.body.rotation()),
				rollDiff: playerController.rollDiff,
				maneuverDiff: playerController.maneuverDiff
			};
		}, physicsStepSeconds * 1000);

		const playerController = new PlaneDirectionController(playerPlane);

		context.callbacks.push((c) => {
			const inputSensetivity = 1;

			cameraRig.update();

			// project from camera to 3d space

			const point = new THREE.Vector3(0, 0, 0);
			point.unproject(camera);

			const cameraRigPosition = plane1.position.clone().add(new THREE.Vector3(0, 1.2, 0));

			let unprojectDirection = cameraRigPosition.clone().sub(point).normalize();
			let unprojectPosition = cameraRigPosition.add(unprojectDirection.multiplyScalar(100));

			const plane1Rotation = new THREE.Quaternion().copy(playerPlane.rootBody!.rotation());
			const plane1Position = new THREE.Vector3().copy(playerPlane.rootBody!.translation());
			const plane1Velocity = new THREE.Vector3().copy(playerPlane.rootBody!.linvel());

			const to = unprojectPosition.clone().sub(plane1.position).normalize();

			playerController.desiredDirection = to;

			let directionVector = new THREE.Vector3(0, 0, -1)
				.applyQuaternion(plane1Rotation)
				.multiplyScalar(100);

			directionVector.add(new THREE.Vector3(...plane1Position.toArray()));

			const projected = directionVector.project(camera);

			const screenX = (projected.x + 1) * 0.5 * window.innerWidth;
			const screenY = (1 - projected.y) * 0.5 * window.innerHeight;

			aimDirectionEl.style.top = `${screenY}px`;
			aimDirectionEl.style.left = `${screenX}px`;

			let angles: Vector3 = [0, 0, 0];

			if (keysDown.includes('KeyW')) {
				angles[0] = -inputSensetivity;
			}
			if (keysDown.includes('KeyS')) {
				angles[0] = inputSensetivity;
			}

			if (keysDown.includes('KeyA')) {
				angles[2] = inputSensetivity;
			}
			if (keysDown.includes('KeyD')) {
				angles[2] = -inputSensetivity;
			}

			if (keysDown.includes('KeyQ')) {
				angles[1] = inputSensetivity;
			}
			if (keysDown.includes('KeyE')) {
				angles[1] = -inputSensetivity;
			}

			if (keysDown.includes('Space') || mouseShoot) {
				playerPlane.shoot();
			}

			playerController.step(c.deltaTime, angles);
			bots.forEach(({ controller }) => {
				controller.step(c.deltaTime);
			});
		});
	});

	const captureMouse = async (ev: PointerEvent) => {
		if (showPauseMenu) {
			return;
		}

		await canvas.requestPointerLock();
	};
</script>

<div class="canvasContainer">
	<canvas onpointerdown={captureMouse} bind:this={canvas}></canvas>
</div>

<div class="ui">
	<div class="buttons">
		<button onclick={() => trackObject('1')}> track 1 </button>
		<button onclick={() => trackObject('2')}>track 2</button>
	</div>

	{#if sPlayerController}
		<ControllerDataDisplay stepDt={1 / 60} controller={sPlayerController} />
	{/if}

	<div class="aimCircle"></div>
	<div bind:this={aimDirectionEl} class="aimDirection"></div>
</div>

<style lang="scss">
	.ui {
		position: fixed;
		width: 100%;
		height: 100%;
		top: 0;
		left: 0;

		pointer-events: none;

		* {
			pointer-events: all;
		}
	}

	:global(body, html) {
		position: relative;
		width: 100%;
		height: 100%;
		margin: 0;
		padding: 0;
	}

	.canvasContainer,
	canvas {
		position: relative;
		width: 100%;
		height: 100%;
		overflow: hidden;
	}

	.aimCircle {
		width: 100px;
		height: 100px;

		border: 2px dashed white;

		border-radius: 100px;
		background-color: transparent;
		pointer-events: none;

		position: absolute;
		top: 50%;
		left: 50%;

		transform: translate(-50%, -50%);

		content: '';
	}

	.aimDirection {
		width: 20px;
		height: 20px;

		border: 2px solid white;

		border-radius: 100px;
		background-color: transparent;
		pointer-events: none;

		position: absolute;
		top: 50%;
		left: 50%;

		transform: translate(-50%, -50%);

		content: '';
	}

	.angleIndicator {
		width: 20px;
		height: 1px;

		border: 2px solid white;

		pointer-events: none;

		position: absolute;
		top: 50%;
		left: 50%;

		transform: translate(-50%, -50%);

		content: '';
	}
</style>
