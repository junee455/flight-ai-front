import * as THREE from 'three';
import type { Vector3 } from '#lib/math/3d/types.ts';
import type { RigidBody } from '@dimforge/rapier3d';

type RRigidBody = import('@dimforge/rapier3d').RigidBody;

export class RigidBodyUserData {
	body?: RRigidBody;
}

export abstract class ARigidBody {
	rootObject3D?: THREE.Object3D;
	rootBody?: RigidBody;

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

	onCollide(other: RigidBody | null) {}

	step(dt: number) {
		this.syncWith3dObject();
	}
}
