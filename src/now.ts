const githubLink = "https://github.com/Alvesafk/";

export const NOW = {
	nextPost: "Confey, emulating an Xbox 360 controller with a phone.",
	thought:
		"In darkness seek joy. Surrender not to sadness, and see beyond despair. Walk free, and bear the light for others to follow.",
	listenBrainzUser: "alvesafk",
	projects: [
		{
			name: "blog-2",
			link: githubLink + "blog-2",
			description:
				"Personal blog, made with Astro, Typescript and Tailwind, this journal right here!",
			tags: ["Astro", "Typescript", "Tailwind"],
			active: true,
		},
		{
			name: "clgo",
			link: githubLink + "clgo",
			description: "Concurrent and dependency free cloc implementation in Golang",
			tags: ["Go", "CLI"],
			active: false,
		},
		{
			name: "agopass",
			link: githubLink + "agopass",
			description: "CLI password manager in Golang",
			tags: ["Go", "CLI"],
			active: false,
		},
	],
};
