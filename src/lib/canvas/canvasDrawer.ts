import { v2_sub, type Transform, type Vector2 } from '../math';

export interface Primitive {
	render: (ctx: CanvasRenderingContext2D) => void;
}

export class CanvasDrawer {
	public ctx: CanvasRenderingContext2D;

	public primitives: Primitive[] = [];

	public pivotPoint: Vector2 = [0, 0];
	public scale: number = 1;

	constructor(private canvas: HTMLCanvasElement) {
		const rect = canvas.getBoundingClientRect();

		canvas.width = rect.width;
		canvas.height = rect.height;

		canvas.setAttribute('height', rect.height.toString());
		canvas.setAttribute('width', rect.width.toString());

		this.ctx = canvas.getContext('2d') as CanvasRenderingContext2D;
	}

	public screenCoordsToCanvasCoords([x, y]: Vector2): Vector2 {
		const scale = 1 / this.scale;

		return [(x - this.pivotPoint[0]) * scale, -(y - this.pivotPoint[1]) * scale];
	}

	public redraw() {
		const { ctx } = this;

		ctx.resetTransform();

		ctx.translate(...this.pivotPoint);
		ctx.scale(this.scale, -this.scale);

		this.clear();

		this.primitives.forEach((p) => p.render(this.ctx));
	}

	public clear() {
		const from = this.screenCoordsToCanvasCoords([0, 0]);
		const to = this.screenCoordsToCanvasCoords([this.canvas.width, this.canvas.height]);

		this.ctx.fillStyle = 'black';

		// WTF????
		let resFix = v2_sub(to, from);
		this.ctx.fillRect(from[0], from[1], resFix[0], resFix[1]);
	}
}
