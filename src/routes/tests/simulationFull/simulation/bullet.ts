import * as THREE from 'three';
import { ARigidBody } from './rigidBody';
import { DI } from '../DI';
import RAPIER from '@dimforge/rapier3d-compat';

const RAD = Math.PI / 180;

const bulletGeometry = new THREE.BoxGeometry(1, 1, 1);

bulletGeometry.rotateY(45 * RAD);
bulletGeometry.rotateX(45 * RAD);
bulletGeometry.scale(...new THREE.Vector3(1, 1, 6).multiplyScalar(0.06).toArray());

const bulletMaterial = new THREE.MeshBasicMaterial({
	color: '#ffff00'
});

export function spawnBullet() {
	return new THREE.Mesh(bulletGeometry, bulletMaterial);
}

export class Bullet extends ARigidBody {
	bodyDescription: RAPIER.RigidBodyDesc;

	scheduledForDestroy = false;

	autoDestroyTimeout: ReturnType<typeof setInterval>;

	constructor(position: THREE.Vector3, rotation: THREE.Quaternion, initialVelocity: THREE.Vector3) {
		super();

		this.bodyDescription = RAPIER.RigidBodyDesc.dynamic();

		const { bodyDescription } = this;

		bodyDescription.setGravityScale(1 / 3);
		bodyDescription.setRotation(rotation.clone());
		bodyDescription.setTranslation(...position.toArray());
		bodyDescription.setLinvel(...initialVelocity.toArray());

		bodyDescription.mass = 10;

		const { scene } = DI().context;

		this.rootObject3D = new THREE.Object3D();
		const bulletMesh = spawnBullet();
		this.rootObject3D.add(bulletMesh);

		bulletMesh.rotateY(Math.random() * 0.2 - 0.1);
		bulletMesh.rotateX(Math.random() * 0.2 - 0.1);
		// bulletMesh.rotateZ(Math.random());

		scene.add(this.rootObject3D);

		bodyDescription.ccdEnabled = true;

		bodyDescription.setLinvel(...new THREE.Vector3(0, 0, -100).applyQuaternion(rotation).toArray());
		bodyDescription.setLinearDamping(0);

		this.rootBody = DI().simulation.world.createRigidBody(bodyDescription);

		const bulletColliderDesc = RAPIER.ColliderDesc.cuboid(0.1, 0.1, 0.3);
		bulletColliderDesc.setActiveEvents(RAPIER.ActiveEvents.COLLISION_EVENTS);

		DI().simulation.world.createCollider(bulletColliderDesc, this.rootBody);

		this.rootBody.userData = this;

		this.autoDestroyTimeout = setTimeout(() => {
			this.destroy();
		}, 2000);
	}

	onCollide(other: RAPIER.RigidBody) {
		this.destroy();
	}

	destroy() {
		if (this.scheduledForDestroy) {
			return;
		}

		clearTimeout(this.autoDestroyTimeout);

		this.scheduledForDestroy = true;

		const { simulation } = DI();

		setTimeout(() => {
			simulation.world.removeRigidBody(this.rootBody!);
			this.rootObject3D!.removeFromParent();
			this.rootObject3D!.dispose();
		}, 200);
	}
}
