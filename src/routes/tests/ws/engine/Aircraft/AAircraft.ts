import * as THREE from 'three';
import type RAPIER from '@dimforge/rapier3d-compat';
import {
	AActor,
	replicateObject3D,
	replicateRigidBody,
	type ReplicationDescriptor,
	type RigidBodyReplicationDescriptor
} from '../AActor';
import {
	generateAirplaneNew,
	generateAirplaneOld
} from '../../../simulationFull/graphics/generateAirplane';
import { DI } from '../../../simulationFull/DI';
import { Bullet, spawnBullet } from '../../../simulationFull/simulation/bullet';
import type { UserID } from '../types';
import { Smoke } from './smoke';
import { AFlame } from './AFlame';

export type InputAircraftEvent =
	| {
			type: 'shoot';
			shooting: boolean;
	  }
	| {
			type: 'rotation';
			angles: [number, number, number];
	  }
	| {
			type: 'thrust';
			thrust: number;
	  };

export type AAircraftReplicateData = {
	shotsPerSecond: number;
	maxThrust: number;
	thrust: number;
	shooting: boolean;
	hp: number;
	userID: UserID;
} & RigidBodyReplicationDescriptor;

export class AAircraft extends AActor<AAircraftReplicateData> {
	override type = 'AAircraft';

	userID: UserID = '';

	shootTimer = 0;

	material = new THREE.MeshStandardMaterial({
		color: '#ccc',
		flatShading: true
	});

	object3D: THREE.Object3D = generateAirplaneOld(this.material);

	replicationData?: AAircraftReplicateData;

	smoke = new Smoke();

	flame = new AFlame();

	constructor() {
		super();
		const { scene } = DI().context;

		scene.add(this.smoke.meshSmoke);
		scene.add(this.smoke.meshFire);

		this.object3D.add(this.flame.rootObject);

		this.flame.rootObject.position.set(0, 0.1, -0.5);
	}

	updateColor(id: string) {
		const randomHue = ((Number(id) * 2488) % 1337) / 1337;

		this.material.color = new THREE.Color().setHSL(randomHue, 1, 0.5);

		this.material.needsUpdate = true;
	}

	shoot() {
		if (!this.replicationData) {
			return;
		}

		if (this.shootTimer > Number.EPSILON) {
			return;
		}

		const rotation = new THREE.Quaternion().copy(this.replicationData.rotation);

		const bullet = new Bullet(
			new THREE.Vector3()
				.copy(this.replicationData.position)
				.add(new THREE.Vector3(0, 0, -1).applyQuaternion(rotation)),
			rotation,
			new THREE.Vector3().copy(this.replicationData.linearVelocity)
			//
		);

		this.flame.ignite();

		this.shootTimer = 1 / this.replicationData.shotsPerSecond;
	}

	override step(dt: number) {
		this.smoke.step(dt);
		this.flame.step(dt);

		if (this.replicationData && this.replicationData.thrust > 0) {
			this.smoke.shouldSpawn = true;
		} else {
			this.smoke.shouldSpawn = false;
		}

		this.shootTimer = Math.max(0, this.shootTimer - dt);

		this.smoke.meshSmoke.position.copy(this.object3D.position);
		this.smoke.meshFire.position.copy(this.object3D.position);

		if (this.replicationData?.shooting) {
			this.shoot();
		}
	}

	override replicate(data: ReplicationDescriptor<AAircraftReplicateData>) {
		const userData = data.userData!;

		this.replicationData = userData;

		replicateObject3D(this.object3D, userData);

		if (this.userID !== this.replicationData.userID) {
			this.userID = this.replicationData.userID;
			this.updateColor(this.userID);
		}
	}
}
