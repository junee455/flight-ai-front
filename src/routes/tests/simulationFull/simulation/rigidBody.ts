import * as THREE from 'three';
import type { Vector3 } from '#lib/math/3d/types.ts';

import RAPIER from '@dimforge/rapier3d-compat';

export class RigidBodyUserData {
	body?: RAPIER.RigidBody;
}

export abstract class ARigidBody {
	rootObject3D?: THREE.Object3D;
	rootBody?: RAPIER.RigidBody;

	constructor() {}

	beforeStep(dt: number) {}

	afterStep(dt: number) {}

	getVelocityAtPoint(point: Vector3) {
		// const rotationVelocity
	}

	syncWith3dObject() {
		if (!this.rootBody || !this.rootObject3D) {
			return;
		}

		this.rootObject3D.position.copy(this.rootBody.translation());
		this.rootObject3D.quaternion.copy(this.rootBody.rotation());
	}

	onCollide(other: RAPIER.RigidBody | null) {}

	step(dt: number) {
		this.syncWith3dObject();
	}
}
