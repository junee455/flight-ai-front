import * as THREE from 'three';
import { type LiftSurface, LiftSurfaceSimulator } from './liftSurface';
import type { Vector3 } from '#lib/math/3d/types.ts';
import { Bullet, spawnBullet } from './bullet';
import { DI } from '../DI';
import { ARigidBody } from './rigidBody';
import RAPIER from '@dimforge/rapier3d-compat';

export class Aircraft extends ARigidBody {
	readonly shotsPerSecond = 3;

	shotTimer = 0;

	liftSurfaceSimulator = new LiftSurfaceSimulator();

	liftSurfaces: LiftSurface[] = [
		// wings
		{
			position: new THREE.Vector3(-2.5, -0.3, 0),
			normal: new THREE.Vector3(0.1, 1, 0).normalize(),
			area: 1.5
		},
		{
			position: new THREE.Vector3(2.5, -0.3, 0),
			normal: new THREE.Vector3(-0.1, 1, 0).normalize(),
			area: 1.5
		},
		// stabs
		{
			position: new THREE.Vector3(0, 0, 4),
			normal: new THREE.Vector3(0, 1, 0),
			area: 1
		},
		// face
		{
			position: new THREE.Vector3(0, 0, 0),
			normal: new THREE.Vector3(0, 0, 1),
			area: 0.1
		},
		// vertical body
		{
			position: new THREE.Vector3(0, 0, 0),
			normal: new THREE.Vector3(1, 0, 0),
			area: 0.5
		},
		// rudder
		{
			position: new THREE.Vector3(0, 1, 3.5),
			normal: new THREE.Vector3(1, 0, 0),
			area: 0.5
		}
	].map((s) => ({
		...s,
		area: s.area * 1
	}));

	constructor(initialPosition?: THREE.Vector3) {
		super();
		const { simulation } = DI();

		const rigidBodyDescription = RAPIER.RigidBodyDesc.dynamic();

		const mass = 10;

		const angularInertia = mass * 1.2;

		rigidBodyDescription.mass = mass;
		rigidBodyDescription.linearDamping = 0;
		rigidBodyDescription.principalAngularInertia = {
			x: angularInertia,
			y: angularInertia,
			z: angularInertia
		};
		rigidBodyDescription.setCcdEnabled(true);

		rigidBodyDescription.setLinvel(0, 0, -50);

		rigidBodyDescription.angularDamping = 0;

		this.rootBody = simulation.world.createRigidBody(rigidBodyDescription);

		this.rootBody.setRotation(
			new THREE.Quaternion().setFromEuler(new THREE.Euler(-0.5, 0, 0)),
			true
		);

		this.rootBody.setTranslation(
			new THREE.Vector3(0, 10, 0).add(initialPosition || new THREE.Vector3(0, 0, 0)),
			true
		);

		const colliderDesc = RAPIER.ColliderDesc.cuboid(0.08, 0.12, 1.4);
		simulation.world.createCollider(colliderDesc, this.rootBody);

		this.applyLiftSurfacesRotation();

		this.liftSurfaceSimulator.rigidBody = this.rootBody;

		this.rootBody.userData = this;
	}

	applyLiftSurfacesRotation() {
		this.liftSurfaceSimulator.surfaces = this.liftSurfaces.map((s) => {
			const rootBodyQuat = new THREE.Quaternion().copy(this.rootBody!.rotation());

			const newNormal = s.normal.clone().applyQuaternion(rootBodyQuat);

			const newPosition = s.position.clone().applyQuaternion(rootBodyQuat);

			return {
				...s,
				position: newPosition,
				normal: newNormal
			};
		});
	}

	override step(dt: number): void {
		this.rootBody!.resetForces(true);
		this.rootBody!.resetTorques(true);

		this.shotTimer = Math.max(0, this.shotTimer - dt);

		super.beforeStep(dt);

		this.applyLiftSurfacesRotation();

		const rootBodyQuat = new THREE.Quaternion().copy(this.rootBody!.rotation());

		let forceVector = new THREE.Vector3(0, 0, -100).applyQuaternion(rootBodyQuat);

		this.rootBody!.addForce(forceVector, true);

		const liftForces = this.liftSurfaceSimulator.applyForces();

		// this.rootBody!.addForce(liftForces.force, true);
		// this.rootBody!.addTorque(liftForces.torque, true);

		super.step(dt);
	}

	applyRotationInput(input: THREE.Euler) {
		let { x, y, z } = input;

		const RAD = 1 / (180 / Math.PI);

		// stabilizers
		const stabMaxAngle = 30;

		this.liftSurfaces[2].normal = new THREE.Vector3(0, 1, 0).applyEuler(
			new THREE.Euler(-x * stabMaxAngle * RAD, 0, 0)
		);

		const aeleronsTrim = 0;

		const aeleronsMaxAngle = 10;

		// aelerons
		this.liftSurfaces[0].normal = new THREE.Vector3(0.1, 1, 0)
			.normalize()
			.applyEuler(new THREE.Euler(-(z - aeleronsTrim) * aeleronsMaxAngle * RAD, 0, 0));
		this.liftSurfaces[1].normal = new THREE.Vector3(-0.1, 1, 0)
			.normalize()
			.applyEuler(new THREE.Euler((z + aeleronsTrim) * aeleronsMaxAngle * RAD, 0, 0));

		// rudder
		this.liftSurfaces[5].normal = new THREE.Vector3(1, 0, 0).applyEuler(
			new THREE.Euler(0, -y * 10 * RAD, 0)
		);
	}

	shoot() {
		if (this.shotTimer > Number.EPSILON) {
			return;
		}

		const rotation = new THREE.Quaternion().copy(this.rootBody!.rotation());

		const bullet = new Bullet(
			new THREE.Vector3()
				.copy(this.rootBody!.translation())
				.add(new THREE.Vector3(0, 0, -2).applyQuaternion(rotation)),
			rotation,
			new THREE.Vector3().copy(this.rootBody!.linvel())
			//
		);

		this.shotTimer = 1 / 10;
	}
}
