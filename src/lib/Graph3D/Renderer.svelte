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
		document.addEventListener('keydown', keydownHandler);
		document.addEventListener('keyup', keyupHandler);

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

		const keystates = {
			w: false,
			a: false,
			s: false,
			d: false,
			space: false,
			shift: false
		};

		const WALK_SPEED = 2; // units per second
		let prevTime = NaN;
		function animate(time: number) {
			const elapsed = time - prevTime; // ms
			prevTime = time;

			const stepSize = (elapsed / 1000) * WALK_SPEED;
			if (keystates.w) {
				graph.cameraPos.pos.x += Math.cos(graph.cameraPos.dir.phi) * stepSize;
				graph.cameraPos.pos.y += Math.sin(graph.cameraPos.dir.phi) * stepSize;
			}
			if (keystates.s) {
				graph.cameraPos.pos.x -= Math.cos(graph.cameraPos.dir.phi) * stepSize;
				graph.cameraPos.pos.y -= Math.sin(graph.cameraPos.dir.phi) * stepSize;
			}
			if (keystates.a) {
				graph.cameraPos.pos.x += Math.cos(graph.cameraPos.dir.phi + Math.PI / 2) * stepSize;
				graph.cameraPos.pos.y += Math.sin(graph.cameraPos.dir.phi + Math.PI / 2) * stepSize;
			}
			if (keystates.d) {
				graph.cameraPos.pos.x += Math.cos(graph.cameraPos.dir.phi - Math.PI / 2) * stepSize;
				graph.cameraPos.pos.y += Math.sin(graph.cameraPos.dir.phi - Math.PI / 2) * stepSize;
			}
			if (keystates.space) graph.cameraPos.pos.z += stepSize;
			if (keystates.shift) graph.cameraPos.pos.z -= stepSize;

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
		const LOOKAROUND_SPEED = 0.003;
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
				if (graph.moveMode === 'orbit') {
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
				} else {
					graph.cameraPos.dir.phi -= dxClient * LOOKAROUND_SPEED;
					graph.cameraPos.dir.theta = clamp(
						0.00001, // if theta is 0, we lose information about the camera's roll
						graph.cameraPos.dir.theta + dyClient * LOOKAROUND_SPEED,
						Math.PI - 0.00001
					);
				}
			}
		}

		function scrollHandler(e: WheelEvent) {
			e.preventDefault();
			if (graph.moveMode === 'orbit') {
				graph.cameraPos.dir.r = clamp(
					0.1,
					graph.cameraPos.dir.r * (1 + e.deltaY * ZOOM_SPEED),
					Infinity
				);
			} else {
				// graph.fov = clamp(15, graph.fov * Math.exp(0.01 * e.deltaY), 120);
			}
		}
		function keydownHandler(e: KeyboardEvent) {
			if (graph.moveMode === 'orbit') return;
			if (e.target && e.target instanceof Element && e.target.tagName.toLowerCase() === 'input')
				return;
			if (e.code === 'KeyW') keystates.w = true;
			if (e.code === 'KeyA') keystates.a = true;
			if (e.code === 'KeyS') keystates.s = true;
			if (e.code === 'KeyD') keystates.d = true;
			if (e.code === 'Space') keystates.space = true;
			keystates.shift = e.shiftKey;
		}
		function keyupHandler(e: KeyboardEvent) {
			if (graph.moveMode === 'orbit') return;
			if (e.code === 'KeyW') keystates.w = false;
			if (e.code === 'KeyA') keystates.a = false;
			if (e.code === 'KeyS') keystates.s = false;
			if (e.code === 'KeyD') keystates.d = false;
			if (e.code === 'Space') keystates.space = false;
			if (e.target && e.target instanceof Element && e.target.tagName.toLowerCase() === 'input') {
				if (!e.shiftKey) keystates.shift = false;
				return;
			}
			keystates.shift = e.shiftKey;
		}

		renderer.setAnimationLoop(animate);

		return () => {
			renderer.domElement.removeEventListener('mousedown', downHandler);
			renderer.domElement.removeEventListener('wheel', scrollHandler);
			document.removeEventListener('keydown', keydownHandler);
			document.removeEventListener('keyup', keyupHandler);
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
