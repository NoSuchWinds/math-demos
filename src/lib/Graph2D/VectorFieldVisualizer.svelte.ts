import type { Color } from '$lib/Color.svelte';
import type { Equation2_2 } from '$lib/Equation2_2';
import { FlexVal, type FlexibleValue } from '$lib/FlexVal.svelte';
import { randRange } from '$lib/utils';
import type { Graph } from '.';
import type { Graph2DLayer } from './GraphLayer.svelte';

const TRAIL_LENGTH = 30;
const LIFETIME = 100;
const VELOCITY = 0.17;

type Particle = { trail: [number, number][]; age: number };

export class VectorFieldVisualizer {
	field: Equation2_2;
	graphLayer: Graph2DLayer;
	private _color: FlexVal<Color>;
	private _visible: FlexVal<boolean>;
	private _drawAboveAxes: FlexVal<boolean>;
	private _targetNumParticles: FlexVal<number>;
	private particles: Particle[] = [];
	get graph(): Graph {
		return this.graphLayer.parent;
	}
	private bounds: {
		xMin: number;
		xMax: number;
		yMin: number;
		yMax: number;
	};
	lastFrameTime: number = NaN;

	get color(): Color {
		return this._color.val;
	}
	set color(val: Color) {
		this._color.val = val;
	}
	get visible(): boolean {
		return this._visible.val;
	}
	set visible(val: boolean) {
		this._visible.val = val;
	}
	get drawAboveAxes(): boolean {
		return this._drawAboveAxes.val;
	}
	set drawAboveAxes(val: boolean) {
		this._drawAboveAxes.val = val;
	}
	get targetNumParticles(): number {
		return this._targetNumParticles.val;
	}
	set targetNumParticles(val: number) {
		this._targetNumParticles.val = val;
	}

	constructor(
		field: Equation2_2,
		graphLayer: Graph2DLayer,
		color: FlexibleValue<Color>,
		visible: FlexibleValue<boolean> = true,
		drawAboveAxes: FlexibleValue<boolean> = true,
		targetNumParticles: FlexibleValue<number> = 1000
	) {
		this.field = field;
		this.graphLayer = graphLayer;
		this._color = new FlexVal(color);
		this._visible = new FlexVal(visible);
		this._drawAboveAxes = new FlexVal(drawAboveAxes);
		this._targetNumParticles = new FlexVal(targetNumParticles);
		this.bounds = {
			xMin: this.graph.bounds.xMin,
			xMax: this.graph.bounds.xMax,
			yMin: this.graph.bounds.yMin,
			yMax: this.graph.bounds.yMax
		};
	}

	spawnParticle(randomAge: boolean = false) {
		// TODO: more likely to spawn where higher velocity?
		const xPos = randRange(this.bounds.xMin, this.bounds.xMax);
		const yPos = randRange(this.bounds.yMin, this.bounds.yMax);
		const age = randomAge ? Math.floor(randRange(0, LIFETIME)) : 0;
		this.particles.push({ trail: [[xPos, yPos]], age });
	}

	increment(elapsed: number) {
		const deadIndicies: number[] = [];
		for (let i = 0; i < this.particles.length; i++) {
			const particle = this.particles[i];
			if (particle.trail.length === 0) {
				deadIndicies.push(i - deadIndicies.length);
				continue;
			}
			if (particle.age < LIFETIME) {
				const head = particle.trail[particle.trail.length - 1];
				const dir = this.field.eq(head[0], head[1]);
				particle.trail.push([
					head[0] + dir[0] * VELOCITY * elapsed,
					head[1] + dir[1] * VELOCITY * elapsed
				]);
			}
			if (particle.trail.length > TRAIL_LENGTH || particle.age >= LIFETIME) {
				particle.trail.shift();
			}
			// if (particle.age === LIFETIME) this.spawnParticle();
			particle.age++;
		}
		// console.log(this.particles.length);
		for (const index of deadIndicies) {
			this.particles.splice(index, 1);
			this.spawnParticle();
		}
		// for (let i = this.particles.length; i < this.targetNumParticles; i++) this.spawnParticle();
	}

	draw() {
		const intensityDecrement = 1 / TRAIL_LENGTH;
		for (const particle of this.particles) {
			let intensity = 1;
			for (let i = particle.trail.length; i > 0; i--) {
				const color = this.color.toHex(intensity);
				this.graphLayer.drawLine(particle.trail[i], particle.trail[i - 1], color, 2);
				intensity -= intensityDecrement;
			}
		}
	}

	computeBounds() {
		const STEPS = 6;

		let leftMax = 0;
		let rightMax = 0;
		let bottomMax = 0;
		let topMax = 0;

		for (let i = 0; i < STEPS; i++) {
			const xPos = this.graph.bounds.xMin + (this.graph.bounds.width / (STEPS - 1)) * i;
			const yPos = this.graph.bounds.yMin + (this.graph.bounds.height / (STEPS - 1)) * i;

			const leftVal = this.field.eq(this.graph.bounds.xMin, yPos);
			const rightVal = this.field.eq(this.graph.bounds.xMax, yPos);
			const bottomVal = this.field.eq(xPos, this.graph.bounds.yMin);
			const topVal = this.field.eq(xPos, this.graph.bounds.yMax);

			if (leftVal[0] > leftMax && leftVal[0] !== Infinity) leftMax = leftVal[0];
			if (-rightVal[0] > rightMax && -rightVal[0] !== Infinity) rightMax = -rightVal[0];
			if (bottomVal[1] > bottomMax && bottomVal[1] !== Infinity) bottomMax = bottomVal[1];
			if (-topVal[1] > topMax && -topVal[1] !== Infinity) topMax = -topVal[1];
		}

		const scale = VELOCITY * (60 / 1000) * (LIFETIME + TRAIL_LENGTH);
		this.bounds = {
			xMin: this.graph.bounds.xMin - leftMax * scale,
			xMax: this.graph.bounds.xMax + rightMax * scale,
			yMin: this.graph.bounds.yMin - bottomMax * scale,
			yMax: this.graph.bounds.yMax + topMax * scale
		};
	}

	frame(t: number) {
		if (!this.visible) return;
		this.graphLayer.clear();
		const elapsed = (t - this.lastFrameTime) / 1000;
		this.lastFrameTime = t;
		this.increment(elapsed);
		this.draw();
		requestAnimationFrame((t) => this.frame(t));
	}

	start(numParticles: number = 500) {
		this.particles.length = 0;
		this.computeBounds();
		for (let i = 0; i < numParticles; i++) this.spawnParticle(true);
		requestAnimationFrame((t) => this.frame(t));
	}
}
