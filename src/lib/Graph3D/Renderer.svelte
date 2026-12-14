<script lang="ts" module>
	export type RendererProps = {
		graph: G3D.Graph;
		class?: string;
		offsetLeft?: number;
		offsetRight?: number;
		offsetTop?: number;
		offsetBottom?: number;
	};
</script>

<script lang="ts">
	import { onMount } from 'svelte';
	import { cn } from '$lib/utils';
	import * as THREE from 'three';
	import * as G3D from '.';
	import { getResizeObserver } from '@nosuchwinds/unidentified-sv';
	import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
	import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
	import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
	import { SSAOPass } from 'three/addons/postprocessing/SSAOPass.js';
	import { SAOPass } from 'three/addons/postprocessing/SAOPass.js';
	import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

	let {
		graph,
		class: className = '',
		offsetLeft = 0,
		offsetRight = 0,
		offsetBottom = 0,
		offsetTop = 0
	}: RendererProps = $props();
	let container: HTMLDivElement;

	const resizeObserver = getResizeObserver();

	onMount(() => {
		const camera = new THREE.PerspectiveCamera(35, 1, 0.5, 50);
		camera.position.set(
			graph.bounds.xMax * 2.5,
			graph.z(graph.bounds.zMax * 2.5),
			-graph.bounds.yMax * 2.5
		);
		graph.scene.add(camera);

		const spot1 = new THREE.PointLight(0xffffff, 3000);
		camera.add(spot1);
		spot1.position.set(-30, 20, 0);
		const spot2 = new THREE.PointLight(0xffffff, 3000);
		camera.add(spot2);
		spot2.position.set(30, -10, 0);

		const renderer = new THREE.WebGLRenderer({ antialias: true });
		renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));

		const controls = new OrbitControls(camera, renderer.domElement);
		controls.target.set(graph.bounds.center.x, graph.bounds.center.z, -graph.bounds.center.y);

		const composer = new EffectComposer(renderer);
		const renderPass = new RenderPass(graph.scene, camera);
		composer.addPass(renderPass);
		const ssaoPass = new SSAOPass(
			graph.scene,
			camera,
			container.clientWidth,
			container.clientHeight,
			8
		);
		composer.addPass(ssaoPass);
		// const saoPass = new SAOPass(graph.scene, camera);
		// composer.addPass(saoPass);
		// saoPass.params.saoIntensity = 0.02;
		// saoPass.params.saoBias = 0.5;
		// saoPass.params.saoMinResolution = 0.001;
		// console.log(saoPass.params);
		// saoPass.params.output = SAOPass.OUTPUT.SAO;
		const outputPass = new OutputPass();
		composer.addPass(outputPass);

		onresize();
		container.appendChild(renderer.domElement);
		renderer.setAnimationLoop(animate);

		function animate(time: number) {
			controls.update();
			composer.render();
		}

		function onresize() {
			camera.aspect = container.clientWidth / container.clientHeight;
			camera.setViewOffset(
				container.clientWidth - offsetRight - offsetLeft,
				container.clientHeight - offsetBottom - offsetTop,
				-offsetLeft,
				-offsetTop,
				container.clientWidth,
				container.clientHeight
			);
			renderer.setSize(container.clientWidth, container.clientHeight);
			ssaoPass.setSize(container.clientWidth, container.clientHeight);
			composer.setSize(container.clientWidth, container.clientHeight);
			camera.updateProjectionMatrix();
		}

		const resizeId = resizeObserver.observe(container, (e) => {
			requestAnimationFrame(onresize);
		});

		return () => {
			renderer.dispose();
			composer.dispose();
			spot1.dispose();
			spot2.dispose();
			controls.dispose();
			camera.dispose();
			renderPass.dispose();
			ssaoPass.dispose();
			outputPass.dispose();
			resizeObserver.unobserve(resizeId);
		};
	});
</script>

<div class={cn(className)} bind:this={container}></div>
