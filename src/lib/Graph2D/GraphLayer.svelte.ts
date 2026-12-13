import { Equation2_1 } from '$lib/Equation2_1';
import { computeCurves } from '$lib/isosurfaces';
import { Vec2 } from '$lib/vec.svelte';
import type { RGB } from 'three';
import {
	AreaLikeGraphic,
	Circle,
	CompoundObject,
	EquationColorMap,
	HorizontalLine,
	LineLikeGraphic,
	LineSegmentPoints,
	LineSegmentValues,
	PlacedVec2,
	Point,
	PointLikeGraphic,
	Polygon,
	Rectangle_Bounds,
	Rectangle_Dimensions,
	VerticalLine,
	type Graph,
	type VisualObject
} from '.';
import { Equation1_2 } from '$lib/Equation1_2';
import { renderParametric2 } from '$lib/parametric';
import { Equation2_2 } from '$lib/Equation2_2';
import { Equation1_1 } from '$lib/Equation1_1';

export class Graph2DLayer {
	parent: Graph;
	layerNum: number;
	cvs: HTMLCanvasElement | null = null;
	ctx: CanvasRenderingContext2D | null = null;
	objects: VisualObject[] = $state([]);

	constructor(parent: Graph, layerNum: number) {
		this.parent = parent;
		this.layerNum = layerNum;
	}

	setCanvas(canvas: HTMLCanvasElement) {
		this.cvs = canvas;
		this.ctx = canvas.getContext('2d');
		this.parent.widthPx = canvas.width;
		this.parent.heightPx = canvas.height;
		// canvas.addEventListener('click', (e) => {
		// 	const cart = this.mouseEventToCart(e);
		// });
		$effect(() => {
			// TODO: use requestAnimationFrame
			this.render();
		});
	}

	add(objs: VisualObject | VisualObject[]) {
		if (Array.isArray(objs)) this.objects.push(...objs);
		else this.objects.push(objs);
	}

	render() {
		this.clear();
		if (this.parent.gridlines.show && this.parent.gridlines.layer === this.layerNum)
			this.drawGridlines();
		this.objects.forEach((obj) => {
			if (obj.visible && !obj.drawAboveAxes) this.drawObject(obj);
		});
		if (this.parent.axes.show && this.parent.axes.layer === this.layerNum) this.drawAxes();
		this.objects.forEach((obj) => {
			if (obj.visible && obj.drawAboveAxes) this.drawObject(obj);
		});
	}

	drawObject(obj: VisualObject) {
		if (obj instanceof PointLikeGraphic)
			this.drawPoint(obj.obj.x, obj.obj.y, obj.color.hex, obj.size);
		else if (obj instanceof LineLikeGraphic) {
			if (obj.obj instanceof Vec2) {
				this.drawLine(0, 0, obj.obj.x, obj.obj.y, obj.color.hex, obj.thickness);
				this.drawArrowhead(obj.obj.x, obj.obj.y, obj.obj.theta, obj.color.hex);
			} else if (obj.obj instanceof PlacedVec2) {
				this.drawLine(
					obj.obj.pos.x,
					obj.obj.pos.y,
					obj.obj.focus.x,
					obj.obj.focus.y,
					obj.color.hex,
					obj.thickness
				);
				this.drawArrowhead(obj.obj.focus.x, obj.obj.focus.y, obj.obj.theta(), obj.color.hex);
			} else if (obj.obj instanceof Equation2_1) {
				// this.drawEquationNearZero(obj.obj, obj.color.rgb, obj.opacity, 0.09);
				this.drawEquationIsoline(obj.obj, obj.color.toHex(obj.opacity), obj.thickness);
			} else if (obj.obj instanceof LineSegmentPoints || obj.obj instanceof LineSegmentValues) {
				this.drawLine(obj.obj.p1, obj.obj.p2, obj.color.hex, obj.thickness);
			} else if (obj.obj instanceof HorizontalLine) {
				this.drawLine(
					this.parent.bounds.xMin,
					obj.obj.y,
					this.parent.bounds.xMax,
					obj.obj.y,
					obj.color.hex,
					obj.thickness
				);
			} else if (obj.obj instanceof VerticalLine) {
				this.drawLine(
					obj.obj.x,
					this.parent.bounds.yMin,
					obj.obj.x,
					this.parent.bounds.yMax,
					obj.color.hex,
					obj.thickness
				);
			} else if (obj.obj instanceof Rectangle_Bounds || obj.obj instanceof Rectangle_Dimensions) {
				this.strokeRect(
					obj.obj.left,
					obj.obj.bottom,
					obj.obj.right,
					obj.obj.top,
					obj.color.toHex(obj.opacity),
					obj.thickness
				);
			} else if (obj.obj instanceof Circle) {
				this.strokeCircle(
					obj.obj.x,
					obj.obj.y,
					obj.obj.radius,
					obj.color.toHex(obj.opacity),
					obj.thickness
				);
			} else if (obj.obj instanceof Equation1_2) {
				this.drawParametricEq(obj.obj, obj.color.toHex(obj.opacity), obj.thickness);
			} else if (obj.obj instanceof Equation2_2) {
				this.drawVectorField(obj.obj, obj.color.toHex(obj.opacity), obj.thickness);
			} else if (obj.obj instanceof Equation1_1) {
				this.drawParametricEq(
					obj.obj.toEquation1_2([this.parent.bounds.xMin, this.parent.bounds.xMax]),
					obj.color.toHex(obj.opacity),
					obj.thickness
				);
			} else {
				obj.obj;
			}
		} else if (obj instanceof AreaLikeGraphic) {
			if (obj.obj instanceof Rectangle_Bounds || obj.obj instanceof Rectangle_Dimensions) {
				this.fillRect(
					obj.obj.left,
					obj.obj.bottom,
					obj.obj.right,
					obj.obj.top,
					obj.color.toHex(obj.opacity)
				);
			} else if (obj.obj instanceof Circle) {
				this.fillCircle(obj.obj.x, obj.obj.y, obj.obj.radius, obj.color.toHex(obj.opacity));
			} else if (obj.obj instanceof Polygon) {
				this.fillPolygon(obj.obj.points, obj.color.toHex(obj.opacity));
			} else {
				obj.obj;
			}
		} else if (obj instanceof EquationColorMap) {
			this.drawEquationColorMap(obj);
		} else if (obj instanceof CompoundObject) {
			obj.objs.forEach((subObj) => {
				if (subObj.visible) this.drawObject(subObj);
			});
		} else {
			obj;
		}
	}

	clear() {
		if (!this.cvs || !this.ctx) throw new Error('No canvas');
		this.ctx.clearRect(0, 0, this.cvs.width, this.cvs.height);
	}

	drawHorizontalLine(y: number, color: string = '#000000', width: number = 1) {
		if (!this.cvs || !this.ctx) throw new Error('No canvas');
		const yPx = this.parent.cartToPxY(y);
		this.ctx.lineWidth = width;
		this.ctx.strokeStyle = color;
		this.ctx.beginPath();
		this.ctx.moveTo(0, yPx);
		this.ctx.lineTo(this.cvs.width, yPx);
		this.ctx.stroke();
	}
	drawVerticalLine(x: number, color: string = '#000000', width: number = 1) {
		if (!this.cvs || !this.ctx) throw new Error('No canvas');
		const xPx = this.parent.cartToPxX(x);
		this.ctx.lineWidth = width;
		this.ctx.strokeStyle = color;
		this.ctx.beginPath();
		this.ctx.moveTo(xPx, 0);
		this.ctx.lineTo(xPx, this.cvs.height);
		this.ctx.stroke();
	}

	drawAxes() {
		if (!this.cvs || !this.ctx) throw new Error('No canvas');
		this.drawHorizontalLine(0, this.parent.axes.color.hex, this.parent.axes.width);
		this.drawVerticalLine(0, this.parent.axes.color.hex, this.parent.axes.width);
		if (this.parent.axes.showArrows) {
			this.drawArrowhead(this.parent.bounds.right, 0, 0);
			this.drawArrowhead(this.parent.bounds.left, 0, Math.PI);
			this.drawArrowhead(0, this.parent.bounds.top, Math.PI * 0.5);
			this.drawArrowhead(0, this.parent.bounds.bottom, Math.PI * -0.5);
		}
		if (this.parent.axes.xLabel !== null) {
			this.ctx.font = 'italic 1em serif';
			this.ctx.textBaseline = 'bottom';
			this.ctx.textAlign = 'right';
			this.ctx.fillText(
				this.parent.axes.xLabel,
				this.parent.widthPx - 10,
				this.parent.cartToPxY(0) - 10
			);
		}
		if (this.parent.axes.yLabel !== null) {
			this.ctx.font = 'italic 1em serif';
			this.ctx.textBaseline = 'top';
			this.ctx.textAlign = 'left';
			this.ctx.fillText(this.parent.axes.yLabel, this.parent.cartToPxX(0) + 10, 10);
		}
	}

	drawGridlines() {
		if (!this.cvs || !this.ctx) throw new Error('No canvas');
		const MAJOR_SPACING_TARGET_PX: number = 80;

		const majorSpacingTargetCartX = this.parent.pxToCartLengthX(MAJOR_SPACING_TARGET_PX);
		const snapTo10X = Math.pow(10, Math.floor(Math.log10(majorSpacingTargetCartX)));
		const candidatesX = [snapTo10X * 2, snapTo10X * 5, snapTo10X * 10];
		const majorSpacingX_i = candidatesX.findIndex((e) => e >= majorSpacingTargetCartX)!;
		const majorSpacingX = candidatesX[majorSpacingX_i];

		const majorSpacingTargetCartY = this.parent.pxToCartLengthY(MAJOR_SPACING_TARGET_PX);
		const snapTo10Y = Math.pow(10, Math.floor(Math.log10(majorSpacingTargetCartY)));
		const candidatesY = [snapTo10Y * 2, snapTo10Y * 5, snapTo10Y * 10];
		const majorSpacingY_i = candidatesY.findIndex((e) => e >= majorSpacingTargetCartY)!;
		const majorSpacingY = candidatesY[majorSpacingY_i];

		this.ctx.font = '14px sans-serif';

		const TEXT_PADDING = 4;
		let baselineXAxis: 'top' | 'bottom' = 'top';
		let colorXAxis = '#999';
		const xAxisTextPosY = ((): number => {
			if (0 > this.parent.bounds.top) return TEXT_PADDING;
			if (0 < this.parent.bounds.bottom) {
				baselineXAxis = 'bottom';
				return this.parent.heightPx - TEXT_PADDING;
			}
			colorXAxis = 'black';
			return this.parent.cartToPxY(0) + TEXT_PADDING;
		})();
		let alignYAxis: 'right' | 'left' = 'right';
		let colorYAxis = '#999';
		const yAxisTextPosX = ((): number => {
			if (0 < this.parent.bounds.left) {
				alignYAxis = 'left';
				return TEXT_PADDING;
			}
			if (0 > this.parent.bounds.right) return this.parent.widthPx - TEXT_PADDING;
			colorYAxis = 'black';
			return this.parent.cartToPxX(0) - TEXT_PADDING;
		})();

		if (this.parent.gridlines.showMinor) {
			const numMinorX = majorSpacingX_i === 0 ? 4 : 5;
			const numMinorY = majorSpacingY_i === 0 ? 4 : 5;
			const minorSpacingX = majorSpacingX / numMinorX;
			const minorSpacingY = majorSpacingY / numMinorY;

			let weForgotToDraw0: boolean = false;

			this.ctx.textAlign = 'center';
			this.ctx.textBaseline = baselineXAxis;

			this.ctx.fillStyle = colorXAxis;
			for (
				let i = 0, minorPosX = Math.floor(this.parent.bounds.xMin / majorSpacingX) * majorSpacingX;
				minorPosX < this.parent.bounds.xMax;
				i++, minorPosX += minorSpacingX
			) {
				if (minorPosX <= this.parent.bounds.xMin) continue;
				const isMajor = i % numMinorX === 0;
				const color = isMajor ? '#aaa' : '#ddd';
				this.drawVerticalLine(minorPosX, color, 1);

				if (isMajor && this.parent.gridlines.showNumbers) {
					const posX = this.parent.cartToPxX(minorPosX);
					// TODO: floating point has a way of evading this rounding in some cases
					const textValue = (Math.round(minorPosX / majorSpacingX) * majorSpacingX).toString();
					if (textValue === '0') weForgotToDraw0 = true;
					else this.ctx.fillText(textValue, posX, xAxisTextPosY);
				}
			}

			this.ctx.textAlign = alignYAxis;
			this.ctx.textBaseline = 'middle';

			this.ctx.fillStyle = colorYAxis;
			for (
				let i = 0, minorPosY = Math.floor(this.parent.bounds.yMin / majorSpacingY) * majorSpacingY;
				minorPosY < this.parent.bounds.yMax;
				i++, minorPosY += minorSpacingY
			) {
				if (minorPosY <= this.parent.bounds.yMin) continue;
				const isMajor = i % numMinorY === 0;
				const color = isMajor ? '#aaa' : '#ddd';
				this.drawHorizontalLine(minorPosY, color, 1);

				if (isMajor && this.parent.gridlines.showNumbers) {
					const posY = this.parent.cartToPxY(minorPosY);
					const textValue = (Math.round(minorPosY / majorSpacingY) * majorSpacingY).toString();
					if (textValue === '0') weForgotToDraw0 = true;
					else this.ctx.fillText(textValue, yAxisTextPosX, posY);
				}
			}

			this.ctx.textBaseline = baselineXAxis;
			if (colorXAxis !== 'black' || colorYAxis !== 'black') this.ctx.fillStyle = '#999';
			if (weForgotToDraw0) this.ctx.fillText('0', yAxisTextPosX, xAxisTextPosY);
		} else {
			let weForgotToDraw0: boolean = false;

			this.ctx.textAlign = 'center';
			this.ctx.textBaseline = baselineXAxis;
			this.ctx.fillStyle = colorXAxis;
			for (
				let majorPosX = (Math.floor(this.parent.bounds.xMin / majorSpacingX) + 1) * majorSpacingX;
				majorPosX < this.parent.bounds.xMax;
				majorPosX += majorSpacingX
			) {
				this.drawVerticalLine(majorPosX, '#aaaaaa', 1);

				if (this.parent.gridlines.showNumbers) {
					const posX = this.parent.cartToPxX(majorPosX);
					const textValue = (Math.round(majorPosX / majorSpacingX) * majorSpacingX).toString();
					if (textValue === '0') weForgotToDraw0 = true;
					else this.ctx.fillText(textValue, posX, xAxisTextPosY);
				}
			}

			this.ctx.textAlign = alignYAxis;
			this.ctx.textBaseline = 'middle';
			this.ctx.fillStyle = colorYAxis;
			for (
				let majorPosY = (Math.floor(this.parent.bounds.yMin / majorSpacingY) + 1) * majorSpacingY;
				majorPosY < this.parent.bounds.yMax;
				majorPosY += majorSpacingY
			) {
				this.drawHorizontalLine(majorPosY, '#aaaaaa', 1);

				if (this.parent.gridlines.showNumbers) {
					const posY = this.parent.cartToPxY(majorPosY);
					const textValue = (Math.round(majorPosY / majorSpacingY) * majorSpacingY).toString();
					if (textValue === '0') weForgotToDraw0 = true;
					else this.ctx.fillText(textValue, yAxisTextPosX, posY);
				}
			}

			this.ctx.textBaseline = baselineXAxis;
			if (colorXAxis !== 'black' || colorYAxis !== 'black') this.ctx.fillStyle = '#999';
			if (weForgotToDraw0) this.ctx.fillText('0', yAxisTextPosX, xAxisTextPosY);
		}
	}

	drawPoint(x: number, y: number, color: string = '#000000', radius: number = 4): void {
		if (!this.cvs || !this.ctx) throw new Error('No canvas');
		const [xPx, yPx] = this.parent.cartToPx(x, y);
		this.ctx.fillStyle = color;
		this.ctx.beginPath();
		this.ctx.arc(xPx, yPx, radius, 0, 2 * Math.PI);
		this.ctx.fill();
	}

	drawLine(x1: number, y1: number, x2: number, y2: number, color?: string, width?: number): void;
	drawLine(p1: [number, number], p2: [number, number], color?: string, width?: number): void;
	drawLine(p1: Point, p2: Point, color?: string, width?: number): void;
	drawLine(
		a: number | [number, number] | Point,
		b: number | [number, number] | Point,
		c?: number | string,
		d?: number,
		e?: string,
		f?: number
	): void {
		if (!this.cvs || !this.ctx) throw new Error('No canvas');

		let x1: number, y1: number, x2: number, y2: number, color: string, width: number;
		if (Array.isArray(a)) {
			[x1, y1] = a;
			[x2, y2] = b as [number, number];
			color = (c as string | undefined) ?? '#000';
			width = d ?? 1;
		} else if (a instanceof Point) {
			[x1, y1] = [a.x, a.y];
			[x2, y2] = [(b as Point).x, (b as Point).y];
			color = (c as string | undefined) ?? '#000';
			width = d ?? 1;
		} else {
			[x1, y1, x2, y2] = [a, b as number, c as number, d as number];
			color = e ?? '#000';
			width = f ?? 1;
		}

		const [x1Px, y1Px] = this.parent.cartToPx(x1, y1);
		const [x2Px, y2Px] = this.parent.cartToPx(x2, y2);

		this.ctx.strokeStyle = color;
		this.ctx.lineWidth = width;
		this.ctx.beginPath();
		this.ctx.moveTo(x1Px, y1Px);
		this.ctx.lineTo(x2Px, y2Px);
		this.ctx.stroke();
	}

	drawArrowhead(x: number, y: number, dir: number, color: string = '#000', size: number = 10) {
		if (!this.cvs || !this.ctx) throw new Error('No canvas');
		// console.log('arrowhead');

		const [xPx, yPx] = this.parent.cartToPx(x, y);
		const leftCornerOffset = rotate(-size, size / 2);
		const rightCornerOffset = rotate(-size, -size / 2);
		const leftCorner: [number, number] = [xPx + leftCornerOffset[0], yPx + leftCornerOffset[1]];
		const rightCorner: [number, number] = [xPx + rightCornerOffset[0], yPx + rightCornerOffset[1]];

		this.ctx.fillStyle = color;
		this.ctx.beginPath();
		this.ctx.moveTo(xPx, yPx);
		this.ctx.lineTo(...leftCorner);
		this.ctx.lineTo(...rightCorner);
		this.ctx.fill();

		function rotate(a: number, b: number): [number, number] {
			const r = Math.sqrt(a * a + b * b);
			const theta = Math.atan2(b, a);
			const aPrime = r * Math.cos(theta - dir);
			const bPrime = r * Math.sin(theta - dir);
			return [aPrime, bPrime];
		}
	}

	fillRect(x1: number, y1: number, x2: number, y2: number, color: string) {
		if (!this.cvs || !this.ctx) throw new Error('No canvas');

		const [x1Px, y1Px] = this.parent.cartToPx(x1, y1);
		const [x2Px, y2Px] = this.parent.cartToPx(x2, y2);

		this.ctx.fillStyle = color;
		this.ctx.fillRect(x1Px, y1Px, x2Px - x1Px, y2Px - y1Px);
	}

	strokeRect(x1: number, y1: number, x2: number, y2: number, color: string, width: number = 1) {
		if (!this.cvs || !this.ctx) throw new Error('No canvas');

		const [x1Px, y1Px] = this.parent.cartToPx(x1, y1);
		const [x2Px, y2Px] = this.parent.cartToPx(x2, y2);

		this.ctx.strokeStyle = color;
		this.ctx.lineWidth = width;
		this.ctx.strokeRect(x1Px, y1Px, x2Px - x1Px, y2Px - y1Px);
	}

	fillCircle(x: number, y: number, radius: number, color: string) {
		if (!this.cvs || !this.ctx) throw new Error('No canvas');
		this.ctx.fillStyle = color;
		this.ctx.beginPath();
		this.ctx.ellipse(
			this.parent.cartToPxX(x),
			this.parent.cartToPxY(y),
			this.parent.cartToPxLengthX(radius),
			this.parent.cartToPxLengthY(radius),
			0,
			0,
			2 * Math.PI
		);
		this.ctx.fill();
	}

	fillPolygon(points: Point[], color: string) {
		if (!this.cvs || !this.ctx) throw new Error('No canvas');
		const start = points[0];
		if (!start) return;
		this.ctx.fillStyle = color;
		this.ctx.beginPath();
		this.ctx.moveTo(this.parent.cartToPxX(start.x), this.parent.cartToPxY(start.y));
		for (let i = 1; i < points.length; i++) {
			this.ctx.lineTo(this.parent.cartToPxX(points[i].x), this.parent.cartToPxY(points[i].y));
		}
		this.ctx.fill();
	}

	strokeCircle(x: number, y: number, radius: number, color: string, width: number = 1) {
		if (!this.cvs || !this.ctx) throw new Error('No canvas');
		this.ctx.strokeStyle = color;
		this.ctx.lineWidth = width;
		this.ctx.beginPath();
		this.ctx.ellipse(
			this.parent.cartToPxX(x),
			this.parent.cartToPxY(y),
			this.parent.cartToPxLengthX(radius),
			this.parent.cartToPxLengthY(radius),
			0,
			0,
			2 * Math.PI
		);
		this.ctx.stroke();
	}

	// Plot any pixels where the equation evaluates to within epsilon of 0
	drawEquationNearZero(equation: Equation2_1, color: RGB, opacity: number, epsilon: number = 0.02) {
		if (!this.cvs || !this.ctx) throw new Error('No canvas');
		const imageData = this.ctx.getImageData(0, 0, this.parent.widthPx, this.parent.heightPx);
		let pixels = imageData.data;
		for (let yPx = 0; yPx < imageData.height; yPx++) {
			for (let xPx = 0; xPx < imageData.width; xPx++) {
				const [x, y] = this.parent.pxToCart(xPx + 0.5, yPx + 0.5);
				const error = equation.eq(x, y);
				const includePixel = Math.abs(error) < epsilon;
				if (includePixel) {
					pixels[(yPx * imageData.width + xPx) * 4 + 0] = color.r;
					pixels[(yPx * imageData.width + xPx) * 4 + 1] = color.g;
					pixels[(yPx * imageData.width + xPx) * 4 + 2] = color.b;
					pixels[(yPx * imageData.width + xPx) * 4 + 3] = opacity * 256;
				}
			}
		}
		this.ctx.putImageData(imageData, 0, 0);
	}

	drawEquationIsoline(equation: Equation2_1, color: string, width: number = 2) {
		if (!this.cvs || !this.ctx) throw new Error('No canvas');
		const curves = computeCurves(
			equation.eq,
			this.parent.bounds.xMin - this.parent.bounds.width * 1.05,
			this.parent.bounds.xMax + this.parent.bounds.width * 1.05,
			this.parent.bounds.yMin - this.parent.bounds.height * 1.05,
			this.parent.bounds.yMax + this.parent.bounds.height * 1.05
		);
		this.ctx.strokeStyle = color;
		this.ctx.lineWidth = width;
		for (const curve of curves) {
			this.ctx.beginPath();
			const start = curve.shift();
			if (!start) continue;
			const [startX, startY] = this.parent.cartToPx(start[0], start[1]);
			this.ctx.moveTo(startX, startY);
			for (const point of curve) {
				const [x, y] = this.parent.cartToPx(point[0], point[1]);
				this.ctx.lineTo(x, y);
			}
			this.ctx.stroke();
		}
	}

	drawParametricEq(equation: Equation1_2, color: string, width: number = 2) {
		if (!this.cvs || !this.ctx) throw new Error('No canvas');
		const curve = renderParametric2(equation.eq);
		this.ctx.strokeStyle = color;
		this.ctx.lineWidth = width;
		this.ctx.beginPath();
		const start = curve.shift();
		if (!start) return;
		const [startX, startY] = this.parent.cartToPx(start[0], start[1]);
		this.ctx.moveTo(startX, startY);
		for (const point of curve) {
			const [x, y] = this.parent.cartToPx(point[0], point[1]);
			this.ctx.lineTo(x, y);
		}
		this.ctx.stroke();
	}

	// Tupper, J. “Reliable Two-Dimensional Graphing Methods for Mathematical Formulae with Two Free Variables”
	// https://www.dgp.toronto.edu/~mooncake/papers/SIGGRAPH2001_Tupper.pdf
	drawEquationTupper(equation: Equation2_1, color: RGB, opacity: number, width: number) {}

	drawEquationColorMap(obj: EquationColorMap) {
		if (!this.cvs || !this.ctx) throw new Error('No canvas');
		const imageData = this.ctx.getImageData(0, 0, this.parent.widthPx, this.parent.heightPx);
		let pixels = imageData.data;
		for (let yPx = 0; yPx < imageData.height; yPx++) {
			for (let xPx = 0; xPx < imageData.width; xPx++) {
				const [x, y] = this.parent.pxToCart(xPx + 0.5, yPx + 0.5);
				const z = obj.eq.eq(x, y);
				const includePixel = obj.drawCondition(x, y, z);
				if (includePixel) {
					const t = (z - obj.zMin) / (obj.zMax - obj.zMin);
					const color = obj.colormap.evaluate(t);
					pixels[(yPx * imageData.width + xPx) * 4 + 0] = color.r;
					pixels[(yPx * imageData.width + xPx) * 4 + 1] = color.g;
					pixels[(yPx * imageData.width + xPx) * 4 + 2] = color.b;
					pixels[(yPx * imageData.width + xPx) * 4 + 3] = obj.opacity * 256;
				}
			}
		}
		this.ctx.putImageData(imageData, 0, 0);
	}

	drawVectorField(obj: Equation2_2, color: string, width: number) {
		const targetSpacingPx = 20;
		const spacingX = this.parent.pxToCartLengthX(targetSpacingPx);
		const spacingY = this.parent.pxToCartLengthY(targetSpacingPx);

		for (
			let yPos = this.parent.bounds.bottom - spacingY;
			yPos < this.parent.bounds.top + spacingY;
			yPos += spacingY
		) {
			for (
				let xPos = this.parent.bounds.left - spacingX;
				xPos < this.parent.bounds.right + spacingX;
				xPos += spacingX
			) {
				const [xVal, yVal] = obj.eq(xPos, yPos);
				const scale = 0.1;
				const p2: [number, number] = [xPos + xVal * scale, yPos + yVal * scale];
				this.drawLine([xPos, yPos], p2, color, width);
				this.drawArrowhead(p2[0], p2[1], Math.atan2(yVal, xVal), color, width * 3);
			}
		}
	}
}
