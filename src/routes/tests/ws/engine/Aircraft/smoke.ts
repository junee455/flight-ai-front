import * as THREE from 'three';
import { clamp } from 'three/src/math/MathUtils.js';
import { DI } from '../../../simulationFull/DI';

export type Particle = {
	position: THREE.Vector3;
	rotation: THREE.Quaternion;
	scale: THREE.Vector3;
	lifeTime: number;
	startPosition: THREE.Vector3;
};

export class Smoke {
	particleCount = 100;

	maxParticleLifeTime = 5;

	spawnLifetime = 0;

	// 0 - light mist, 0.5 - black smoke, 1 - fire
	material = new THREE.MeshStandardMaterial({
		color: '#ffffff',
		transparent: true,
		opacity: 0.3
	});

	mesh = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), this.material, this.particleCount);

	// particles
	particles: Particle[] = [this.initParticle()];

	positionWorldPrev = new THREE.Vector3();

	camera = DI().context.camera;

	constructor() {
		this.mesh.count = 1;
		this.mesh.getWorldPosition(this.positionWorldPrev);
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
			scale: new THREE.Vector3(0, 0, 0),
			position: helper.position.clone(),
			rotation: helper.quaternion.clone(),
			startPosition: this.mesh.getWorldPosition(worldPositionVector)
		};
	}

	updateParticleTransform(p: Particle, dt: number): Particle {
		p.lifeTime += dt;
		if (p.lifeTime > this.maxParticleLifeTime) {
			return this.initParticle();
		}

		let scale = 0;

		if (p.lifeTime > 0.5) {
			scale = clamp(p.lifeTime * 0.5, 0.5, 2);
		}

		// p.rotation.
		p.scale.copy(new THREE.Vector3(1, 1, 1).multiplyScalar(scale));
		p.position.add(new THREE.Vector3(0, 1, 0).multiplyScalar(dt * 0.5));

		return p;
	}

	setColor(color: number) {}

	step(dt: number) {
		this.spawnLifetime += dt;

		if (this.spawnLifetime >= this.maxParticleLifeTime / this.particleCount) {
			this.spawnLifetime = 0;
			this.particles = [this.initParticle(), ...this.particles.slice(-(this.particleCount - 1))];
		}

		const mrx = new THREE.Matrix4();

		this.mesh.count = this.particles.length;

		let worldPositionVector = new THREE.Vector3();

		worldPositionVector = this.mesh.getWorldPosition(worldPositionVector);

		this.particles = this.particles.map((p, i) => {
			mrx.identity();

			const worldOffset = worldPositionVector.clone().sub(p.startPosition);

			mrx.compose(p.position.clone().sub(worldOffset), p.rotation, p.scale);

			const newParticle = this.updateParticleTransform(p, dt);

			this.mesh.setMatrixAt(i, mrx);

			this.mesh.instanceMatrix.needsUpdate = true;

			return newParticle;
		});
	}
}
