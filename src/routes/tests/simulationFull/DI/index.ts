import * as THREE from 'three';
import type { Simulation } from '../simulation';
import type RAPIER from '@dimforge/rapier3d-compat';
import type { ThreeContext } from '#lib/engine/index.ts';

export type TDIContainer = {
	context: ThreeContext
	simulation: Simulation;
	world: RAPIER.World;
};

let DIContainer: TDIContainer;

export async function initDI(context: ThreeContext, simulation: Simulation, world: RAPIER.World) {
	DIContainer = {
		context,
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
