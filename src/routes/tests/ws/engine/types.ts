import type { ActorID, ReplicationDescriptor } from './AActor';

export type PlayerControllerProxy = {
	user: User;
	aircraftActorID: ActorID;
};

export type UserID = string;

export type User = {
	id: UserID;
	pwd: string;
};
