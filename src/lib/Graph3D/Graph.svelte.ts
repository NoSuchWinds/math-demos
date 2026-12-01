import * as THREE from 'three';
import { ParametricGeometry } from 'three/addons/geometries/ParametricGeometry.js';
import { Line2 } from 'three/addons/lines/Line2.js';
import { LineGeometry } from 'three/addons/lines/LineGeometry.js';
import { Color, C } from '$lib/Color.svelte';
import { Equation2_1 } from '$lib/Equation2_1';
import * as G3D from '.';
import { FlexVal, G, type FlexibleValue } from '$lib/FlexVal.svelte';
// import { type Cuboid, Cuboid_Bounds, Cuboid_Dimensions } from '$lib/regions/Cuboid';

export type GraphProps = {
	bounds?: {
		xMin: FlexibleValue<number>;
		xMax: FlexibleValue<number>;
		yMin: FlexibleValue<number>;
		yMax: FlexibleValue<number>;
		zMin: FlexibleValue<number>;
		zMax: FlexibleValue<number>;
	};
	axes?: {
		show?: FlexibleValue<boolean>;
		color?: FlexibleValue<Color>;
		width?: FlexibleValue<number>;
		showArrows?: FlexibleValue<boolean>;
	};
	groundPlane?: {
		show?: FlexibleValue<boolean>;
		opacity?: FlexibleValue<number>;
	};
};

class Axes {
	private _show: FlexVal<boolean>;
	private _color: FlexVal<Color>;
	private _width: FlexVal<number>;
	private _showArrows: FlexVal<boolean>;
	get show(): boolean {
		return this._show.val;
	}
	get color(): Color {
		return this._color.val;
	}
	get width(): number {
		return this._width.val;
	}
	get showArrows(): boolean {
		return this._showArrows.val;
	}
	set show(val: boolean) {
		this._show.val = val;
	}
	set color(val: Color) {
		this._color.val = val;
	}
	set width(val: number) {
		this._width.val = val;
	}
	set showArrows(val: boolean) {
		this._showArrows.val = val;
	}

	constructor(
		opt?: Partial<{
			show: FlexibleValue<boolean>;
			color: FlexibleValue<Color>;
			width: FlexibleValue<number>;
			showArrows: FlexibleValue<boolean>;
		}>
	) {
		const show = opt?.show ?? true;
		const color = opt?.color ?? C(0, 0, 0);
		const width = opt?.width ?? 2;
		const showArrows = opt?.showArrows ?? true;
		this._show = new FlexVal(show);
		this._color = new FlexVal(color);
		this._width = new FlexVal(width);
		this._showArrows = new FlexVal(showArrows);
	}
}

class GroundPlane {
	private _show: FlexVal<boolean>;
	private _opacity: FlexVal<number>;
	get show(): boolean {
		return this._show.val;
	}
	get opacity(): number {
		return this._opacity.val;
	}
	set show(val: boolean) {
		this._show.val = val;
	}
	set opacity(val: number) {
		this._opacity.val = val;
	}

	constructor(
		opt?: Partial<{
			show: FlexibleValue<boolean>;
			opacity: FlexibleValue<number>;
		}>
	) {
		const show = opt?.show ?? true;
		const opacity = opt?.opacity ?? 0.5;
		this._show = new FlexVal(show);
		this._opacity = new FlexVal(opacity);
	}
}

export class Graph {
	objs: G3D.VisualObject[] = [];
	scene: THREE.Scene;
	lights: { name: string; light: THREE.Light }[] = [];
	bounds: G3D.Cuboid_Bounds;
	axes: Axes;
	groundPlane: GroundPlane;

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
		this.bounds = new G3D.Cuboid_Bounds(
			bounds.xMin,
			bounds.yMin,
			bounds.zMin,
			bounds.xMax,
			bounds.yMax,
			bounds.zMax
		);
		this.axes = new Axes(axes);
		this.groundPlane = new GroundPlane(groundPlane);

		this.scene = new THREE.Scene();
		this.scene.background = new THREE.Color(0xffffff);

		const sky = new THREE.AmbientLight(0xffffff, 1);
		this.lights.push({ name: 'sky', light: sky });
		this.scene.add(sky);

		const sun = new THREE.DirectionalLight(0xffffff, 5);
		sun.position.set(4, 10, 2);
		sun.target.position.set(0, 0, 0);
		this.lights.push({ name: 'sun', light: sun });
		this.scene.add(sun);
		this.scene.add(sun.target);

		const groundPlaneObj = new G3D.SurfaceLikeGraphic({
			obj: new G3D.Plane(
				G(() => this.bounds.center.x),
				G(() => this.bounds.center.y),
				0,
				G(() => this.bounds.center.x),
				G(() => this.bounds.center.y),
				1,
				G(() => this.bounds.width),
				G(() => this.bounds.depth)
			),
			visible: G(() => this.groundPlane.show),
			color: C(255, 255, 255),
			opacity: G(() => this.groundPlane.opacity)
		});
		this.add(groundPlaneObj);

		for (let i = 0; i < 10 + 1; i++) {
			this.add(
				new G3D.LineSegments([
					new G3D.Point(
						G(() => this.bounds.xMin + (this.bounds.width * i) / 10),
						G(() => this.bounds.yMin),
						0
					),
					new G3D.Point(
						G(() => this.bounds.xMin + (this.bounds.width * i) / 10),
						G(() => this.bounds.yMax),
						0
					)
				]).toBasicLineLikeGraphic({ color: C('black'), thickness: 1, opacity: 1 })
			);
			this.add(
				new G3D.LineSegments([
					new G3D.Point(
						G(() => this.bounds.xMin),
						G(() => this.bounds.yMin + (this.bounds.depth * i) / 10),
						0
					),
					new G3D.Point(
						G(() => this.bounds.xMax),
						G(() => this.bounds.yMin + (this.bounds.depth * i) / 10),
						0
					)
				]).toBasicLineLikeGraphic({ color: C('black'), thickness: 1, opacity: 1 })
			);
		}
	}

	add(obj: G3D.VisualObject) {
		this.drawObject(obj);
		this.objs.push(obj);
	}

	drawObject(obj: G3D.VisualObject, extraVisible?: () => boolean) {
		if (obj instanceof G3D.PointLikeGraphic) {
			this.drawPoint(obj as G3D.PointLikeGraphic<G3D.Point>, extraVisible);
		} else if (obj instanceof G3D.LineLikeGraphic) {
		} else if (obj instanceof G3D.BasicLineLikeGraphic) {
			if (obj.obj instanceof G3D.LineSegments) {
				this.drawBasicLineSegments(obj, extraVisible);
			}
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

	drawBasicLineSegments(
		graphic: G3D.BasicLineLikeGraphic<G3D.LineSegments>,
		extraVisible?: () => boolean
	) {
		const material = G3D.newLineMaterial(graphic.material, G(graphic.getThicknessGetter()));
		const obj = new Line2(new LineGeometry(), material);
		this.scene.add(obj);

		$effect(() => {
			const points = graphic.obj.geometry.map((e) => e.toThreeVector());
			obj.geometry.setFromPoints(points);
		});
	}

	drawPlane(graphic: G3D.SurfaceLikeGraphic<G3D.Plane>, extraVisible?: () => boolean) {
		const material = G3D.newMaterial2(graphic.material, 'double');
		const obj = new THREE.Mesh(undefined, material);
		// obj.rotation.x = Math.PI * -0.5;
		this.scene.add(obj);

		$effect(() => {
			obj.position.set(graphic.obj.v.pos.x, graphic.obj.v.pos.z, graphic.obj.v.pos.y);
			obj.lookAt(graphic.obj.v.focus.toThreeVector());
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
