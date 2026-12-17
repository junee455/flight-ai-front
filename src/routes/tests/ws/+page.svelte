<script lang="ts">
	import * as THREE from 'three';

	import { onMount, tick } from 'svelte';
	import type { ActorID, AActor, RigidBodyReplicationDescriptor } from './engine/AActor';
	import { ATestCube } from './engine/ATestCube';
	import {
		AAircraft,
		type AAircraftReplicateData,
		type InputAircraftEvent
	} from './engine/Aircraft/AAircraft';
	import type { Vector3 } from '#lib/math/3d/types.ts';
	import { initLevel } from './initLevel';
	import type { PlayerControllerProxy, User } from './engine/types';
	import { clamp } from 'three/src/math/MathUtils.js';
	import { DI } from '../simulationFull/DI';
	import { ATargetBox } from './engine/ATargetBox';
	import { PlaneDirectionController } from './playerController/planeDirectionController';
	import { Bullet } from '../simulationFull/simulation/bullet';
	import type { ServerTick } from './engine/gameEvents';
	import HelpMenu from './HelpMenu.svelte';
	import GameChat from '#lib/components/GameChat/GameChat.svelte';
	import type { ChatStream, Message } from '#lib/components/GameChat/types.ts';
	import PauseMenu from './PauseMenu.svelte';

	let aimDirectionEl: HTMLDivElement;

	let objects = $state<Map<ActorID, AActor<unknown>>>(new Map());

	let messages: string[] = $state([]);

	let socket = $state<WebSocket>();

	let counter = $state(1);

	let canvasEl = $state<HTMLCanvasElement>();

	let onCaptureMouse = $state<() => void>();

	let chatFocused = $state(false);

	let userData = $state<{
		id: string;
		pwd: string;
	}>();

	let messageSubscribers = $state<((next: Message) => void)[]>([]);

	let messageStream = $state<ChatStream>({
		subscribe: (subscriber) => {
			messageSubscribers.push(subscriber);
		}
	});

	let possessUserActor =
		$state<(controllerProxy: PlayerControllerProxy, aircraft: AAircraft) => void>();

	let planeStats = $state<AAircraftReplicateData>();

	let showHitMarker = $state(0);

	let hitMarkerInterval = $state<ReturnType<typeof setInterval>>();

	let showPauseMenu = $state(true);

	let showHelp = $state(false);

	async function respawn() {
		await fetch('/api/respawn', {
			method: 'POST'
		});
	}

	function signalHit() {
		showHitMarker = 1;

		if (hitMarkerInterval) {
			clearInterval(hitMarkerInterval);
		}

		let tickCounter = 20;

		const interval = setInterval(() => {
			tickCounter--;
			showHitMarker -= showHitMarker * 0.7;
			showHitMarker = Math.max(0, showHitMarker);
		}, 100);

		hitMarkerInterval = interval;

		setTimeout(() => {
			showHitMarker = 0;
			clearInterval(interval);
		}, 500);
	}

	async function register() {
		userData = await (await fetch('/api/register', { method: 'POST' })).json();
	}

	async function joinGame() {
		type JoinGameResponse =
			| {
					success: true;
					playerController: PlayerControllerProxy;
			  }
			| {
					success: false;
					error?: string;
			  };

		try {
			const req = await fetch('/api/joinGame', {
				method: 'POST'
			});

			const res = (await req.json()) as JoinGameResponse;
			messages.push(JSON.stringify(res));

			if (res.success) {
				return res.playerController;
			}
			return undefined;
		} catch {
			return undefined;
		}
	}

	async function restartSimulation() {
		await fetch('/api/restartSimulation', {
			method: 'POST'
		});
	}

	async function startSimulation() {
		await fetch('/api/initSimulation', { method: 'POST' });
	}

	function sendMessage() {
		if (!socket) {
			return;
		}

		socket.send(`${counter}`);
		counter++;
	}

	const captureMouse = () => {
		if (!canvasEl) {
			return;
		}

		onCaptureMouse?.();
		canvasEl.requestPointerLock();
		showPauseMenu = false;
	};

	onMount(async () => {
		if (!canvasEl) {
			return;
		}

		const { context, cameraRig } = await initLevel(canvasEl);

		onCaptureMouse = () => {
			cameraRig.alwaysDrag = true;
		};

		const { camera, scene, canvas } = context;

		let testRequest = await fetch('/api').then((r) => r.text());

		messages.push(testRequest);

		await register();

		messages.push(`Register: ${JSON.stringify(userData)}`);

		const playerController = await joinGame();

		if (!playerController) {
			return;
		}

		socket = new WebSocket('/api/ws');

		socket.onopen = () => {
			messages.push('Connected');
		};

		possessUserActor = (controller: PlayerControllerProxy, aircraft: AAircraft) => {
			console.log('possessed');

			const planeDirectionController = new PlaneDirectionController(aircraft);

			cameraRig.attach(aircraft.object3D);
			cameraRig.update();

			console.log('User aircraft: ', aircraft);

			let keysDown: string[] = [];
			const inputSensetivity = 1;
			let mouseShoot = false;

			canvasEl?.addEventListener('mousedown', (ev) => {
				if (ev.buttons & 1) {
					mouseShoot = true;
				}
			});

			canvasEl?.addEventListener('mouseup', (ev) => {
				if (!(ev.buttons & 1)) {
					mouseShoot = false;
				}
			});

			window.addEventListener('keyup', (ev) => {
				keysDown = keysDown.filter((v) => v !== ev.code);
			});

			document.addEventListener('pointerlockchange', (ev) => {
				console.log('Pointer lock change', ev);

				if (document.pointerLockElement === null && !chatFocused) {
					showPauseMenu = true;
					cameraRig.alwaysDrag = false;
				}
			});

			window.addEventListener('keydown', (ev) => {
				if (chatFocused) {
					return;
				}

				const codes = [
					'KeyW',
					'KeyA',
					'KeyS',
					'KeyD',
					'KeyQ',
					'KeyE',
					'KeyR',
					'KeyF',
					'KeyC',
					'Space'
				];

				if (ev.code === 'Enter') {
					console.log('focus chat');
					chatFocused = true;
					// document.exitPointerLock();
				}

				if (codes.includes(ev.code)) {
					keysDown = Array.from(new Set([...keysDown, ev.code]));
				}
			});

			let prevDesiredDirection = new THREE.Vector3(0, 0, 0);

			setInterval(
				() => {
					planeStats = aircraft.replicationData;

					const { simulation } = DI();

					let shouldSteer = true;

					if (keysDown.includes('KeyC')) {
						shouldSteer = false;
					}

					const point = new THREE.Vector3(0, 0, 0);
					point.unproject(camera);

					if (!aircraft.replicationData) {
						return;
					}

					if (!aimDirectionEl) {
						return;
					}

					const aircraftPosition = new THREE.Vector3().copy(aircraft.replicationData.position);
					const aircraftRotation = new THREE.Quaternion().copy(aircraft.replicationData.rotation);

					const cameraRigPosition = aircraftPosition.add(new THREE.Vector3(0, 1.2, 0));
					let unprojectDirection = cameraRigPosition.clone().sub(point).normalize();
					let unprojectPosition = cameraRigPosition.add(unprojectDirection.multiplyScalar(100));

					let directionVector = new THREE.Vector3(0, 0, -1)
						.applyQuaternion(aircraftRotation)
						.multiplyScalar(100);

					directionVector.add(new THREE.Vector3(...aircraftPosition.toArray()));

					const projected = directionVector.project(camera);

					const screenX = (projected.x + 1) * 0.5 * window.innerWidth;
					const screenY = (1 - projected.y) * 0.5 * window.innerHeight;

					aimDirectionEl.style.top = `${screenY}px`;
					aimDirectionEl.style.left = `${screenX}px`;

					simulation.step(1 / 60);
					cameraRig.update();

					const planePosition = new THREE.Vector3().copy(aircraft.replicationData.position);

					const to = unprojectPosition.clone().sub(planePosition).normalize();

					if (shouldSteer) {
						prevDesiredDirection = to;
					}

					planeDirectionController.desiredDirection = prevDesiredDirection;

					let angles: Vector3 = [0, 0, 0];
					let shoot = false;
					let thrust = aircraft.replicationData?.thrust || 0;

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

					if (!shouldSteer && aircraft.replicationData && angles.some((v) => v !== 0)) {
						prevDesiredDirection = new THREE.Vector3(0, 0, -1).applyQuaternion(
							aircraft.replicationData.rotation
						);
					}

					if (keysDown.includes('KeyR')) {
						thrust += 0.05;
					}
					if (keysDown.includes('KeyF')) {
						thrust -= 0.05;
					}

					thrust = clamp(thrust, 0, 1);

					if (keysDown.includes('Space') || mouseShoot) {
						shoot = true;
					}

					planeDirectionController.step(1 / 60, angles);

					angles = planeDirectionController.nextInputs;

					const userInputRotation: InputAircraftEvent = {
						type: 'rotation',
						angles: [...planeDirectionController.nextInputs]
					};

					// console.log(angles[2]);

					const userInputThrust: InputAircraftEvent = {
						type: 'thrust',
						thrust
					};

					if (shoot != aircraft.replicationData?.shooting) {
						const userInputShoot: InputAircraftEvent = {
							type: 'shoot',
							shooting: shoot
						};

						socket?.send(JSON.stringify(userInputShoot));
					}

					if (aircraft.replicationData?.thrust !== thrust) {
						socket?.send(JSON.stringify(userInputThrust));
					}

					socket?.send(JSON.stringify(userInputRotation));
				},
				(1 / 60) * 1000
			);
		};

		let lastTick = 0;

		let playerPlaneID = { id: '' };

		socket.onmessage = (event) => {
			try {
				const data: ServerTick = JSON.parse(event.data) as ServerTick;

				lastTick = data.tick;

				// @ts-ignore
				if (data.channel === 'Chat') {
					// @ts-ignore
					messageSubscribers.forEach((s) => s(data.messages));
				}

				data.serverEvents.forEach((e) => {
					if (e.tick < lastTick) {
						return;
					}

					if (e.type === 'destroy') {
						const actorToDelete = objects.get(e.id);

						if (!actorToDelete) {
							return;
						}

						actorToDelete.destroy();
					}

					if (e.type === 'hit') {
						console.log(e);

						console.log(playerPlaneID);

						if (e.instigatorID === playerPlaneID.id) {
							signalHit();
						}
					}
				});

				data.actors.forEach((o) => {
					if (objects.has(o.id)) {
						const object = objects.get(o.id);

						object?.replicate(o);
						object?.step(1 / 60);
						cameraRig.update();

						return;
					}

					if (o.type === 'ABullet') {
						const data = o.userData as RigidBodyReplicationDescriptor;

						const newBullet = new Bullet(
							new THREE.Vector3().copy(data.position),
							new THREE.Quaternion().copy(data.rotation),
							new THREE.Vector3().copy(data.linearVelocity)
						);
					}

					if (o.type === 'ATestCube') {
						const newCube = new ATestCube();
						objects.set(o.id, newCube);
						scene.add(newCube.object3D);
					}

					if (o.type === 'AAircraft') {
						const aircraft = new AAircraft();
						aircraft.id = o.id;
						// @ts-ignore
						objects.set(o.id, aircraft);
						scene.add(aircraft.object3D);

						if (aircraft.id === playerController.aircraftActorID) {
							// possess the aircraft
							playerPlaneID.id = aircraft.id;
							possessUserActor!(playerController, aircraft);
							aircraft.updateColor(playerController.user.id);
						}
					}

					if (o.type === 'ATargetBox') {
						const box = new ATargetBox();
						box.id = o.id;
						objects.set(o.id, box);
						scene.add(box.object3D);
					}
				});
			} catch (e) {
				console.log(e);
			}
		};
	});
</script>

<div class="canvasContainer">
	<canvas
		onpointerdown={captureMouse}
		oncontextmenu={(ev) => {
			ev.preventDefault();
		}}
		bind:this={canvasEl}
	></canvas>
</div>

<div class="ui">
	{#if planeStats}
		<div class="planeStats">
			<br />
			<br />
			<br />

			<div>
				Speed: {((new THREE.Vector3().copy(planeStats.linearVelocity).length() * 60) / 100).toFixed(
					1
				)} KM/h
			</div>
			<div>
				Thrust: {(planeStats.thrust * 100) | 0}%
			</div>
			<div>
				HP: {planeStats.hp | 0}
			</div>
		</div>
	{/if}

	<div class="aimCircle"></div>
	<div bind:this={aimDirectionEl} class="aimDirection">
		<div class="hitMarker" style="opacity: {showHitMarker}">
			<div class="i"></div>
			<div class="ii"></div>
			<div class="iii"></div>
			<div class="iiii"></div>
		</div>
	</div>

	<GameChat
		stream={messageStream}
		focused={chatFocused}
		onBlur={async () => {
			setTimeout(() => {
				canvasEl!.focus();
				chatFocused = false;
				captureMouse();
			}, 0);
		}}
	/>

	{#if showPauseMenu}
		<!-- svelte-ignore a11y_click_events_have_key_events -->
		<div onclick={() => captureMouse()} class="pauseMenuContainer" role="button" tabindex="0">
			<PauseMenu
				onActionClick={(a) => {
					switch (a) {
						case 'Continue':
							showPauseMenu = false;
							return;
						case 'Respawn':
							respawn();
							return;
						case 'Help':
							showHelp = true;
							return;
					}
				}}
			/>

			{#if showHelp}
				<HelpMenu
					open={showHelp}
					onClose={() => {
						showHelp = false;
					}}
				/>
			{/if}
		</div>
	{/if}
</div>

<style lang="scss">
	.planeStats {
		color: white;
		width: fit-content;
		font-family: 'Courier New', Courier, monospace;
		font-size: 20px;

		-webkit-text-stroke: 5px black;
		paint-order: stroke fill;

		padding: 16px;
	}

	.ui {
		position: fixed;
		width: 100%;
		height: 100%;
		top: 0;
		left: 0;

		pointer-events: none;
	}

	.pauseMenuContainer {
		position: absolute;
		width: 100%;
		height: 100%;
		background-color: rgba(black, 0.5);
		top: 0;
		left: 0;

		pointer-events: all;
	}

	.flex {
		display: flex;
		flex-direction: row;
		gap: 16px;

		h2 {
			margin-top: 0;
		}
	}

	.canvasContainer {
		position: fixed;
		width: 100%;
		height: 100%;
		top: 0;
		left: 0;
		background-color: black;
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

		.hitMarker {
			position: absolute;
			width: 0;
			height: 0;

			top: 50%;
			left: 50%;

			color: white;

			opacity: 0;

			div {
				content: '';
				position: absolute;
				top: -5px;
				left: -1px;

				font-size: 50px;
				text-align: center;

				width: 2px;
				height: 10px;
				background-color: white;
			}

			.i {
				transform: rotate(45deg) translateY(15px);
			}

			.ii {
				transform: rotate(135deg) translateY(15px);
			}

			.iii {
				transform: rotate(225deg) translateY(15px);
			}

			.iiii {
				transform: rotate(315deg) translateY(15px);
			}
		}
	}
</style>
