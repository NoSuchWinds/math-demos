import * as THREE from 'three';
import { LineMaterial } from 'three/addons/lines/LineMaterial.js';
import * as G3D from '.';
import { FlexVal, type FlexibleValue } from '$lib/FlexVal.svelte';

export function newMaterial2(
	material: G3D.Material,
	side: 'back' | 'front' | 'double' = 'front'
): THREE.MeshPhongMaterial {
	const threeSide =
		side === 'back' ? THREE.BackSide : side === 'front' ? THREE.FrontSide : THREE.DoubleSide;
	const result = new THREE.MeshPhongMaterial({
		transparent: material.transparent,
		depthWrite: !material.transparent,
		side: threeSide,
		shininess: 50
	});
	$effect(() => {
		result.color = material.color.toThreeColor();
	});
	$effect(() => {
		result.opacity = material.opacity;
	});
	return result;
}

export function newLineMaterial(
	material: G3D.Material,
	thickness: FlexibleValue<number> = 1
): LineMaterial {
	const result = new LineMaterial({
		alphaToCoverage: true,
		transparent: material.transparent
		// depthWrite: !material.transparent
	});
	const thicknessVal = new FlexVal(thickness);
	$effect(() => {
		result.color = material.color.toThreeColor();
	});
	$effect(() => {
		result.opacity = material.opacity;
	});
	$effect(() => {
		result.linewidth = thicknessVal.val;
	});
	return result;
}
