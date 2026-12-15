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

	dragging = false;

	alwaysDrag = false;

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

		this.alwaysDrag = _options.alwaysDrag || false;

		if (options?.offset) {
			this.offset = options.offset.clone();
		}

		scene.add(this.parent);
		this.parent.add(camera);

		camera.position.copy(this.offset);

		let draggingPos: Vector2 = [0, 0];

		let perspectiveCamera = false;
		let baseFov = 0;

		if (camera instanceof THREE.PerspectiveCamera) {
			perspectiveCamera = true;
			baseFov = camera.fov;
		}

		domElement.addEventListener('mousedown', (ev) => {
			console.log(ev.buttons);

			if (ev.buttons & 2) {
				this.dragging = true;
				draggingPos = [ev.clientX, ev.clientY];

				if (perspectiveCamera) {
					(camera as THREE.PerspectiveCamera).fov = baseFov * 0.3;
					(camera as THREE.PerspectiveCamera).updateProjectionMatrix();
				}
			}
		});

		domElement.addEventListener('mouseup', (ev) => {
			if (!(ev.buttons & 2)) {
				this.dragging = false;

				if (perspectiveCamera) {
					(camera as THREE.PerspectiveCamera).fov = baseFov;
					(camera as THREE.PerspectiveCamera).updateProjectionMatrix();
				}
			}
		});
		domElement.addEventListener('mousemove', (ev) => {
			if (!(this.dragging || this.alwaysDrag)) {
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
