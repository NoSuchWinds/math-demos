import * as THREE from 'three';
import { ParametricGeometry } from 'three/addons/geometries/ParametricGeometry.js';
import { Line2 } from 'three/addons/lines/Line2.js';
import { LineGeometry } from 'three/addons/lines/LineGeometry.js';
import { TextGeometry } from 'three/addons/geometries/TextGeometry.js';
import { Font, FontLoader } from 'three/addons/loaders/FontLoader.js';
import { Color, C } from '$lib/Color.svelte';
import { Equation2_1 } from '$lib/Equation2_1';
import * as G3D from '.';
import { FlexVal, G, type FlexibleValue } from '$lib/FlexVal.svelte';
import { Equation1_3 } from '$lib/Equation1_3';
import { renderParametric3 } from '$lib/parametric';
import { Equation2_3 } from '$lib/Equation2_3';
import { onMount } from 'svelte';
import { degToRad, radToDeg } from '$lib/utils';
import { makeGridlines } from '$lib/gridlines';
import { clamp } from '$lib/utils';
// import { type Cuboid, Cuboid_Bounds, Cuboid_Dimensions } from '$lib/regions/Cuboid';

// Returns a "dispose of object" callback
type drawMethod<T extends G3D.VisualObject> = (
	graphic: T,
	extraVisible?: () => boolean
) => () => void;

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
	gridlines?: Partial<{
		show: FlexibleValue<boolean>;
		showMinor: FlexibleValue<boolean>;
		showNumbers: FlexibleValue<boolean>;
	}>;
	zScale?: FlexibleValue<number>;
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
		const show = opt?.show ?? false;
		const opacity = opt?.opacity ?? 0.5;
		this._show = new FlexVal(show);
		this._opacity = new FlexVal(opacity);
	}
}

class Gridlines {
	_show: FlexVal<boolean>;
	_showMinor: FlexVal<boolean>;
	_showNumbers: FlexVal<boolean>;
	get show() {
		return this._show.val;
	}
	get showMinor() {
		return this._showMinor.val;
	}
	get showNumbers() {
		return this._showNumbers.val;
	}
	set show(val: boolean) {
		this._show.val = val;
	}
	set showMinor(val: boolean) {
		this._showMinor.val = val;
	}
	set showNumbers(val: boolean) {
		this._showNumbers.val = val;
	}

	constructor(
		opt?: Partial<{
			show: FlexibleValue<boolean>;
			showMinor: FlexibleValue<boolean>;
			showNumbers: FlexibleValue<boolean>;
		}>
	) {
		const show = opt?.show ?? true;
		const showMinor = opt?.showMinor ?? true;
		const showNumbers = opt?.showNumbers ?? true;
		this._show = new FlexVal(show);
		this._showMinor = new FlexVal(showMinor);
		this._showNumbers = new FlexVal(showNumbers);
	}
}

export class Graph {
	objs: G3D.VisualObject[] = [];
	scene: THREE.Scene;
	camera: THREE.PerspectiveCamera;
	lights: { name: string; light: THREE.Light }[] = [];
	bounds: G3D.Cuboid_Bounds;
	// if moveMode == 'orbit': `pos` is camera focus point, `focus` is camera pos. if moveMode == 'wasd': `pos` is camera position, `dir` is camera direction
	cameraPos: G3D.PlacedVec3_Spherical;
	axes: Axes;
	gridlines: Gridlines;
	groundPlane: GroundPlane;
	private _zScale: FlexVal<number>;
	get zScale() {
		return this._zScale.val;
	}
	set zScale(val: number) {
		this._zScale.val = val;
	}
	z = (val: number) => {
		return val * this.zScale;
	};
	private _moveMode: 'orbit' | 'wasd' = $state('orbit');
	get moveMode() {
		return this._moveMode;
	}
	set moveMode(val: 'orbit' | 'wasd') {
		if (this.moveMode === 'orbit' && val === 'wasd') {
			const oldDistToFocus = this.cameraPos.focus.toPoint().distanceTo(this.getCameraFocus());
			const newDistToFocus =
				(oldDistToFocus * Math.tan(degToRad(this.fov / 2))) / Math.tan(degToRad(Graph.wasdFov / 2));
			this.cameraPos.dir.r = newDistToFocus;

			const newPos = this.cameraPos.focus.toPoint();

			const newPhi = Math.PI + this.cameraPos.dir.phi;
			const newTheta = Math.PI - this.cameraPos.dir.theta;
			this.cameraPos.pos.set(newPos.x, newPos.y, newPos.z);
			this.cameraPos.dir.phi = newPhi;
			this.cameraPos.dir.theta = newTheta;
			this.cameraPos.dir.r = 1;
			this.fov = Graph.wasdFov;
		} else if (this.moveMode === 'wasd' && val === 'orbit') {
			const newFocus = this.getCameraFocus();

			const oldDistToFocus = this.cameraPos.pos.toPoint().distanceTo(newFocus);
			const newDistToFocus =
				(oldDistToFocus * Math.tan(degToRad(this.fov / 2))) /
				Math.tan(degToRad(Graph.orbitFov / 2));

			const newPhi = Math.PI + this.cameraPos.dir.phi;
			const newTheta = Math.PI - this.cameraPos.dir.theta;
			this.cameraPos.pos.set(newFocus.x, newFocus.y, newFocus.z);
			this.cameraPos.dir.phi = newPhi;
			this.cameraPos.dir.theta = newTheta;
			this.cameraPos.dir.r = newDistToFocus;
			this.fov = Graph.orbitFov;
		}
		this._moveMode = val;
	}
	static orbitFov = 40;
	static wasdFov = 70;
	private _fov: number = $state(Graph.orbitFov);
	get fov() {
		return this._fov;
	}
	set fov(val: number) {
		this.camera.fov = val;
		this.camera.updateProjectionMatrix();
		this._fov = val;
	}
	get cameraPosition() {
		if (this.moveMode === 'orbit') return this.cameraPos.focus.toPoint();
		else return this.cameraPos.pos.toPoint();
	}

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
		gridlines,
		groundPlane,
		zScale = 1
	}: GraphProps = {}) {
		this.bounds = new G3D.Cuboid_Bounds(
			bounds.xMin,
			bounds.yMin,
			bounds.zMin,
			bounds.xMax,
			bounds.yMax,
			bounds.zMax
		);
		this._zScale = new FlexVal(zScale);
		this.cameraPos = new G3D.PlacedVec3_Spherical(
			this.bounds.center.x,
			this.bounds.center.y,
			this.bounds.center.z,
			0,
			0,
			1
		);
		this.cameraPos.lookAt(
			this.bounds.xMax * 2.5,
			this.bounds.yMax * 2.5,
			this.bounds.zMax * 2.5 * this.zScale
		);
		this.axes = new Axes(axes);
		this.gridlines = new Gridlines(gridlines);
		this.groundPlane = new GroundPlane(groundPlane);

		this.scene = new THREE.Scene();
		this.scene.background = new THREE.Color(0xffffff);

		const FOV = 35;
		this.camera = new THREE.PerspectiveCamera(FOV, 1, 0.5, 50);
		this.scene.add(this.camera);

		$effect(() => {
			if (this.moveMode === 'orbit') {
				this.camera.position.set(
					this.cameraPos.focus.x,
					this.cameraPos.focus.z,
					-this.cameraPos.focus.y
				);
				this.camera.lookAt(this.cameraPos.pos.toThreeVector());
			} else {
				this.camera.position.set(this.cameraPos.pos.x, this.cameraPos.pos.z, -this.cameraPos.pos.y);
				this.camera.lookAt(this.cameraPos.focus.toThreeVector());
			}
		});
		$effect(() => {
			this.camera.near = clamp(0.05, (this.maxBoundSize * 0.1) / this.fov, 1);
			console.log((this.maxBoundSize * 0.1) / this.fov);
			this.camera.far = this.maxBoundSize * 4;
			// TODO: be smarter about fov-based distances
			this.camera.updateProjectionMatrix();
		});

		const spot1 = new THREE.PointLight(0xffffff, 3000);
		this.camera.add(spot1);
		spot1.position.set(-30, 20, 0);
		const spot2 = new THREE.PointLight(0xffffff, 3000);
		this.camera.add(spot2);
		spot2.position.set(30, -10, 0);

		const sky = new THREE.AmbientLight(0xffffff, 1);
		this.lights.push({ name: 'sky', light: sky });
		this.scene.add(sky);

		const groundPlaneObj = new G3D.SurfaceLikeGraphic({
			obj: new G3D.Plane(
				G(() => this.bounds.center.x),
				G(() => this.bounds.center.y),
				0,
				0,
				0,
				1,
				G(() => this.bounds.width),
				G(() => this.bounds.depth)
			),
			visible: G(() => this.groundPlane.show),
			color: C(255, 255, 255),
			opacity: G(() => this.groundPlane.opacity)
		});
		this.add(groundPlaneObj);

		[
			new G3D.LineSegments([
				new G3D.Point(
					G(() => this.bounds.xMin),
					G(() => this.bounds.yMin),
					0
				),
				new G3D.Point(
					G(() => this.bounds.xMin),
					G(() => this.bounds.yMax),
					0
				)
			]),
			new G3D.LineSegments([
				new G3D.Point(
					G(() => this.bounds.xMax),
					G(() => this.bounds.yMin),
					0
				),
				new G3D.Point(
					G(() => this.bounds.xMax),
					G(() => this.bounds.yMax),
					0
				)
			]),
			new G3D.LineSegments([
				new G3D.Point(
					G(() => this.bounds.xMin),
					G(() => this.bounds.yMin),
					0
				),
				new G3D.Point(
					G(() => this.bounds.xMax),
					G(() => this.bounds.yMin),
					0
				)
			]),
			new G3D.LineSegments([
				new G3D.Point(
					G(() => this.bounds.xMin),
					G(() => this.bounds.yMax),
					0
				),
				new G3D.Point(
					G(() => this.bounds.xMax),
					G(() => this.bounds.yMax),
					0
				)
			])
		]
			.map((e) => e.toBasicLineLikeGraphic({ color: C('#aaa'), thickness: 1, opacity: 0.6 }))
			.forEach((e) => this.add(e));

		let cameraPos = $derived(
			this.moveMode === 'orbit' ? this.cameraPos.focus.toPoint() : this.cameraPos.pos.toPoint()
		);
		let cameraTheta = $derived(
			this.moveMode === 'orbit' ? Math.PI - this.cameraPos.dir.theta : this.cameraPos.dir.theta
		);
		let alpha = $derived(cameraPos.z >= 0 ? Math.PI - cameraTheta : cameraTheta);
		let extremityAlpha = $derived(alpha - degToRad(this.fov / 2));
		let chosenRay = $derived(Math.max(extremityAlpha, 0));
		let cameraZ = $derived(Math.abs(cameraPos.z));

		const targetAngularSize = degToRad(this.fov) * 0.2;
		let dxdtheta = $derived(cameraZ * Math.pow(Math.cos(chosenRay), -2));
		let targetSize = $derived(Math.abs(targetAngularSize * dxdtheta));
		let targetSizeX = $derived(Math.max(targetSize, this.bounds.width * 0.01));
		let targetSizeY = $derived(Math.max(targetSize, this.bounds.depth * 0.01));

		let gridlinesX = $derived(makeGridlines([this.bounds.xMin, this.bounds.xMax], targetSizeX));
		let gridlinesY = $derived(makeGridlines([this.bounds.yMin, this.bounds.yMax], targetSizeY));
		// let gridlinesZ = $derived(
		// 	makeGridlines(
		// 		[this.bounds.zMin, this.bounds.zMax],
		// 		(targetSpacingMultiplier * distToPlane) / this.zScale
		// 	)
		// );

		this.add(
			new G3D.CompoundObject(
				G(() => {
					const result: G3D.VisualObject[] = [];
					for (let i = 0; i < gridlinesX.major.length; i++) {
						result.push(
							new G3D.LineSegments([
								new G3D.Point(gridlinesX.major[i], this.bounds.yMin, 0),
								new G3D.Point(gridlinesX.major[i], this.bounds.yMax, 0)
							]).toBasicLineLikeGraphic({ color: C('black'), thickness: 1.5, opacity: 0.6 })
						);
					}
					for (let i = 0; i < gridlinesY.major.length; i++) {
						result.push(
							new G3D.LineSegments([
								new G3D.Point(this.bounds.xMin, gridlinesY.major[i], 0),
								new G3D.Point(this.bounds.xMax, gridlinesY.major[i], 0)
							]).toBasicLineLikeGraphic({ color: C('black'), thickness: 1.5, opacity: 0.6 })
						);
					}
					return result;
				}),
				G(() => this.gridlines.show)
			)
		);
		this.add(
			new G3D.CompoundObject(
				G(() => {
					const result: G3D.VisualObject[] = [];
					for (let i = 0; i < gridlinesX.minor.length; i++) {
						result.push(
							new G3D.LineSegments([
								new G3D.Point(gridlinesX.minor[i], this.bounds.yMin, 0),
								new G3D.Point(gridlinesX.minor[i], this.bounds.yMax, 0)
							]).toBasicLineLikeGraphic({ color: C('#aaa'), thickness: 1, opacity: 0.6 })
						);
					}
					for (let i = 0; i < gridlinesY.minor.length; i++) {
						result.push(
							new G3D.LineSegments([
								new G3D.Point(this.bounds.xMin, gridlinesY.minor[i], 0),
								new G3D.Point(this.bounds.xMax, gridlinesY.minor[i], 0)
							]).toBasicLineLikeGraphic({ color: C('#aaa'), thickness: 1, opacity: 0.6 })
						);
					}
					return result;
				}),
				G(() => this.gridlines.show && this.gridlines.showMinor)
			)
		);

		this.add(
			new G3D.PlacedVec3_Cartesian(
				G(() => this.bounds.xMin),
				0,
				0,
				G(() => this.bounds.width),
				0,
				0
			).toLineLike3D({ color: C('#888'), thickness: 1.5, visible: G(() => this.axes.show) })
		);
		this.add(
			new G3D.PlacedVec3_Cartesian(
				0,
				G(() => this.bounds.yMin),
				0,
				0,
				G(() => this.bounds.depth),
				0
			).toLineLike3D({ color: C('#888'), thickness: 1.5, visible: G(() => this.axes.show) })
		);
		this.add(
			new G3D.PlacedVec3_Cartesian(
				0,
				0,
				G(() => this.bounds.zMin),
				0,
				0,
				G(() => this.bounds.height)
			).toLineLike3D({ color: C('#888'), thickness: 1.5, visible: G(() => this.axes.show) })
		);

		onMount(() => {
			const labelSize = 0.5;

			const textMaterial = G3D.newMaterial2(new G3D.Material(C('#888')));
			const xLabel = new THREE.Mesh(undefined, textMaterial);
			const yLabel = new THREE.Mesh(undefined, textMaterial);
			const zLabel = new THREE.Mesh(undefined, textMaterial);
			this.scene.add(xLabel);
			this.scene.add(yLabel);
			this.scene.add(zLabel);
			yLabel.rotateY(Math.PI / 2);
			zLabel.rotateY(Math.PI);

			let font: Font | null = $state(null);
			(async () => {
				const loader = new FontLoader();
				font = await loader.loadAsync('/Helvetica_Regular.json');
				console.log(font);
			})();

			$effect(() => {
				if (font === null) return;
				xLabel.geometry.dispose();
				xLabel.geometry = new TextGeometry('x', {
					font,
					size: labelSize,
					depth: 0.05,
					curveSegments: 12
				});
			});
			$effect(() => {
				if (font === null) return;
				yLabel.geometry.dispose();
				yLabel.geometry = new TextGeometry('y', {
					font,
					size: labelSize,
					depth: 0.05,
					curveSegments: 12
				});
			});
			$effect(() => {
				if (font === null) return;
				zLabel.geometry.dispose();
				zLabel.geometry = new TextGeometry('z', {
					font,
					size: labelSize,
					depth: 0.05,
					curveSegments: 12
				});
			});
			$effect(() => {
				xLabel.position.set(this.bounds.xMax + labelSize / 4, labelSize * -0.4, 0);
			});
			$effect(() => {
				yLabel.position.set(0, labelSize * -0.4, -this.bounds.yMax - labelSize / 4);
			});
			$effect(() => {
				zLabel.position.set(labelSize * 0.3, this.z(this.bounds.zMax) + labelSize / 4, 0);
			});
		});
	}

	add(obj: G3D.VisualObject) {
		this.drawObject(obj);
		this.objs.push(obj);
	}

	drawObject: drawMethod<G3D.VisualObject> = (
		obj: G3D.VisualObject,
		extraVisible?: () => boolean
	) => {
		if (obj instanceof G3D.PointLikeGraphic) {
			return this.drawPoint(obj as G3D.PointLikeGraphic<G3D.Point>, extraVisible);
		} else if (obj instanceof G3D.LineLikeGraphic) {
			if (obj.obj instanceof G3D.LineSegments) {
				return this.drawLineSegments(obj as G3D.LineLikeGraphic<G3D.LineSegments>, extraVisible);
			} else if (
				obj.obj instanceof G3D.PlacedVec3_Cartesian ||
				obj.obj instanceof G3D.PlacedVec3_Spherical
			) {
				return this.drawPlacedVec3(obj as G3D.LineLikeGraphic<G3D.PlacedVec3>, extraVisible);
			} else if (obj.obj instanceof G3D.Line) {
				return this.drawLine(obj as G3D.LineLikeGraphic<G3D.Line>, extraVisible);
			} else if (obj.obj instanceof Equation1_3) {
				return this.drawParametricEq(obj as G3D.LineLikeGraphic<Equation1_3>, extraVisible);
			} else {
				obj.obj;
				return () => {};
			}
		} else if (obj instanceof G3D.BasicLineLikeGraphic) {
			if (obj.obj instanceof G3D.LineSegments) {
				return this.drawBasicLineSegments(obj, extraVisible);
			} else {
				obj.obj;
				return () => {};
			}
		} else if (obj instanceof G3D.SurfaceLikeGraphic) {
			if (obj.obj instanceof Equation2_1) {
				return this.drawEq2_1(obj as G3D.SurfaceLikeGraphic<Equation2_1>, extraVisible);
			} else if (obj.obj instanceof Equation2_3) {
				return this.drawParametricSurface(obj as G3D.SurfaceLikeGraphic<Equation2_3>, extraVisible);
			} else if (obj.obj instanceof G3D.Cuboid_Bounds || obj.obj instanceof G3D.Cuboid_Dimensions) {
				return this.drawCuboid(obj as G3D.SurfaceLikeGraphic<G3D.Cuboid>, extraVisible);
			} else if (obj.obj instanceof G3D.Plane) {
				return this.drawPlane(obj as G3D.SurfaceLikeGraphic<G3D.Plane>, extraVisible);
			} else if (obj.obj instanceof G3D.Polygon) {
				return this.drawPolygon(obj as G3D.SurfaceLikeGraphic<G3D.Polygon>, extraVisible);
			} else {
				return () => obj;
			}
		} else if (obj instanceof G3D.CompoundObject) {
			const disposeFns: (() => void)[] = [];
			const dispose = () => {
				disposeFns.forEach((e) => e());
				disposeFns.length = 0;
			};

			$effect(() => {
				// console.log('redrawing compound');
				obj.objs.forEach((e) => disposeFns.push(this.drawObject(e, obj.getVisibleGetter())));
				return dispose;
			});

			return dispose;
		} else {
			return () => obj;
		}
	};

	get averageBoundSize(): number {
		return (this.bounds.width + this.bounds.depth + this.bounds.height) / 3;
	}
	get maxBoundSize(): number {
		return Math.max(this.bounds.width, this.bounds.depth, this.bounds.height);
	}

	getCameraFocus(): G3D.Point {
		if (this.moveMode === 'orbit') {
			return this.cameraPos.pos.toPoint();
		} else {
			// There is a ray, projected from the camera's position, along its direction.
			let result: G3D.Point;
			const zeroIntersection = G3D.findIntersection(this.cameraPos, [
				{ dir: 'x', val: 0 },
				{ dir: 'y', val: 0 },
				{ dir: 'z', val: 0 }
			]);
			// If that ray intersects one of the three {x,y,z}=0 planes, the focus is at that intersection point.
			// But if that point is outside the bounds, abort: otherwise at oblique angles `zeroIntersection` can wind up miles away.
			// And if we're super close to that point, it's the foreground not the focus, so abort.
			if (
				zeroIntersection &&
				this.bounds.isInside(zeroIntersection) &&
				this.cameraPos.pos.toPoint().distanceTo(zeroIntersection) > this.averageBoundSize * 0.15
			)
				result = zeroIntersection;
			else {
				const boundaryIntersection = G3D.findIntersection(this.cameraPos, [
					{ dir: 'x', val: this.bounds.xMin },
					{ dir: 'y', val: this.bounds.yMin },
					{ dir: 'z', val: this.bounds.zMin },
					{ dir: 'x', val: this.bounds.xMax },
					{ dir: 'y', val: this.bounds.yMax },
					{ dir: 'z', val: this.bounds.zMax }
				]);
				// If the camera is inside the graph's bounds, the focus is halfway to the nearest
				// boundary plane.
				if (
					this.bounds.isInside(this.cameraPos.pos.toPoint()) &&
					boundaryIntersection // this extra check is just to make TS happy — it should always exist if above is true
				) {
					result = new G3D.Point(
						(this.cameraPos.pos.x + boundaryIntersection.x) / 2,
						(this.cameraPos.pos.y + boundaryIntersection.y) / 2,
						(this.cameraPos.pos.z + boundaryIntersection.z) / 2
					);
				} else {
					// Otherwise, set the focus (1/4 the average dimensions of the boundary box) in front of the camera
					this.cameraPos.dir.r = this.averageBoundSize / 4;
					result = this.cameraPos.focus.toPoint();
				}
			}
			return result;
		}
	}

	goHome() {
		this.moveMode = 'orbit';
		this.cameraPos.pos.set(this.bounds.center.x, this.bounds.center.y, this.bounds.center.z);
		this.cameraPos.lookAt(
			this.bounds.xMax * 2.5,
			this.bounds.yMax * 2.5,
			this.bounds.zMax * 2.5 * this.zScale
		);
	}

	drawEq2_1: drawMethod<G3D.SurfaceLikeGraphic<Equation2_1>> = (
		graphic: G3D.SurfaceLikeGraphic<Equation2_1>,
		extraVisible?: () => boolean
	) => {
		const material = G3D.newMaterial2(graphic.material, 'double');
		const obj = new THREE.Mesh(undefined, material);
		this.scene.add(obj);

		$effect(() => {
			const xMin = Math.max(this.bounds.xMin, graphic.clipBox?.xMin ?? -Infinity);
			const yMin = Math.max(this.bounds.yMin, graphic.clipBox?.yMin ?? -Infinity);
			const xMax = Math.min(this.bounds.xMax, graphic.clipBox?.xMax ?? Infinity);
			const yMax = Math.min(this.bounds.yMax, graphic.clipBox?.yMax ?? Infinity);
			obj.geometry.dispose();
			let abort = false;
			const newGeometry = new ParametricGeometry(
				(u: number, v: number, target: THREE.Vector3) => {
					const x = (xMax - xMin) * u + xMin;
					const y = (yMax - yMin) * v + yMin;
					const z = graphic.obj.eq(x, y);
					if (isNaN(z)) abort = true;
					target.set(x, this.z(z), -y);
				},
				25,
				25
			);
			if (abort) {
				obj.visible = false;
				return;
			} else obj.visible = graphic.visible && (extraVisible?.() ?? true);
			obj.geometry = newGeometry;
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

		return () => {
			this.scene.remove(obj);
			obj.geometry.dispose();
			obj.material.dispose();
			obj.dispose();
		};
	};

	drawParametricSurface: drawMethod<G3D.SurfaceLikeGraphic<Equation2_3>> = (
		graphic: G3D.SurfaceLikeGraphic<Equation2_3>,
		extraVisible?: () => boolean
	) => {
		const material = G3D.newMaterial2(graphic.material, 'double');
		const obj = new THREE.Mesh(undefined, material);
		this.scene.add(obj);

		$effect(() => {
			const xMin = Math.max(this.bounds.xMin, graphic.clipBox?.xMin ?? -Infinity);
			const yMin = Math.max(this.bounds.yMin, graphic.clipBox?.yMin ?? -Infinity);
			const xMax = Math.min(this.bounds.xMax, graphic.clipBox?.xMax ?? Infinity);
			const yMax = Math.min(this.bounds.yMax, graphic.clipBox?.yMax ?? Infinity);
			obj.geometry.dispose();
			let abort = false;
			const newGeometry = new ParametricGeometry(
				(u: number, v: number, target: THREE.Vector3) => {
					// const x = (xMax - xMin) * u + xMin;
					// const y = (yMax - yMin) * v + yMin;
					const point = graphic.obj.eq(u, v);
					if (point.some(isNaN)) abort = true;
					target.set(point[0], this.z(point[2]), -point[1]);
				},
				25,
				25
			);
			if (abort) {
				obj.visible = false;
				return;
			} else obj.visible = graphic.visible && (extraVisible?.() ?? true);
			obj.geometry = newGeometry;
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

		return () => {
			this.scene.remove(obj);
			obj.geometry.dispose();
			obj.material.dispose();
			obj.dispose();
		};
	};

	drawBasicLineSegments: drawMethod<G3D.BasicLineLikeGraphic<G3D.LineSegments>> = (
		graphic: G3D.BasicLineLikeGraphic<G3D.LineSegments>,
		extraVisible?: () => boolean
	) => {
		const material = G3D.newLineMaterial(graphic.material, G(graphic.getThicknessGetter()));
		const obj = new Line2(new LineGeometry(), material);
		this.scene.add(obj);

		$effect(() => {
			if (
				graphic.obj.geometry.some((point) => isNaN(point.x) || isNaN(point.y) || isNaN(point.z))
			) {
				obj.geometry.dispose();
				obj.geometry = new LineGeometry();
				obj.visible = false;
				return;
			} else obj.visible = graphic.visible && (extraVisible?.() ?? true);
			const points = graphic.obj.geometry.map((e) => e.toThreeVector(this.z));
			obj.geometry.setFromPoints(points);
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

		return () => {
			this.scene.remove(obj);
			obj.geometry.dispose();
			obj.material.dispose();
			obj.dispose();
		};
	};

	drawLineSegments: drawMethod<G3D.LineLikeGraphic<G3D.LineSegments>> = (
		graphic: G3D.LineLikeGraphic<G3D.LineSegments>,
		extraVisible?: () => boolean
	) => {
		const material = G3D.newMaterial2(graphic.material, 'double');
		const obj = new THREE.Mesh(undefined, material);
		this.scene.add(obj);

		$effect(() => {
			obj.geometry.dispose();
			if (
				graphic.obj.geometry.some((point) => isNaN(point.x) || isNaN(point.y) || isNaN(point.z))
			) {
				obj.visible = false;
				return;
			} else obj.visible = graphic.visible && (extraVisible?.() ?? true);
			const curve = new THREE.CurvePath<THREE.Vector3>();
			for (let i = 0; i < graphic.obj.geometry.length - 1; i++) {
				const p1 = graphic.obj.geometry[i];
				const p2 = graphic.obj.geometry[i + 1];
				curve.add(new THREE.LineCurve3(p1.toThreeVector(this.z), p2.toThreeVector(this.z)));
			}
			obj.geometry = new THREE.TubeGeometry(
				curve,
				graphic.obj.geometry.length - 1 + (graphic.obj.geometry.length - 2) * 6,
				0.02 * graphic.thickness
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

		return () => {
			this.scene.remove(obj);
			obj.geometry.dispose();
			obj.material.dispose();
			obj.dispose();
		};
	};

	drawParametricEq: drawMethod<G3D.LineLikeGraphic<Equation1_3>> = (
		graphic: G3D.LineLikeGraphic<Equation1_3>,
		extraVisible?: () => boolean
	) => {
		const material = G3D.newMaterial2(graphic.material, 'double');
		const obj = new THREE.Mesh(undefined, material);
		this.scene.add(obj);

		$effect(() => {
			const points = renderParametric3(graphic.obj.eq);
			obj.geometry.dispose();
			if (points.some((point) => point.some(isNaN))) {
				obj.visible = false;
				return;
			} else obj.visible = graphic.visible && (extraVisible?.() ?? true);
			const curve = new THREE.CurvePath<THREE.Vector3>();
			for (let i = 0; i < points.length - 1; i++) {
				const p1 = points[i];
				const p2 = points[i + 1];
				curve.add(
					new THREE.LineCurve3(
						new THREE.Vector3(p1[0], this.z(p1[2]), -p1[1]),
						new THREE.Vector3(p2[0], this.z(p2[2]), -p2[1])
					)
				);
			}
			obj.geometry = new THREE.TubeGeometry(
				curve,
				points.length - 1 + (points.length - 2) * 6,
				0.02 * graphic.thickness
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

		return () => {
			this.scene.remove(obj);
			obj.geometry.dispose();
			obj.material.dispose();
			obj.dispose();
		};
	};

	drawLine: drawMethod<G3D.LineLikeGraphic<G3D.Line>> = (
		graphic: G3D.LineLikeGraphic<G3D.Line>,
		extraVisible?: () => boolean
	) => {
		const material = G3D.newMaterial2(graphic.material, 'double');
		const obj = new THREE.Mesh(undefined, material);
		this.scene.add(obj);

		$effect(() => {
			// // For a [ + + + ] vector, take the [ + + + ] bondary walls, etc.
			const p1 = G3D.findIntersection(
				graphic.obj.v,
				[
					{ dir: 'x', val: graphic.obj.v.dir.x >= 0 ? this.bounds.xMax : this.bounds.xMin },
					{ dir: 'y', val: graphic.obj.v.dir.y >= 0 ? this.bounds.yMax : this.bounds.yMin },
					{ dir: 'z', val: graphic.obj.v.dir.z >= 0 ? this.bounds.zMax : this.bounds.zMin }
				],
				true
			)?.toThreeVector(this.z);

			// // For a [ + + + ] vector, take the [ - - - ] bondary walls, etc.
			const p2 = G3D.findIntersection(
				graphic.obj.v,
				[
					{ dir: 'x', val: graphic.obj.v.dir.x >= 0 ? this.bounds.xMin : this.bounds.xMax },
					{ dir: 'y', val: graphic.obj.v.dir.y >= 0 ? this.bounds.yMin : this.bounds.yMax },
					{ dir: 'z', val: graphic.obj.v.dir.z >= 0 ? this.bounds.zMin : this.bounds.zMax }
				],
				true
			)?.toThreeVector(this.z);

			if (p1 === undefined || p2 === undefined) return;

			const curve = new THREE.LineCurve3(p1, p2);
			obj.geometry.dispose();
			if ([p1.x, p1.y, p1.z, p2.x, p2.y, p2.z].some(isNaN)) {
				obj.visible = false;
				return;
			} else obj.visible = graphic.visible && (extraVisible?.() ?? true);
			obj.geometry = new THREE.TubeGeometry(curve, 1, 0.02 * graphic.thickness);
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

		return () => {
			this.scene.remove(obj);
			obj.geometry.dispose();
			obj.material.dispose();
			obj.dispose();
		};
	};

	drawPlacedVec3: drawMethod<G3D.LineLikeGraphic<G3D.PlacedVec3>> = (
		graphic: G3D.LineLikeGraphic<G3D.PlacedVec3>,
		extraVisible?: () => boolean
	) => {
		const material = G3D.newMaterial2(graphic.material, 'double');
		const tubeObj = new THREE.Mesh(undefined, material);
		const coneObj = new THREE.Mesh(undefined, material);
		this.scene.add(tubeObj);
		this.scene.add(coneObj);

		let coneRadius = () => 0.04 * graphic.thickness;
		let coneHeight = () => 0.08 * graphic.thickness;

		$effect(() => {
			tubeObj.geometry.dispose();
			if (graphic.obj.pos.hasNaN() || graphic.obj.dir.hasNaN()) {
				tubeObj.visible = false;
				return;
			} else tubeObj.visible = graphic.visible && (extraVisible?.() ?? true);
			const norm = Math.sqrt(
				graphic.obj.dir.x ** 2 + graphic.obj.dir.y ** 2 + this.z(graphic.obj.dir.z) ** 2
			);
			const curve = new THREE.LineCurve3(
				graphic.obj.pos.toThreeVector(this.z),
				norm === 0
					? graphic.obj.pos.toThreeVector(this.z)
					: graphic.obj.pos.toThreeVector(this.z).add(
							// `coneHeight() / norm` is the proportion of the vector's length that happens
							// between the cone's base and its tip. We want the tube to stop at the cone's base.
							graphic.obj.dir.toThreeVector(this.z).multiplyScalar(1 - coneHeight() / norm)
						)
			);
			tubeObj.geometry = new THREE.TubeGeometry(curve, 1, 0.02 * graphic.thickness);

			// Go to the vector origin
			coneObj.position.set(graphic.obj.pos.x, this.z(graphic.obj.pos.z), -graphic.obj.pos.y);
			// Look at the tip (this points the side of the cone to the tip, so we're 90º off)
			coneObj.lookAt(graphic.obj.focus.toThreeVector(this.z));
			// Point the nose at the tip
			coneObj.rotateX(Math.PI / 2);
			// Move the center of the cone to the vector tip
			coneObj.position.set(graphic.obj.focus.x, this.z(graphic.obj.focus.z), -graphic.obj.focus.y);
			// Move the center of the cone to the bottom of the cone, which as the effect of
			// moving the cone's tip to its center, which is the vector tip
			const newPos = coneObj.localToWorld(new THREE.Vector3(0, -coneHeight() / 2, 0));
			coneObj.position.set(newPos.x, newPos.y, newPos.z);
		});
		$effect(() => {
			coneObj.geometry.dispose();
			if (graphic.obj.pos.hasNaN() || graphic.obj.dir.hasNaN()) {
				coneObj.visible = false;
				return;
			} else coneObj.visible = graphic.visible && (extraVisible?.() ?? true);
			coneObj.geometry = new THREE.ConeGeometry(coneRadius(), coneHeight(), 16);
		});
		if (extraVisible === undefined) {
			$effect(() => {
				tubeObj.visible = graphic.visible;
				coneObj.visible = graphic.visible;
			});
		} else {
			$effect(() => {
				tubeObj.visible = graphic.visible && extraVisible();
				coneObj.visible = graphic.visible && extraVisible();
			});
		}

		return () => {
			this.scene.remove(coneObj);
			coneObj.geometry.dispose();
			coneObj.dispose();
			this.scene.remove(tubeObj);
			tubeObj.geometry.dispose();
			tubeObj.dispose();
			material.dispose();
		};
	};

	drawPlane: drawMethod<G3D.SurfaceLikeGraphic<G3D.Plane>> = (
		graphic: G3D.SurfaceLikeGraphic<G3D.Plane>,
		extraVisible?: () => boolean
	) => {
		const material = G3D.newMaterial2(graphic.material, 'double');
		const obj = new THREE.Mesh(undefined, material);
		// obj.rotation.x = Math.PI * -0.5;
		this.scene.add(obj);

		$effect(() => {
			obj.position.set(graphic.obj.v.pos.x, this.z(graphic.obj.v.pos.z), -graphic.obj.v.pos.y);
			obj.lookAt(
				new THREE.Vector3(
					graphic.obj.v.focus.x,
					// https://www.desmos.com/calculator/tawm8y2xag (TODO: does it matter that graphic.obj.v.focus is wrong?)
					this.z(graphic.obj.v.pos.z) + graphic.obj.v.dir.z / this.zScale,
					-graphic.obj.v.focus.y
				)
			);
		});
		$effect(() => {
			obj.geometry.dispose();
			if (
				graphic.obj.v.pos.hasNaN() ||
				graphic.obj.v.dir.hasNaN() ||
				isNaN(graphic.obj.width) ||
				isNaN(graphic.obj.height)
			) {
				obj.visible = false;
				return;
			} else obj.visible = graphic.visible && (extraVisible?.() ?? true);
			// TODO: this doesn't consider zScale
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

		return () => {
			this.scene.remove(obj);
			obj.geometry.dispose();
			obj.material.dispose();
			obj.dispose();
		};
	};

	drawPolygon: drawMethod<G3D.SurfaceLikeGraphic<G3D.Polygon>> = (
		graphic: G3D.SurfaceLikeGraphic<G3D.Polygon>,
		extraVisible?: () => boolean
	) => {
		const material = G3D.newMaterial2(graphic.material, 'double');
		const obj = new THREE.Mesh(undefined, material);
		this.scene.add(obj);

		// $inspect(graphic.obj.vertices[2].x);

		$effect(() => {
			const z = this.z;
			function* gen() {
				for (let i = 0; i < graphic.obj.vertices.length; i++) {
					const v1 = graphic.obj.vertices[i];
					const v2 = graphic.obj.vertices[i + 1 === graphic.obj.vertices.length ? 0 : i + 1];
					yield v1.x;
					yield z(v1.z);
					yield -v1.y;
					yield v2.x;
					yield z(v2.z);
					yield -v2.y;
					yield graphic.obj.center.x;
					yield z(graphic.obj.center.z);
					yield -graphic.obj.center.y;
				}
			}

			const vertices = new Float32Array(gen());
			const geometry = new THREE.BufferGeometry();
			geometry.setAttribute('position', new THREE.BufferAttribute(vertices, 3));
			geometry.computeVertexNormals();

			obj.geometry.dispose();
			if (graphic.obj.vertices.some((e) => e.hasNaN())) {
				obj.visible = false;
				return;
			} else obj.visible = graphic.visible && (extraVisible?.() ?? true);
			obj.geometry = geometry;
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

		return () => {
			this.scene.remove(obj);
			obj.geometry.dispose();
			obj.material.dispose();
			obj.dispose();
		};
	};

	drawCuboid(graphic: G3D.SurfaceLikeGraphic<G3D.Cuboid>, extraVisible?: () => boolean) {
		const material = G3D.newMaterial2(graphic.material, 'front');
		const obj = new THREE.Mesh(undefined, material);
		this.scene.add(obj);

		$effect(() => {
			obj.position.set(
				graphic.obj.x + graphic.obj.width / 2,
				graphic.obj.z + this.z(graphic.obj.height / 2),
				-graphic.obj.y + graphic.obj.depth / 2 - graphic.obj.depth
			);
		});
		$effect(() => {
			obj.geometry.dispose();
			if (isNaN(graphic.obj.width) || isNaN(graphic.obj.height) || isNaN(graphic.obj.depth)) {
				obj.visible = false;
				return;
			} else obj.visible = graphic.visible && (extraVisible?.() ?? true);
			obj.geometry = new THREE.BoxGeometry(
				graphic.obj.width,
				this.z(graphic.obj.height), // TODO: this only works if `z` is a linear function (which it is for now)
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

		return () => {
			this.scene.remove(obj);
			obj.geometry.dispose();
			obj.material.dispose();
			obj.dispose();
		};
	}

	drawPoint: drawMethod<G3D.PointLikeGraphic<G3D.Point>> = (
		graphic: G3D.PointLikeGraphic<G3D.Point>,
		extraVisible?: () => boolean
	) => {
		const material = G3D.newMaterial2(graphic.material, 'front');
		const obj = new THREE.Mesh(undefined, material);
		this.scene.add(obj);

		$effect(() => {
			if (graphic.obj.hasNaN()) return;
			obj.position.set(graphic.obj.x, this.z(graphic.obj.z), -graphic.obj.y);
		});
		$effect(() => {
			obj.geometry.dispose();
			if (graphic.obj.hasNaN()) {
				obj.visible = false;
				return;
			} else obj.visible = graphic.visible && (extraVisible?.() ?? true);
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

		return () => {
			this.scene.remove(obj);
			obj.geometry.dispose();
			obj.material.dispose();
			obj.dispose();
		};
	};
}
