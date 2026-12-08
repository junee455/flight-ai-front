import type { IPhysicsBody } from './IPhysicsBody';

export class PhysicsSubsystem {
	bodies: IPhysicsBody[] = [];

	step(dt: number, time: number) {
		this.bodies.forEach((b) => {
			b.step(dt, time);
		});
	}
}
