import type { Color } from '$lib/Color.svelte';
import * as THREE from 'three';
import { Graph } from './Graph.svelte';
import { Material } from './Material';
import { PlacedVec3_Cartesian, PlacedVec3_Spherical, type PlacedVec3 } from './PlacedVec3';
import { Point } from './Point.svelte';
import { Line } from './Line';
import { LineSegments } from './LineSegments';
import { Plane } from './Plane';
import { Polygon } from './Polygon';
import { type Cuboid, Cuboid_Bounds, Cuboid_Dimensions } from '$lib/regions';
import {
	PointLikeGraphic,
	type PointLikeGraphicObj,
	type PointLikeGraphicProps
} from './PointLikeGraphic';
import {
	BasicLineLikeGraphic,
	type BasicLineLikeGraphicObj,
	type BasicLineLikeGraphicProps
} from './BasicLineLikeGraphic';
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
import ZScaleSlider from './ZScaleSlider.svelte';
import MoveModeWidget from './MoveModeWidget.svelte';
import CornerWidgets from './CornerWidgets.svelte';
import { newMaterial2, newLineMaterial } from './newMaterial.svelte';
import { findIntersection } from './utils';

type VisualObject =
	PointLikeGraphic | BasicLineLikeGraphic | LineLikeGraphic | SurfaceLikeGraphic | CompoundObject;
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
	PlacedVec3_Cartesian,
	PlacedVec3_Spherical,
	type PlacedVec3,
	//
	Point,
	Line,
	LineSegments,
	Plane,
	Polygon,
	type Cuboid,
	Cuboid_Bounds,
	Cuboid_Dimensions,
	//
	PointLikeGraphic,
	type PointLikeGraphicObj,
	type PointLikeGraphicProps,
	BasicLineLikeGraphic,
	type BasicLineLikeGraphicObj,
	type BasicLineLikeGraphicProps,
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
	//
	ZScaleSlider,
	MoveModeWidget,
	CornerWidgets,
	//
	newMaterial,
	newMaterial2,
	newLineMaterial,
	findIntersection
};
