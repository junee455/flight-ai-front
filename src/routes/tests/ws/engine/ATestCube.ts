import * as THREE from 'three';
import RAPIER from '@dimforge/rapier3d-compat';
import { AActor, type ReplicationDescriptor } from './AActor';
import { DI } from '../../simulationFull/DI';

export type ATestCubeReplicateData = {
	position: RAPIER.Vector3;
	rotation: RAPIER.Rotation;
};

export class ATestCube extends AActor<ATestCubeReplicateData> {
	override type = 'ATestCube';
  
	rigidBody: RAPIER.RigidBody;
	object3D: THREE.Object3D;

	constructor() {
		super();

		const { world } = DI();

		const cubeRBDesc = RAPIER.RigidBodyDesc.kinematicPositionBased();
		const cubeColliderDesc = RAPIER.ColliderDesc.cuboid(0.5, 0.5, 0.5);

		this.object3D = new THREE.Mesh(
			new THREE.BoxGeometry(1, 1, 1),
			new THREE.MeshBasicMaterial({
				color: '#ff0000'
			})
		);

		this.rigidBody = world.createRigidBody(cubeRBDesc);

		world.createCollider(cubeColliderDesc, this.rigidBody);
	}

	replicate(data: ReplicationDescriptor<ATestCubeReplicateData>): void {
		const userData = data.userData!;

		this.object3D.position.copy(userData.position);
		this.object3D.quaternion.copy(userData.rotation);
	}
}
