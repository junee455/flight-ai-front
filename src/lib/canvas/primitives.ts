import { type Transform, type Vector2 } from '../math';
import type { Primitive } from './canvasDrawer';

export class Point implements Primitive {
	public point: Vector2 = [0, 0];
	public color: string = '#000000';
	public size: number = 1;

	constructor({
		point,
		color,
		size
	}: Partial<{
		point: Vector2;
		color: string;
		size: number;
	}>) {
		this.point = point ?? this.point;
		this.color = color ?? this.color;
		this.size = size ?? this.size;
	}

	public render(ctx: CanvasRenderingContext2D) {
		const { point, size } = this;

		ctx.fillStyle = this.color;
		ctx.fillRect((point[0] - size / 2) | 0, (point[1] - size / 2) | 0, size, size);
	}
}

export class Line implements Primitive {
	public points: Vector2[] = [];
	public color: string = '#000000';
	public width: number = 1;

	constructor({
		points,
		color,
		width
	}: Partial<{
		points: Vector2[];
		color: string;
		width: number;
	}>) {
		this.points = points ?? this.points;
		this.color = color ?? this.color;
		this.width = width ?? this.width;
	}

	render(ctx: CanvasRenderingContext2D) {
		const { points, width } = this;
		ctx.strokeStyle = this.color;

		ctx.lineWidth = width;

		ctx.beginPath();
		ctx.moveTo(points[0][0], points[0][1]);
		points.slice(1).forEach((point) => {
			ctx.lineTo(...point);
		});
		// ctx.lineTo(line[0][0], line[0][1]);
		ctx.stroke();
	}
}

export class Polygon implements Primitive {
	public points: Vector2[] = [];
	public stroke: string = '#000000';
	public fill: string = '#000000';
	public strokeWidth: number = 1;

	constructor({
		points,
		stroke,
		fill,
		strokeWidth
	}: Partial<{
		points: Vector2[];
		stroke: string;
		fill: string;
		strokeWidth: number;
	}>) {
		this.points = points ?? this.points;
		this.stroke = stroke ?? this.stroke;
		this.fill = fill ?? this.fill;
		this.strokeWidth = strokeWidth ?? this.strokeWidth;
	}

	render(ctx: CanvasRenderingContext2D) {
		const { points, strokeWidth } = this;
		ctx.strokeStyle = this.stroke;
		ctx.fillStyle = this.fill;

		ctx.lineWidth = strokeWidth;

		ctx.beginPath();
		ctx.moveTo(...points[0]);
		points.slice(1).forEach((point) => {
			ctx.lineTo(...point);
		});
		ctx.closePath();
		ctx.stroke();
		ctx.fill();
	}
}
