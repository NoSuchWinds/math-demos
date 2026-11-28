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
		this.drawObject(obj);
		this.objs.push(obj);
	}

	drawObject(obj: G3D.VisualObject, extraVisible?: () => boolean) {
		if (obj instanceof G3D.PointLikeGraphic) {
			this.drawPoint(obj as G3D.PointLikeGraphic<G3D.Point>, extraVisible);
		} else if (obj instanceof G3D.LineLikeGraphic) {
		} else if (obj instanceof G3D.SurfaceLikeGraphic) {
			if (obj.obj instanceof Equation2_1) {
				this.drawEq2_1(obj as G3D.SurfaceLikeGraphic<Equation2_1>, extraVisible);
			} else if (obj.obj instanceof G3D.Cuboid_Bounds || obj.obj instanceof G3D.Cuboid_Dimensions) {
				this.drawCuboid(obj as G3D.SurfaceLikeGraphic<G3D.Cuboid>, extraVisible);
			} else if (obj.obj instanceof G3D.Plane) {
				this.drawPlane(obj as G3D.SurfaceLikeGraphic<G3D.Plane>, extraVisible);
			} else {
				obj.obj;
			}
		} else if (obj instanceof G3D.CompoundObject) {
			obj.objs.forEach((e) => this.drawObject(e, obj.getVisibleGetter()));
		} else {
			obj;
		}
	}

	drawEq2_1(graphic: G3D.SurfaceLikeGraphic<Equation2_1>, extraVisible?: () => boolean) {
		const material = G3D.newMaterial2(graphic.material, 'double');
		const obj = new THREE.Mesh(undefined, material);
		this.scene.add(obj);

		$effect(() => {
			const xMin = Math.max(this.bounds.xMin, graphic.clipBox?.xMin ?? -Infinity);
			const yMin = Math.max(this.bounds.yMin, graphic.clipBox?.yMin ?? -Infinity);
			const xMax = Math.min(this.bounds.xMax, graphic.clipBox?.xMax ?? Infinity);
			const yMax = Math.min(this.bounds.yMax, graphic.clipBox?.yMax ?? Infinity);
			obj.geometry.dispose();
			obj.geometry = new ParametricGeometry(
				(u: number, v: number, target: THREE.Vector3) => {
					const x = (xMax - xMin) * u + xMin;
					const y = (yMax - yMin) * v + yMin;
					const z = graphic.obj.eq(x, y);
					target.set(x, z, y);
				},
				25,
				25
			);
		});
		if (extraVisible === undefined) {
			$effect(() => {
				obj.visible = graphic.visible;
			});
		} else {
			$effect(() => {
				obj.visible = graphic.visible && extraVisible();
			});
		}
	}

	drawPlane(graphic: G3D.SurfaceLikeGraphic<G3D.Plane>, extraVisible?: () => boolean) {
		const material = G3D.newMaterial2(graphic.material, 'double');
		const obj = new THREE.Mesh(undefined, material);

		$effect(() => {
			obj.position.set(
				graphic.obj.x + graphic.obj.width / 2,
				graphic.obj.z,
				graphic.obj.y + graphic.obj.height / 2
			);
		});
		$effect(() => {
			obj.geometry.dispose();
			obj.geometry = new THREE.PlaneGeometry(graphic.obj.width, graphic.obj.height);
		});
		if (extraVisible === undefined) {
			$effect(() => {
				obj.visible = graphic.visible;
			});
		} else {
			$effect(() => {
				obj.visible = graphic.visible && extraVisible();
			});
		}
	}

	drawCuboid(graphic: G3D.SurfaceLikeGraphic<G3D.Cuboid>, extraVisible?: () => boolean) {
		const material = G3D.newMaterial2(graphic.material, 'front');
		const obj = new THREE.Mesh(undefined, material);
		this.scene.add(obj);

		$effect(() => {
			obj.position.set(
				graphic.obj.x + graphic.obj.width / 2,
				graphic.obj.z + graphic.obj.height / 2,
				graphic.obj.y + graphic.obj.depth / 2
			);
		});
		$effect(() => {
			// Geometry properties cannot be updated, so we instantiate a new geometry.
			// Another strategy would be scaling the existing geometry. I'm not sure if the
			// current approach will end up being too expensive.
			obj.geometry.dispose();
			obj.geometry = new THREE.BoxGeometry(
				graphic.obj.width,
				graphic.obj.height,
				graphic.obj.depth
			);
		});
		if (extraVisible === undefined) {
			$effect(() => {
				obj.visible = graphic.visible;
			});
		} else {
			$effect(() => {
				obj.visible = graphic.visible && extraVisible();
			});
		}
	}

	drawPoint(graphic: G3D.PointLikeGraphic<G3D.Point>, extraVisible?: () => boolean) {
		const material = G3D.newMaterial2(graphic.material, 'front');
		const obj = new THREE.Mesh(undefined, material);
		this.scene.add(obj);

		$effect(() => {
			obj.position.set(graphic.obj.x, graphic.obj.z, graphic.obj.y);
		});
		$effect(() => {
			obj.geometry.dispose();
			obj.geometry = new THREE.SphereGeometry(0.03 * graphic.size);
		});
		if (extraVisible === undefined) {
			$effect(() => {
				obj.visible = graphic.visible;
			});
		} else {
			$effect(() => {
				obj.visible = graphic.visible && extraVisible();
			});
		}
	}
}
