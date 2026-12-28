import {
	collection,
	doc,
	getDocs,
	getFirestore,
	limit,
	orderBy,
	query,
	serverTimestamp,
	Timestamp,
	writeBatch,
} from "firebase/firestore/lite";

import { app, RECAPTCHA_KEY } from "./firebase";

export const AUTHOR_MAX = 40;
export const CONTENT_MAX = 1000;

// Same check as firestore.rules, the owner signs letters from the console.
export const isReserved = (author: string) =>
	author.toLowerCase().replace(/[^a-z0-9]/g, "") === "alvesafk";

export interface Letter {
	author: string;
	content: string;
	createdAt: Date;
}

const db = getFirestore(app);
const letters = (slug: string) => collection(db, "posts", slug, "comments");

export async function loadLetters(slug: string): Promise<Letter[]> {
	const newest = query(letters(slug), orderBy("createdAt", "desc"), limit(100));
	const snapshot = await getDocs(newest);
	return snapshot.docs.reverse().map((entry) => {
		const data = entry.data();
		return {
			author: String(data.author),
			content: String(data.content),
			createdAt: data.createdAt instanceof Timestamp ? data.createdAt.toDate() : new Date(),
		};
	});
}

// Loads reCAPTCHA, so it only runs when a letter is sent.
async function startAppCheck() {
	const { initializeAppCheck, ReCaptchaEnterpriseProvider } = await import("firebase/app-check");
	initializeAppCheck(app, { provider: new ReCaptchaEnterpriseProvider(RECAPTCHA_KEY) });
}

// Signs in anonymously, then writes the letter with its rate limit stamp.
export async function sendLetter(slug: string, author: string, content: string) {
	if (import.meta.env.PROD) await startAppCheck();
	const { getAuth, signInAnonymously } = await import("firebase/auth");
	const auth = getAuth(app);
	const user = auth.currentUser ?? (await signInAnonymously(auth)).user;

	const batch = writeBatch(db);
	const letter = doc(letters(slug));
	batch.set(letter, { author, content, createdAt: serverTimestamp() });
	batch.set(doc(db, "lastComment", user.uid), { at: serverTimestamp(), comment: letter.path });
	await batch.commit();
}
