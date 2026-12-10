import type { ActorID, ReplicationDescriptor } from './AActor';

type EventSharedData = {
	tick: number;
};

type ActorDestroy = {
	type: 'destroy';
	id: ActorID;
};

type ActorHit = {
	type: 'hit';
	instigatorID: ActorID;
	targetID: ActorID;
};

type EngineEvent = (ActorDestroy | ActorHit) & EventSharedData;

export type ServerTick = {
	tick: number;
	serverEvents: EngineEvent[];
	actors: ReplicationDescriptor<unknown>[];
};
