<script lang="ts">
	import { initThree } from '#lib/engine/init.ts';
	import { onMount } from 'svelte';
	import * as THREE from 'three';
	import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
	import {
		TransformControls,
		type TransformControlsMode
	} from 'three/addons/controls/TransformControls.js';
	import { generateLevel } from './generateLevel';

	let transformControlsState = $state<TransformControls>();

	let transformMode = $state<TransformControlsMode>('translate');

	const setTransformControlsMode = (mode: TransformControlsMode) => {
		transformMode = mode;
		transformControlsState?.setMode(mode);
	};

	let transformSpace = $state<'world' | 'local'>('world');

	const setTransformSpace = (space: 'world' | 'local') => {
		transformSpace = space;
		transformControlsState?.setSpace(space);
	};

	type ObjectWithChildren = { obj: THREE.Object3D; children?: ObjectWithChildren[] };

	let outlineObjects = $state<ObjectWithChildren[]>([]);

	let activeObject = $state<THREE.Object3D>();

	const trackRootObject = (obj: THREE.Object3D) => {
		const buildHierarchy = (o: THREE.Object3D): ObjectWithChildren => {
			const children: ObjectWithChildren[] = [];

			o.traverse((oo) => {
				if (oo === o) {
					return;
				}

				if (!oo.isObject3D) {
					return;
				}

				if (oo.parent !== o) {
					return;
				}

				const child = buildHierarchy(oo);
				children.push(child);
			});

			return {
				obj: o,
				children: children.length ? children : undefined
			};
		};

		const hierarchy = buildHierarchy(obj);

		outlineObjects.push(hierarchy);

		console.log(outlineObjects);
	};

	let objectPosition = $state<{
		x: number;
		y: number;
		z: number;
	}>({
		x: 0,
		y: 0,
		z: 0
	});

	const getPositionProps = (key: 'x' | 'y' | 'z') => {
		const value = objectPosition[key];

		const onchange = (
			v: Event & {
				currentTarget: EventTarget & HTMLInputElement;
			}
		) => {
			const num = Number(v.currentTarget.value);

			if (Number.isNaN(num) || !Number.isFinite(num)) {
				return;
			}

			objectPosition[key] = num;

			if (activeObject) {
				activeObject.position[key] = num;
			}
		};

		return {
			value,
			onchange
		};
	};

	let transformControls = $state<TransformControls>();

	let prevTransformControlsCallback = $state<() => void>();

	const setActiveObject = (obj: THREE.Object3D) => {
		transformControls?.detach();

		activeObject = obj;

		transformControls?.attach(obj);

		if (prevTransformControlsCallback) {
			transformControls?.removeEventListener('change', prevTransformControlsCallback);
		}

		objectPosition = {
			x: obj.position.x,
			y: obj.position.y,
			z: obj.position.z
		};

		prevTransformControlsCallback = () => {
			if (activeObject) {
				objectPosition = {
					x: obj.position.x,
					y: obj.position.y,
					z: obj.position.z
				};
			}
		};

		transformControls?.addEventListener('change', prevTransformControlsCallback);
	};

	onMount(() => {
		const canvasEl = document.getElementById('canvas') as HTMLCanvasElement;

		if (!canvasEl) {
			return;
		}

		const context = initThree(canvasEl);

		const { camera, renderer, scene } = context;

		camera.position.set(10, 10, 10);

		const orbitControls = new OrbitControls(camera, renderer.domElement);

		transformControls = new TransformControls(camera, renderer.domElement);
		transformControls.setMode('translate');
		transformControls.setSpace('world');
		transformControls.addEventListener('dragging-changed', (ev) => {
			orbitControls.enabled = !ev.value;
		});

		transformControlsState = transformControls;

		scene.add(transformControls.getHelper());

		const axesHelper = new THREE.AxesHelper(2);

		scene.add(axesHelper);

		const levelMesh = generateLevel();

		trackRootObject(levelMesh);

		setActiveObject(levelMesh);

		scene.add(levelMesh);

		context.callbacks.push(({ time, deltaTime }) => {
			transformControls?.update(deltaTime);

			// camera
			// mesh.rotation.x = time / 2000;
			// mesh.rotation.y = time / 1000;

			// shaderPlaneMesh.rotation.x = time / 2000;
			// shaderPlaneMesh.rotation.y = time / 2000;
		});
	});
</script>

<div class="page flex row">
	<div class="mainContent flex col">
		<div class="menuTop">
			<button
				class={{
					highlight: transformMode === 'translate'
				}}
				// aria-checked={transformMode === 'translate'}
				onclick={() => setTransformControlsMode('translate')}
			>
				Translate
			</button>
			<button
				class={{
					highlight: transformMode === 'rotate'
				}}
				onclick={() => setTransformControlsMode('rotate')}
			>
				Rotate
			</button>
			<button
				class={{
					highlight: transformMode === 'scale'
				}}
				onclick={() => setTransformControlsMode('scale')}
			>
				Scale
			</button>
			<div>|</div>
			<button
				class={{
					highlight: transformSpace === 'local'
				}}
				onclick={() => setTransformSpace('local')}
			>
				Local
			</button>
			<button
				class={{
					highlight: transformSpace === 'world'
				}}
				onclick={() => setTransformSpace('world')}
			>
				World
			</button>
		</div>
		<div class="canvasContainer">
			<canvas id="canvas"></canvas>
		</div>
	</div>
	<div class="outline">
		<button>One</button>
		<button>Two</button>

		{#if activeObject && objectPosition}
			<div>
				{activeObject.name}
				<input {...getPositionProps('x')} />
				<input {...getPositionProps('y')} />
				<input {...getPositionProps('z')} />
			</div>
		{/if}

		{#snippet RenderHierarchy(obj: ObjectWithChildren)}
			<button onclick={() => setActiveObject(obj.obj)}>{obj.obj.uuid.slice(0, 4)}</button>
			<div style="padding-left: 16px">
				{#if obj.children?.length}
					{#each obj.children as child}
						{@render RenderHierarchy(child)}
					{/each}
				{/if}
			</div>
		{/snippet}

		{#each outlineObjects as obj (obj.obj.uuid)}
			{@render RenderHierarchy(obj)}
		{/each}
	</div>
</div>

<style lang="scss">
	.outline {
		width: 200px;
		overflow: hidden;

		background-color: #222;
		padding: 8px;
	}

	.menuTop {
		h1 {
			margin: 0;
		}

		background-color: #222;
		padding: 8px;
		display: flex;
		gap: 8px;
		align-items: end;
	}

	.canvasContainer {
		width: 100%;
		height: 100%;

		max-width: 100%;
		max-height: 100%;

		flex-grow: 1;

		overflow: hidden;
	}

	#canvas {
		border: none;
		padding: 0;
		position: absolute;
		top: 0;
		left: 0;
	}

	.controls {
		h1 {
			margin: 0;
		}

		display: flex;
		gap: 16px;

		align-items: end;
	}

	.flex {
		display: flex;

		&.col {
			flex-direction: column;
		}

		&.row {
			flex-direction: row;
		}
	}

	.page {
		min-height: 100%;
		width: 100%;
	}

	:global(body, html) {
		background-color: black;
		color: white;
		margin: 0;
		padding: 0;

		width: 100%;
		height: 100%;
	}

	:global(*) {
		position: relative;
		box-sizing: border-box;
	}

	.mainContent {
		flex-grow: 1;
	}
</style>
