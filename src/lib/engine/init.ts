import * as THREE from 'three';

import type { IRenderComponent } from './genericRenderComponent';

export type ThreeContextCallback = (context: IThreeContext) => void;

export interface IThreeContext {
	scene: THREE.Scene;
	camera: THREE.PerspectiveCamera;
	renderer: THREE.WebGLRenderer;
	canvas: HTMLCanvasElement;
	deltaTime: number;
	time: number;
}

export class ThreeContext implements IThreeContext {
	scene: THREE.Scene;
	camera: THREE.PerspectiveCamera;
	renderer: THREE.WebGLRenderer;
	canvas: HTMLCanvasElement;
	deltaTime: number = 0;
	time: number = 0;
	components: IRenderComponent[] = [];
	callbacks: ThreeContextCallback[] = [];

	constructor(
		scene: THREE.Scene,
		camera: THREE.PerspectiveCamera,
		renderer: THREE.WebGLRenderer,
		canvas: HTMLCanvasElement
	) {
		this.scene = scene;
		this.camera = camera;
		this.renderer = renderer;
		this.canvas = canvas;
	}

	public removeComponent(component: IRenderComponent) {
		this.components = this.components.filter((c) => c != component);
	}

	public addComponent(component: IRenderComponent) {
		this.components.push(component);
	}
}

export function initThree(canvas: HTMLCanvasElement): ThreeContext {
	const rect = canvas.getBoundingClientRect();

	const renderWidth = rect.width;
	const renderHeight = rect.height;

	canvas.width = renderWidth;
	canvas.height = renderHeight;
	const renderer = new THREE.WebGLRenderer({
		alpha: true,
		canvas
	});

	renderer.setSize(renderWidth, renderHeight);

	const scene = new THREE.Scene();
	const camera = new THREE.PerspectiveCamera(60, renderWidth / renderHeight, 0.1, 60000);

	const threeContext = new ThreeContext(scene, camera, renderer, canvas);

	let timeStart = 0;

	function animate(timestamp: number) {
		const deltaTime = (timestamp - timeStart) / 1000;
		const time = timestamp;
		timeStart = timestamp;

		threeContext.components.forEach((c) => {
			try {
				c.onRender({
					...threeContext,
					deltaTime,
					time
				});
			} catch {}
		});

		threeContext.callbacks.forEach((c) => {
			try {
				c({
					...threeContext,
					deltaTime,
					time
				});
			} catch (e) {
				console.log(e);
			}
		});

		renderer.render(scene, camera);
	}
	setTimeout(() => {
		renderer.setAnimationLoop(animate);
	}, 0);

	if (threeContext.canvas.parentElement) {
		const updateRendererOnResize = (width: number, height: number) => {
			camera.aspect = width / height;
			camera.updateProjectionMatrix();

			renderer.setSize(width, height);
		};

		const parentResizeObserver = new ResizeObserver((entries) => {
			const rect = entries[0].contentRect;

			updateRendererOnResize(rect.width, rect.height);
		});

		parentResizeObserver.observe(threeContext.canvas.parentElement);
	}

	return threeContext;
}
