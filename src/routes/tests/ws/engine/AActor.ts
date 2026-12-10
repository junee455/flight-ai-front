// import { DI } from "../DI";

import * as THREE from 'three';
import type RAPIER from '@dimforge/rapier3d-compat';

export type ActorType = string;
export type ActorID = string;

export type RigidBodyReplicationDescriptor = {
	position: RAPIER.Vector3;
	rotation: RAPIER.Rotation;
	linearVelocity: RAPIER.Vector3;
	angularVelocity: RAPIER.Vector3;
};

export type ReplicationDescriptor<UserData = never> = {
	type: ActorType;
	id: ActorID;
	userData?: UserData;
};

export function replicateObject3D(
	object3D: THREE.Object3D,
	data: Pick<RigidBodyReplicationDescriptor, 'position' | 'rotation'>
) {
	object3D.position.copy(data.position);
	object3D.quaternion.copy(data.rotation);
}

export function replicateRigidBody(
	rigidBody: RAPIER.RigidBody,
	data: RigidBodyReplicationDescriptor
) {}

export abstract class AActor<T> {
	id: ActorID = '';
	type: ActorType = 'AActor';
	authority: 'SERVER' | 'CLIENT' = 'SERVER';

	constructor() {
		// const { engine } = DI();

		// engine.register(this);
	}

	onCollide(other?: AActor<unknown>): void {}

	step(dt: number) {}

	abstract replicate(data: ReplicationDescriptor<T>): void;

	destroy() {}
}
