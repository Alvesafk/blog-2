import { getCollection } from "astro:content";

const WORDS_PER_MINUTE = 200;

function readTime(body = "") {
	const words = body.split(/\s+/).filter(Boolean).length;
	return Math.max(1, Math.ceil(words / WORDS_PER_MINUTE));
}

// Newest first, with read time computed from the body.
export async function getPosts() {
	const posts = await getCollection("posts");
	return posts
		.map((post) => ({ ...post, data: { ...post.data, readTime: readTime(post.body) } }))
		.sort((a, b) => b.data.createdAt.valueOf() - a.data.createdAt.valueOf());
}

export type Post = Awaited<ReturnType<typeof getPosts>>[number];

export function tagSlug(tag: string) {
	return tag.toLowerCase().replace(/\s+/g, "-");
}
