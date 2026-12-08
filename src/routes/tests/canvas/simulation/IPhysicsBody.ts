import type { Vector2 } from '#lib';

export interface IPhysicsBody {
	position: Vector2;
	velocity: Vector2;
	rotation: number;
	step: (dt: number, time: number) => void;

	onIntersect?: (other: IPhysicsBody) => void;
}
