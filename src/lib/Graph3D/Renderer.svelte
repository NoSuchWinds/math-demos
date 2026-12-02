<script lang="ts" module>
	export type RendererProps = {
		graph: G3D.Graph;
		class?: string;
	};
</script>

<script lang="ts">
	import { onMount } from 'svelte';
	import { cn } from '$lib/utils';
	import * as THREE from 'three';
	import * as G3D from '.';
	import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
	import { ParametricGeometry } from 'three/addons/geometries/ParametricGeometry.js';

	let { graph, class: className = '' }: RendererProps = $props();
	let container: HTMLDivElement;

	// const groundPlane = new THREE.Mesh(
	// 	new THREE.PlaneGeometry(
	// 		(graph.bounds.xMax - graph.bounds.xMin) * 1.5,
	// 		(graph.bounds.yMax - graph.bounds.yMin) * 1.5
	// 	),
	// 	new THREE.MeshPhongMaterial({
	// 		color: 0xffffff,
	// 		side: THREE.DoubleSide,
	// 		transparent: true,
	// 		opacity: 0.5
	// 	})
	// );
	// groundPlane.rotation.x = Math.PI * -0.5;
	// graph.scene.add(groundPlane);

	onMount(() => {
		const camera = new THREE.PerspectiveCamera(
			35,
			container.clientWidth / container.clientHeight,
			0.1,
			1000
		);
		camera.position.set(graph.bounds.xMax * 2.5, graph.bounds.zMax * 2.5, graph.bounds.yMax * 2.5);
		graph.scene.add(camera);

		const spot1 = new THREE.PointLight(0xffffff, 10000);
		camera.add(spot1);
		spot1.position.set(-30, 20, 0);
		const spot2 = new THREE.PointLight(0xffffff, 10000);
		camera.add(spot2);
		spot2.position.set(30, -10, 0);

		const renderer = new THREE.WebGLRenderer();
		renderer.setSize(container.clientWidth, container.clientHeight);
		container.appendChild(renderer.domElement);
		renderer.setAnimationLoop(animate);

		const controls = new OrbitControls(camera, renderer.domElement);
		controls.target.set(graph.bounds.center.x, graph.bounds.center.z, graph.bounds.center.y);

		function animate(time: number) {
			controls.update();
			renderer.render(graph.scene, camera);
		}
	});
</script>

<div class={cn(className)} bind:this={container}></div>
