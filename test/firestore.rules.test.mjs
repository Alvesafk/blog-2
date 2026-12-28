import { readFileSync } from "node:fs";
import { after, before, beforeEach, test } from "node:test";
import { setTimeout as sleep } from "node:timers/promises";

import {
	assertFails,
	assertSucceeds,
	initializeTestEnvironment,
} from "@firebase/rules-unit-testing";
import {
	collection,
	doc,
	getDocs,
	limit,
	query,
	serverTimestamp,
	setDoc,
	setLogLevel,
	updateDoc,
	writeBatch,
} from "firebase/firestore";

setLogLevel("silent");

let env;

before(async () => {
	env = await initializeTestEnvironment({
		projectId: "blog-alvesafk-test",
		firestore: { rules: readFileSync("firestore.rules", "utf8") },
	});
});

after(() => env.cleanup());
beforeEach(() => env.clearFirestore());

const comments = (db) => collection(db, "posts", "my-post", "comments");

function letter(db, uid, data = {}) {
	const batch = writeBatch(db);
	const ref = doc(comments(db));
	batch.set(ref, {
		author: "Ana",
		content: "Nice post",
		createdAt: serverTimestamp(),
		...data,
	});
	batch.set(doc(db, "lastComment", uid), { at: serverTimestamp(), comment: ref.path });
	return batch.commit();
}

test("anyone can list comments with a limit", async () => {
	const db = env.unauthenticatedContext().firestore();
	await assertSucceeds(getDocs(query(comments(db), limit(100))));
});

test("listing without a limit is denied", async () => {
	const db = env.unauthenticatedContext().firestore();
	await assertFails(getDocs(comments(db)));
});

test("signed-out users cannot comment", async () => {
	const db = env.unauthenticatedContext().firestore();
	await assertFails(letter(db, "nobody"));
});

test("a valid letter is accepted", async () => {
	const db = env.authenticatedContext("u1").firestore();
	await assertSucceeds(letter(db, "u1"));
});

test("a comment without the stamp is denied", async () => {
	const db = env.authenticatedContext("u1").firestore();
	await assertFails(
		setDoc(doc(comments(db)), {
			author: "Ana",
			content: "Hi",
			createdAt: serverTimestamp(),
		}),
	);
});

test("invalid fields are denied", async () => {
	const db = env.authenticatedContext("u1").firestore();
	await assertFails(letter(db, "u1", { author: "" }));
	await assertFails(letter(db, "u1", { author: "x".repeat(41) }));
	await assertFails(letter(db, "u1", { content: "x".repeat(1001) }));
	await assertFails(letter(db, "u1", { uid: "u1" }));
	await assertFails(letter(db, "u1", { extra: true }));
	await assertFails(letter(db, "u1", { createdAt: new Date(0) }));
});

test("the name of the blog owner is reserved", async () => {
	const db = env.authenticatedContext("u1").firestore();
	for (const author of ["Alvesafk", "ALVESAFK", " alves afk ", "Alvesafk.", "Alves\u200bafk"]) {
		await assertFails(letter(db, "u1", { author }));
	}
	await assertSucceeds(letter(db, "u1", { author: "Alves" }));
});

test("one stamp cannot cover two letters", async () => {
	const db = env.authenticatedContext("u1").firestore();
	const data = { author: "Ana", content: "Hi", createdAt: serverTimestamp() };
	const first = doc(comments(db));
	const sameIdElsewhere = doc(db, "posts", "other-post", "comments", first.id);

	for (const second of [doc(comments(db)), sameIdElsewhere]) {
		const batch = writeBatch(db);
		batch.set(first, data);
		batch.set(second, data);
		batch.set(doc(db, "lastComment", "u1"), { at: serverTimestamp(), comment: first.path });
		await assertFails(batch.commit());
	}
});

test("restamping inside a batch does not allow a second letter", async () => {
	const db = env.authenticatedContext("u1").firestore();
	const batch = writeBatch(db);
	for (const ref of [doc(comments(db)), doc(comments(db))]) {
		batch.set(ref, { author: "Ana", content: "Hi", createdAt: serverTimestamp() });
		batch.set(doc(db, "lastComment", "u1"), { at: serverTimestamp(), comment: ref.path });
	}
	await assertFails(batch.commit());
});

test("comments cannot be edited", async () => {
	const db = env.authenticatedContext("u1").firestore();
	await letter(db, "u1");
	const [first] = (await getDocs(query(comments(db), limit(1)))).docs;
	await assertFails(updateDoc(first.ref, { content: "edited" }));
});

test("a second letter within 30 seconds is denied, then allowed", { timeout: 60_000 }, async () => {
	const db = env.authenticatedContext("u1").firestore();
	await assertSucceeds(letter(db, "u1"));
	await assertFails(letter(db, "u1"));
	await sleep(31_000);
	await assertSucceeds(letter(db, "u1"));
});
