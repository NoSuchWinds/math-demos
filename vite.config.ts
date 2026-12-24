import { external_links } from '@mdsvex/plugin-external-links';
import { figures } from '@mdsvex/plugin-figures';
import { code_blocks } from '@mdsvex/plugin-code-blocks';
import { mdsvex } from 'mdsvex';
import tailwindcss from '@tailwindcss/vite';
import adapter from '@sveltejs/adapter-static';
import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig } from 'vite';
import process from 'node:process';

export default defineConfig({
	plugins: [
		mdsvex({
			unwrap_images: true,
			plugins: [code_blocks(), figures(), external_links()]
		}),
		tailwindcss(),
		sveltekit({
			compilerOptions: {
				// Force runes mode for the project, except for libraries. Can be removed in svelte 6.
				runes: ({ filename }) =>
					filename.split(/[/\\]/).includes('node_modules') ? undefined : true
			},
			adapter: adapter(),
			paths: {
				base: process.argv.includes('dev') ? '' : process.env.BASE_PATH
			}
		})
	],
	server: {
		hmr: true
	}
});
