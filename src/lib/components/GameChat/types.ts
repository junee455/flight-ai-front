export type ChatStream = {
	subscribe: (s: (next: Message[]) => void) => void;
};

export type Message = {
	id: string;
	userName: string;
	message: string;
};
