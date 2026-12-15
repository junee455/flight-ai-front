import * as THREE from 'three';

const RAD = Math.PI / 180;

export class AFlame {
	rootObject = new THREE.Object3D();
	outerFlame: THREE.Object3D;
	innerFlame: THREE.Object3D;

	fireOuterMat = new THREE.MeshStandardMaterial({
		color: '#fa0',
		emissive: '#fa0',
		transparent: true,
		opacity: 0.5,
		depthWrite: false
	});

	fireInnerMat = new THREE.MeshStandardMaterial({
		color: '#a00',
		emissive: '#a00',
		transparent: true,
		opacity: 1,
		depthWrite: false
	});

	scale = 0;

	constructor() {
		const flameGeometry = new THREE.BoxGeometry(1, 1, 1);
		flameGeometry.rotateY(45 * RAD);
		flameGeometry.rotateX(45 * RAD);
		flameGeometry.scale(...new THREE.Vector3(1, 1, 4).multiplyScalar(0.1).toArray());

		this.outerFlame = new THREE.Mesh(flameGeometry, this.fireOuterMat);

		this.innerFlame = new THREE.Mesh(flameGeometry, this.fireInnerMat);

		this.innerFlame.scale.multiplyScalar(0.5);

		this.outerFlame.renderOrder = 2;
		this.innerFlame.renderOrder = 1;

    this.innerFlame.position.set(0, 0, 0.1);

		this.rootObject.add(this.outerFlame);
		this.outerFlame.add(this.innerFlame);

    this.outerFlame.position.set(0, 0, -0.4);
    
		this.rootObject.scale.set(0, 0, 0);
	}

	ignite() {
		this.scale = 1;
		this.randomizeRotation();
	}

	step(dt: number) {
		this.rootObject.scale.set(this.scale, this.scale, this.scale);
		this.scale = Math.max(0, (this.scale - dt) ** 3);
	}

	randomizeRotation() {
		this.rootObject.rotateZ(Math.random());
		this.innerFlame.rotateZ(Math.random());
	}
}
