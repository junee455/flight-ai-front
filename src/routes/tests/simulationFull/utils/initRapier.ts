import type { World } from '@dimforge/rapier3d';
import * as THREE from 'three';

type TRAPIER = typeof import('@dimforge/rapier3d');

const targetMaterial = new THREE.MeshBasicMaterial({
	color: '#ff0000'
});

const targetGeometry = new THREE.BoxGeometry(1, 1, 1);

function createTarget(
	position: THREE.Vector3,
	rotation: THREE.Euler,
	RAPIER: TRAPIER,
	world: World
) {
	const testCube = new THREE.Mesh(targetGeometry, targetMaterial);

	// Create the ground
	let groundColliderDesc = RAPIER.ColliderDesc.cuboid(100.0, 1, 100.0);
	world.createCollider(groundColliderDesc);

	// Create a dynamic rigid-body.
	let rigidBodyDesc = RAPIER.RigidBodyDesc.dynamic()
		.setTranslation(...position.toArray())
		.setRotation(new THREE.Quaternion().setFromEuler(rotation));
	let rigidBody = world.createRigidBody(rigidBodyDesc);

	// Create a cuboid collider attached to the dynamic rigidBody.
	let colliderDesc = RAPIER.ColliderDesc.cuboid(0.5, 0.5, 0.5);
	let collider = world.createCollider(colliderDesc, rigidBody);

	// rigidBody.userData = new BulletBodyUserData();

	return {
		mesh: testCube,
		rigidBody: rigidBody
	};
}

export function initTargets(RAPIER: TRAPIER, world: World, scene: THREE.Scene) {
	const targets = [] as ReturnType<typeof createTarget>[];

	for (let i = 0; i < 10; i++) {
		const randomRotation = new THREE.Euler(
			Math.random() * 2 - 1,
			Math.random() * 2 - 1,
			Math.random() * 2 - 1
		);
		const randomPosition = new THREE.Vector3(Math.random() * 2 - 1, 0, Math.random() * 2 - 1);
		randomPosition.multiplyScalar(30);
		randomPosition.y = 30;

		const target = createTarget(randomPosition, randomRotation, RAPIER, world);

		scene.add(target.mesh);

		targets.push(target);
	}

	setInterval(() => {
		targets.forEach((t) => {
			let position = t.rigidBody.translation();
			let rotation = t.rigidBody.rotation();

			t.mesh.position.copy(position);
			t.mesh.quaternion.copy(rotation);
		});
	}, 10);
}
