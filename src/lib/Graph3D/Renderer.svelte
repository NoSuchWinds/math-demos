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
	import { clamp, cn } from '$lib/utils';
	import * as THREE from 'three';
	import * as G3D from '.';
	import { getResizeObserver } from '@nosuchwinds/juice-sv';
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
		const renderer = new THREE.WebGLRenderer({ antialias: true });
		renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));

		renderer.domElement.addEventListener('mousedown', downHandler);
		renderer.domElement.addEventListener('wheel', scrollHandler);

		const composer = new EffectComposer(renderer);
		const renderPass = new RenderPass(graph.scene, graph.camera);
		composer.addPass(renderPass);
		const ssaoPass = new SSAOPass(
			graph.scene,
			graph.camera,
			container.clientWidth,
			container.clientHeight,
			8
		);
		composer.addPass(ssaoPass);
		// const saoPass = new SAOPass(graph.scene, graph.camera);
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
			composer.render();
		}

		function onresize() {
			graph.camera.aspect = container.clientWidth / container.clientHeight;
			graph.camera.setViewOffset(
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
			graph.camera.updateProjectionMatrix();
		}

		const resizeId = resizeObserver.observe(container, (e) => {
			requestAnimationFrame(onresize);
		});

		const ORBIT_SPEED = 0.006;
		const PAN_SPEED = 0.0007;
		const ZOOM_SPEED = 0.0005;
		function downHandler(e: MouseEvent) {
			let [lastX, lastY] = [e.clientX, e.clientY];
			const isPan = e.shiftKey;

			document.addEventListener('mousemove', moveHandler);
			document.addEventListener(
				'mouseup',
				() => document.removeEventListener('mousemove', moveHandler),
				{ once: true }
			);

			function moveHandler(e: MouseEvent) {
				const dxClient = e.clientX - lastX;
				const dyClient = e.clientY - lastY;
				[lastX, lastY] = [e.clientX, e.clientY];
				if (isPan) {
					const dxHoriz = dxClient * Math.sin(graph.cameraPos.dir.phi);
					const dyHoriz = dxClient * Math.cos(graph.cameraPos.dir.phi);

					const dz = dyClient * Math.sin(graph.cameraPos.dir.theta);
					const dphi = dyClient * Math.cos(graph.cameraPos.dir.theta);

					const dxVert = dphi * Math.cos(graph.cameraPos.dir.phi);
					const dyVert = dphi * Math.sin(graph.cameraPos.dir.phi);

					graph.cameraPos.pos.x += (dxHoriz - dxVert) * PAN_SPEED * graph.cameraPos.dir.r;
					graph.cameraPos.pos.y += (-dyHoriz - dyVert) * PAN_SPEED * graph.cameraPos.dir.r;
					graph.cameraPos.pos.z += dz * PAN_SPEED * graph.cameraPos.dir.r;
				} else {
					graph.cameraPos.dir.phi -= dxClient * ORBIT_SPEED;
					graph.cameraPos.dir.theta = clamp(
						0.00001, // if theta is 0, we lose information about the camera's roll
						graph.cameraPos.dir.theta - dyClient * ORBIT_SPEED,
						Math.PI
					);
				}
			}
		}
		function scrollHandler(e: WheelEvent) {
			e.preventDefault();
			graph.cameraPos.dir.r = clamp(
				0,
				graph.cameraPos.dir.r * (1 + e.deltaY * ZOOM_SPEED),
				Infinity
			);
		}

		return () => {
			renderer.domElement.removeEventListener('mousedown', downHandler);
			renderer.domElement.removeEventListener('wheel', scrollHandler);
			renderer.dispose();
			composer.dispose();
			renderPass.dispose();
			ssaoPass.dispose();
			outputPass.dispose();
			resizeObserver.unobserve(resizeId);
		};
	});
</script>

<div class={cn(className)} bind:this={container}></div>
