import { getCollection } from "astro:content";

// Newest first.
export async function getPosts() {
	return (await getCollection("posts")).sort(
		(a, b) => b.data.createdAt.valueOf() - a.data.createdAt.valueOf(),
	);
}
