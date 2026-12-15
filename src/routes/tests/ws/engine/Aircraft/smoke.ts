import * as THREE from 'three';
import { clamp } from 'three/src/math/MathUtils.js';
import { DI } from '../../../simulationFull/DI';

export type Particle = {
	scaleMul: number;
	position: THREE.Vector3;
	rotation: THREE.Quaternion;
	coreRotation: THREE.Quaternion;
	scale: THREE.Vector3;
	lifeTime: number;
	startPosition: THREE.Vector3;
};

export class Smoke {
	particleCount = 100;

	maxParticleLifeTime = 3;

	spawnLifetime = 0;

	// 0 - light mist, 0.5 - black smoke, 1 - fire
	damageRate = 0;

	smokeMaterial = new THREE.MeshStandardMaterial({
		color: '#ffffff',
		transparent: true,
		opacity: 0.3,
		depthWrite: false
	});

	fireCoreMaterial = new THREE.MeshStandardMaterial({
		color: '#fff',
		transparent: true,
		opacity: 0.1,
		depthWrite: false
	});

	meshSmoke = new THREE.InstancedMesh(
		new THREE.BoxGeometry(1, 1, 1),
		this.smokeMaterial,
		this.particleCount
	);

	meshFire = new THREE.InstancedMesh(
		new THREE.BoxGeometry(1, 1, 1),
		this.fireCoreMaterial,
		this.particleCount
	);

	// particles
	particles: Particle[] = [this.initParticle()];

	positionWorldPrev = new THREE.Vector3();

	camera = DI().context.camera;

	shouldSpawn = false;

	constructor() {
		this.meshSmoke.count = 1;
		this.meshSmoke.getWorldPosition(this.positionWorldPrev);

		this.meshSmoke.renderOrder = 1;
		this.meshFire.renderOrder = 2;

		// this.setDamageRate(1);
	}

	setDamageRate(rate: number) {
		this.damageRate = rate;

		this.fireCoreMaterial.color.set('#fa0');
		this.fireCoreMaterial.emissive.set('#fa0');
		this.fireCoreMaterial.needsUpdate = true;

		this.smokeMaterial.color.set('#a50');
		this.smokeMaterial.emissive.set('#a50');
		this.smokeMaterial.needsUpdate = true;
	}

	initParticle(): Particle {
		const helper = new THREE.Object3D();
		helper.rotation.setFromQuaternion(
			new THREE.Quaternion(Math.random(), Math.random(), Math.random(), Math.random()).normalize()
		);

		helper.updateMatrix();

		let worldPositionVector = new THREE.Vector3();

		return {
			lifeTime: 0,
			scaleMul: clamp(Math.random() * 2, 0.8, 2) + this.damageRate * 2,
			scale: new THREE.Vector3(0, 0, 0),
			position: helper.position
				.clone()
				.add(
					new THREE.Vector3(
						Math.random() * 2 - 1,
						Math.random() * 2 - 1,
						Math.random() * 2 - 1
					).multiplyScalar(0.8 * 0.2)
				),
			rotation: helper.quaternion.clone(),
			coreRotation: helper.quaternion.clone().multiply(new THREE.Quaternion().random()),
			startPosition: this.meshSmoke.getWorldPosition(worldPositionVector).clone()
		};
	}

	updateParticleTransform(p: Particle, dt: number): Particle {
		p.lifeTime += dt;
		if (p.lifeTime > this.maxParticleLifeTime) {
			return this.initParticle();
		}

		const timeNorm = p.lifeTime / this.maxParticleLifeTime - 0.2;

		let scale = Math.min(clamp(timeNorm * 3, 0, 1), 1 - timeNorm);

		// p.rotation.
		p.scale.copy(new THREE.Vector3(1, 1, 1).multiplyScalar(scale * p.scaleMul));
		p.position.add(new THREE.Vector3(0, 1, 0).multiplyScalar(dt * 2.5));

		return p;
	}

	step(dt: number) {
		this.spawnLifetime += dt;

		if (this.spawnLifetime >= this.maxParticleLifeTime / this.particleCount) {
			this.spawnLifetime = 0;

			if (this.shouldSpawn) {
				// create new particle, remove old
				this.particles = [this.initParticle(), ...this.particles.slice(-(this.particleCount - 1))];
			} else {
				//
				if (this.particles.length == 1) {
					this.particles = [];
				} else {
					this.particles = [...this.particles.slice(-(this.particles.length - 1))];
				}
			}
		}

		const mrx = new THREE.Matrix4();

		const cameraWorldPosition = new THREE.Vector3();
		this.camera.getWorldPosition(cameraWorldPosition);

		this.meshSmoke.count = this.particles.length;
		this.meshFire.count = this.particles.length;

		let worldPositionVector = new THREE.Vector3();

		worldPositionVector = this.meshSmoke.getWorldPosition(worldPositionVector);

		this.particles = this.particles.map((p, i) => {
			mrx.identity();

			const worldOffset = worldPositionVector.clone().sub(p.startPosition);

			let scale = p.scale.clone();
			let position = p.position.clone();

			// const distanceSq = p.startPosition.clone().sub(cameraWorldPosition).lengthSq();

			// if (distanceSq < 130) {
			// 	scale.set(distanceSq / 150, distanceSq / 150, distanceSq / 150);
			// 	position.multiply(scale);
			// }

			// const fadeDistanceSq = 110;

			// if (distanceSq < fadeDistanceSq) {
			// 	// scale.set(0.8, 0.8, 0.8);
			// 	position.multiplyScalar(0.3);
			// 	scale.set(0.5, 0.5, 0.5).multiplyScalar(distanceSq / fadeDistanceSq);
			// }

			// if (distanceSq < 30) {
			// scale.set(0, 0, 0);
			// }

			mrx.compose(position.clone().sub(worldOffset), p.rotation, scale);

			this.meshSmoke.setMatrixAt(i, mrx);

			mrx.identity();

			mrx.compose(position.clone().sub(worldOffset), p.coreRotation, scale.multiplyScalar(0.7));

			this.meshFire.setMatrixAt(i, mrx);

			const newParticle = this.updateParticleTransform(p, dt);

			return newParticle;
		});

		this.meshSmoke.instanceMatrix.needsUpdate = true;
		this.meshFire.instanceMatrix.needsUpdate = true;

		this.meshFire.computeBoundingBox();
		this.meshFire.computeBoundingSphere();

		this.meshSmoke.computeBoundingBox();
		this.meshSmoke.computeBoundingSphere();
	}
}
