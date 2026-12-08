import { ARigidBody } from './rigidBody';

type TRAPIER = typeof import('@dimforge/rapier3d').default;

export class Simulation {
	world: import('@dimforge/rapier3d').World;

	globalEventQueue: import('@dimforge/rapier3d').EventQueue;

	constructor(private RAPIER: TRAPIER) {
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

			if (body1?.userData instanceof ARigidBody) {
				body1.userData.onCollide(body2);
			}

			if (body2?.userData instanceof ARigidBody) {
				body2.userData.onCollide(body1);
			}
		});
	}
}
