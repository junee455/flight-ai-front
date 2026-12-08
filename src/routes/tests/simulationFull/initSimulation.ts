import * as THREE from 'three';
import { Aircraft } from './simulation/aircraft';
import type { ARigidBody } from './simulation/rigidBody';
import { generateAirplaneNew } from './graphics/generateAirplane';
import { PlaneAIController } from './simulation/planeAIController';

export function initSimulation(plane1: THREE.Object3D, botsNumber = 1, scene: THREE.Scene) {
	const playerPlane = new Aircraft(new THREE.Vector3(0, 0, 30));
	playerPlane.rootObject3D = plane1;

	const bots: {
		body: ARigidBody;
		controller: PlaneAIController;
	}[] = [];

	// init bots

	const materialWhite = new THREE.MeshBasicMaterial({
		color: '#ffff00'
	});

	for (let i = 0; i < botsNumber; i++) {
		const botBody = new Aircraft(
			new THREE.Vector3(Math.random() * 20 - 10, 30, Math.random() * 20 - 10)
		);

		const botMesh = generateAirplaneNew(materialWhite);

		botBody.rootObject3D = botMesh;

		const controller = new PlaneAIController(botBody);

		scene.add(botMesh);

		bots.push({
			body: botBody,
			controller
		});
	}

	return {
		playerPlane,
		bots
	};
}
