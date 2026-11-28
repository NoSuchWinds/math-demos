import type { Color } from '$lib/Color.svelte';
import * as THREE from 'three';
import { Graph } from './Graph.svelte';
import { Material } from './Material';
import { Point } from './Point.svelte';
import { Plane } from './Plane';
import { type Cuboid, Cuboid_Bounds, Cuboid_Dimensions } from '$lib/regions';
import {
	PointLikeGraphic,
	type PointLikeGraphicObj,
	type PointLikeGraphicProps
} from './PointLikeGraphic';
import {
	LineLikeGraphic,
	type LineLikeGraphicObj,
	type LineLikeGraphicProps
} from './LineLikeGraphic';
import {
	SurfaceLikeGraphic,
	type SurfaceLikeGraphicObj,
	type SurfaceLikeGraphicProps
} from './SurfaceLikeGraphic.svelte';
import { CompoundObject } from './CompoundObject';
import Renderer from './Renderer.svelte';
import { newMaterial2 } from './newMaterial.svelte';

type VisualObject = PointLikeGraphic | LineLikeGraphic | SurfaceLikeGraphic | CompoundObject;
type Interactable = never;

function newMaterial(
	color: Color,
	side: 'back' | 'front' | 'double',
	opacity: number = 1
): THREE.Material {
	const doTransparency = opacity < 1;
	const material = new THREE.MeshPhongMaterial({
		color: color.toThreeColor(),
		transparent: doTransparency,
		opacity
	});
	if (side === 'back') material.side = THREE.BackSide;
	if (side === 'front') material.side = THREE.FrontSide;
	if (side === 'double') material.side = THREE.DoubleSide;
	return material;
}

export {
	Renderer,
	Graph,
	Material,
	//
	Point,
	Plane,
	type Cuboid,
	Cuboid_Bounds,
	Cuboid_Dimensions,
	//
	PointLikeGraphic,
	type PointLikeGraphicObj,
	type PointLikeGraphicProps,
	LineLikeGraphic,
	type LineLikeGraphicObj,
	type LineLikeGraphicProps,
	SurfaceLikeGraphic,
	type SurfaceLikeGraphicObj,
	type SurfaceLikeGraphicProps,
	CompoundObject,
	//
	type VisualObject,
	type Interactable,
	newMaterial,
	newMaterial2
};
