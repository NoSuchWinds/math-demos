import * as THREE from 'three';
import { ParametricGeometry } from 'three/addons/geometries/ParametricGeometry.js';
import { Color, C } from '$lib/Color.svelte';
import { Equation2_1 } from '$lib/Equation2_1';
import * as G3D from '.';
// import { type Cuboid, Cuboid_Bounds, Cuboid_Dimensions } from '$lib/regions/Cuboid';

export type GraphProps = {
	bounds?: {
		xMin: number;
		xMax: number;
		yMin: number;
		yMax: number;
		zMin: number;
		zMax: number;
	};
	axes?: {
		show?: boolean;
		color?: Color;
		width?: number;
		showArrows?: boolean;
	};
	groundPlane?: {
		show?: boolean;
		opacity?: number;
	};
};

export class Graph {
	objs: G3D.VisualObject[] = [];
	scene: THREE.Scene;
	lights: { name: string; light: THREE.Light }[] = [];
	bounds: {
		xMin: number;
		xMax: number;
		yMin: number;
		yMax: number;
		zMin: number;
		zMax: number;
	};
	axes: {
		show: boolean;
		color: Color;
		width: number;
		showArrows: boolean;
	} = $state({
		show: true,
		color: C(0, 0, 0),
		width: 2,
		showArrows: true
	});
	groundPlane: {
		show: boolean;
		opacity: number;
	} = $state({
		show: true,
		opacity: 0.5
	});

	constructor({
		bounds = {
			xMin: -5,
			xMax: 5,
			yMin: -5,
			yMax: 5,
			zMin: -5,
			zMax: 5
		},
		axes,
		groundPlane
	}: GraphProps = {}) {
		this.bounds = $state(bounds);
		if (axes?.show !== undefined) this.axes.show = axes.show;
		if (axes?.color !== undefined) this.axes.color = axes.color;
		if (axes?.width !== undefined) this.axes.width = axes.width;
		if (axes?.showArrows !== undefined) this.axes.showArrows = axes.showArrows;
		if (groundPlane?.show !== undefined) this.groundPlane.show = groundPlane.show;
		if (groundPlane?.opacity !== undefined) this.groundPlane.opacity = groundPlane.opacity;

		this.scene = new THREE.Scene();

		const sky = new THREE.AmbientLight(0xffffff, 1);
		this.lights.push({ name: 'sky', light: sky });
		this.scene.add(sky);

		const sun = new THREE.DirectionalLight(0xffffff, 5);
		sun.position.set(4, 10, 2);
		sun.target.position.set(0, 0, 0);
		this.lights.push({ name: 'sun', light: sun });
		this.scene.add(sun);
		this.scene.add(sun.target);
	}

	add(obj: G3D.VisualObject) {
		if (obj instanceof G3D.PointLikeGraphic) {
			this.drawPoint(obj);
		} else if (obj instanceof G3D.LineLikeGraphic) {
		} else if (obj instanceof G3D.SurfaceLikeGraphic) {
			if (obj.obj instanceof Equation2_1) {
				const material = G3D.newMaterial(obj.material.color, 'double', obj.material.opacity);
				this.drawEq2_1(obj.obj, material, obj.clipBox);
			} else if (obj.obj instanceof G3D.Cuboid_Bounds || obj.obj instanceof G3D.Cuboid_Dimensions) {
				const material = G3D.newMaterial(obj.material.color, 'front', obj.material.opacity);
				this.drawCuboid(obj.obj, material);
			} else {
				obj.obj;
			}
		} else {
			obj;
		}
		this.objs.push(obj);
	}

	drawEq2_1(eq: Equation2_1, material: THREE.Material, bounds: G3D.Cuboid | undefined) {
		const xMin = Math.max(this.bounds.xMin, bounds?.xMin ?? -Infinity);
		const yMin = Math.max(this.bounds.yMin, bounds?.yMin ?? -Infinity);
		const xMax = Math.min(this.bounds.xMax, bounds?.xMax ?? Infinity);
		const yMax = Math.min(this.bounds.yMax, bounds?.yMax ?? Infinity);
		const geometry = new ParametricGeometry(
			(u: number, v: number, target: THREE.Vector3) => {
				const x = (xMax - xMin) * u + xMin;
				const y = (yMax - yMin) * v + yMin;
				const z = eq.eq(x, y);
				target.set(x, z, y);
			},
			25,
			25
		);
		const obj = new THREE.Mesh(geometry, material);
		this.scene.add(obj);
	}

	drawPlane(plane: G3D.Plane, material: THREE.Material) {
		const geometry = new THREE.PlaneGeometry(plane.width, plane.height);
		const obj = new THREE.Mesh(geometry, material);
		obj.position.set(plane.x + plane.width / 2, plane.z, plane.y + plane.height / 2);
	}

	drawCuboid(cuboid: G3D.Cuboid, material: THREE.Material) {
		const geometry = new THREE.BoxGeometry(cuboid.width, cuboid.height, cuboid.depth);
		const obj = new THREE.Mesh(geometry, material);
		obj.position.set(
			cuboid.x + cuboid.width / 2,
			cuboid.z + cuboid.height / 2,
			cuboid.y + cuboid.depth / 2
		);
		this.scene.add(obj);
	}

	drawPoint(graphic: G3D.PointLikeGraphic<G3D.Point>) {
		const geometry = new THREE.SphereGeometry(0.03 * graphic.size);
		const material = G3D.newMaterial2(graphic.material);
		const obj = new THREE.Mesh(geometry, material);
		this.scene.add(obj);
		$effect(() => {
			obj.position.x = graphic.obj.x;
		});
		$effect(() => {
			obj.position.z = graphic.obj.y;
		});
		$effect(() => {
			obj.position.y = graphic.obj.z;
		});
	}
}
