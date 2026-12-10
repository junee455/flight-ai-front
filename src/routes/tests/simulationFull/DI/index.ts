import * as THREE from 'three';
import type { Simulation } from '../simulation';
import type RAPIER from '@dimforge/rapier3d-compat';

export type TDIContainer = {
	scene: THREE.Scene;
	simulation: Simulation;
	world: RAPIER.World;
};

let DIContainer: TDIContainer;

export async function initDI(scene: THREE.Scene, simulation: Simulation, world: RAPIER.World) {
	DIContainer = {
		scene,
		simulation,
		world
	};
}

export function DI() {
	if (!DIContainer) {
		throw new Error('DIContainer not initialized');
	}

	return DIContainer;
}
