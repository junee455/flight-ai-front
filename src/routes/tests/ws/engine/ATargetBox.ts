import * as THREE from 'three';

import {
	AActor,
	replicateObject3D,
	type ActorType,
	type ReplicationDescriptor,
	type RigidBodyReplicationDescriptor
} from './AActor';
import { DI } from '../../simulationFull/DI';

export class ATargetBox extends AActor<RigidBodyReplicationDescriptor> {
	override type: ActorType = 'ATargetBox';

	object3D: THREE.Object3D;

	constructor() {
		super();
		this.object3D = new THREE.Mesh(
			new THREE.BoxGeometry(8, 8, 8),
			new THREE.MeshStandardMaterial({
				color: '#0000ff'
			})
		);
	}

	override replicate(data: ReplicationDescriptor<RigidBodyReplicationDescriptor>) {
		const userData = data.userData!;

		replicateObject3D(this.object3D, userData);
	}

	override destroy(): void {
		const { scene } = DI().context;

		scene.remove(this.object3D);
	}
}
