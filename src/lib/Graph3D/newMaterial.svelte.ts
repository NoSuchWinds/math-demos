import * as THREE from 'three';
import * as G3D from '.';

export function newMaterial2(material: G3D.Material): THREE.MeshPhongMaterial {
	const result = new THREE.MeshPhongMaterial({ transparent: true });
	$effect(() => {
		result.color = material.color.toThreeColor();
	});
	$effect(() => {
		result.opacity = material.opacity;
	});
	return result;
}
