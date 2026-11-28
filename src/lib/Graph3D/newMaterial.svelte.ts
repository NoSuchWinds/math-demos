import * as THREE from 'three';
import * as G3D from '.';

export function newMaterial2(
	material: G3D.Material,
	side: 'back' | 'front' | 'double' = 'front'
): THREE.MeshPhongMaterial {
	const threeSide =
		side === 'back' ? THREE.BackSide : side === 'front' ? THREE.FrontSide : THREE.DoubleSide;
	const result = new THREE.MeshPhongMaterial({
		transparent: material.transparent,
		side: threeSide
	});
	$effect(() => {
		result.color = material.color.toThreeColor();
	});
	$effect(() => {
		result.opacity = material.opacity;
	});
	return result;
}
