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
	batch.set(doc(comments(db)), {
		author: "Ana",
		content: "Nice post",
		uid,
		createdAt: serverTimestamp(),
		...data,
	});
	batch.set(doc(db, "lastComment", uid), { at: serverTimestamp() });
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
			uid: "u1",
			createdAt: serverTimestamp(),
		}),
	);
});

test("invalid fields are denied", async () => {
	const db = env.authenticatedContext("u1").firestore();
	await assertFails(letter(db, "u1", { author: "" }));
	await assertFails(letter(db, "u1", { author: "x".repeat(41) }));
	await assertFails(letter(db, "u1", { content: "x".repeat(1001) }));
	await assertFails(letter(db, "u1", { uid: "someone-else" }));
	await assertFails(letter(db, "u1", { extra: true }));
	await assertFails(letter(db, "u1", { createdAt: new Date(0) }));
});

test("one stamp cannot cover two letters", async () => {
	const db = env.authenticatedContext("u1").firestore();
	const batch = writeBatch(db);
	const data = { author: "Ana", content: "Hi", uid: "u1", createdAt: serverTimestamp() };
	batch.set(doc(comments(db)), data);
	batch.set(doc(comments(db)), data);
	batch.set(doc(db, "lastComment", "u1"), { at: serverTimestamp() });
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
