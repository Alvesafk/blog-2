// @ts-check
import { defineConfig, fontProviders } from "astro/config";

import tailwindcss from "@tailwindcss/vite";
import sitemap from "@astrojs/sitemap";
import vercel from "@astrojs/vercel";

// https://astro.build/config
export default defineConfig({
	site: "https://alvesafk.com",
	adapter: vercel(),
	integrations: [sitemap()],

	build: { inlineStylesheets: "always" },

	vite: {
		plugins: [tailwindcss()],
	},

	fonts: [
		{
			provider: fontProviders.local(),
			name: "Stel",
			cssVariable: "--font-stel",
			options: {
				variants: [
					{
						src: ["./src/assets/fonts/Stel-Regular.woff2"],
						weight: "normal",
						style: "normal",
					},
					{
						src: ["./src/assets/fonts/Stel-Bold.woff2"],
						weight: "bold",
						style: "normal",
					},
					{
						src: ["./src/assets/fonts/Stel-Italic.woff2"],
						weight: "normal",
						style: "italic",
					},
					{
						src: ["./src/assets/fonts/Stel-BoldItalic.woff2"],
						weight: "bold",
						style: "italic",
					},
				],
			},
		},
		{
			provider: fontProviders.local(),
			name: "Advercase",
			cssVariable: "--font-advercase",
			options: {
				variants: [
					{
						src: ["./src/assets/fonts/Advercase-Regular.woff2"],
					},
				],
			},
		},
	],
});
