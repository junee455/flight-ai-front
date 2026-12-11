import { v2_add, v2_mul, v2_sub, type Vector2 } from '#lib';
import * as THREE from 'three';
import { clamp } from 'three/src/math/MathUtils.js';

export type CameraRigOptions = {
	alwaysDrag?: boolean;
};

const defaultOptions: CameraRigOptions = {
	alwaysDrag: false
};

export class CameraRig {
	rotation: Vector2 = [0, 0];

	distance: number = 10;

	parent: THREE.Object3D = new THREE.Object3D();

	track?: THREE.Object3D;

	offset: THREE.Vector3 = new THREE.Vector3();

	inputSensetivity = 0.003;

	constructor(
		camera: THREE.Camera,
		scene: THREE.Scene,
		domElement: HTMLElement,
		options?: {
			alwaysDrag?: boolean;
			offset?: THREE.Vector3;
		}
	) {
		const _options = {
			...defaultOptions,
			...options
		};

		if (options?.offset) {
			this.offset = options.offset.clone();
		}

		scene.add(this.parent);
		this.parent.add(camera);

		camera.position.copy(this.offset);

		let dragging = false;

		let draggingPos: Vector2 = [0, 0];

		domElement.addEventListener('mousedown', (ev) => {
			if (ev.buttons & 2) {
				dragging = true;
				draggingPos = [ev.clientX, ev.clientY];
			}

			if (ev.buttons & 4) {
				console.log('middle');
			}
		});

		window.addEventListener('keydown', (ev) => {
			if (ev.altKey) {
				dragging = true;
			}
		});

		window.addEventListener('keyup', (ev) => {
			if (!ev.altKey) {
				dragging = false;
			}
		});

		domElement.addEventListener('mouseup', (ev) => {
			if (!(ev.buttons & 2)) {
				dragging = false;
			}
		});
		domElement.addEventListener('mousemove', (ev) => {
			if (!(dragging || _options.alwaysDrag)) {
				return;
			}

			const nextPos = [ev.clientX, ev.clientY] as Vector2;

			const dv: Vector2 = [clamp(ev.movementX, -20, 20), clamp(ev.movementY, -20, 20)];

			draggingPos = nextPos;

			this.rotation = v2_add(
				this.rotation,
				v2_mul(dv, [-this.inputSensetivity, -this.inputSensetivity])
			);

			this.parent.setRotationFromEuler(new THREE.Euler(0, this.rotation[0], 0));
			this.parent.rotateX(this.rotation[1]);
		});
	}

	attach(toTrack: THREE.Object3D) {
		this.track = toTrack;
	}

	update() {
		if (this.track) {
			this.parent.position.copy(this.track.position.clone().add(new THREE.Vector3(0, 1, 0)));
		}
	}
}
