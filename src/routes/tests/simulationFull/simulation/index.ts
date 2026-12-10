import RAPIER from '@dimforge/rapier3d-compat';
import { ARigidBody } from './rigidBody';
import { AActor } from '../../ws/engine/AActor';

export class Simulation {
	world: RAPIER.World;

	globalEventQueue: RAPIER.EventQueue;

	constructor() {
		let gravity = { x: 0.0, y: -9.81, z: 0.0 };
		this.world = new RAPIER.World(gravity);
		this.world.timestep = 1 / 60;

		const eventQueue = new RAPIER.EventQueue(true);

		this.globalEventQueue = eventQueue;
	}

	step(dt: number) {
		this.world.step(this.globalEventQueue);
		this.world.bodies.forEach((b) => {
			if (b.userData instanceof ARigidBody) {
				b.userData.step(dt);
			}
		});

		this.globalEventQueue.drainCollisionEvents((id1, id2, started) => {
			const body1 = this.world.getCollider(id1).parent();
			const body2 = this.world.getCollider(id2).parent();

			if (body1?.userData instanceof AActor) {
				body1.userData.onCollide(body2?.userData as AActor<unknown>);
			}

			if (body2?.userData instanceof AActor) {
				body2.userData.onCollide(body1?.userData as AActor<unknown>);
			}
		});
	}
}
