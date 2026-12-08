import * as THREE from 'three';
import type { Simulation } from '../simulation';

export type TDIContainer = {
	RAPIER: typeof import('@dimforge/rapier3d');
	scene: THREE.Scene;
	simulation: Simulation;
};

let DIContainer: TDIContainer;

export async function initDI(
	RAPIER: typeof import('@dimforge/rapier3d'),
	scene: THREE.Scene,
	simulation: Simulation
) {
	DIContainer = {
		RAPIER,
		scene,
		simulation
	};
}

export function DI() {
	if (!DIContainer) {
		throw new Error('DIContainer not initialized');
	}

	return DIContainer;
}
