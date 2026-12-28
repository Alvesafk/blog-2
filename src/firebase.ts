import { initializeApp } from "firebase/app";

// Public web config, access is enforced by firestore.rules.
export const app = initializeApp({
	apiKey: "AIzaSyDlxfnPOOv1VkPnWviWYPo40PWRMJhLpjA",
	authDomain: "blog-alvesafk.firebaseapp.com",
	projectId: "blog-alvesafk",
	storageBucket: "blog-alvesafk.firebasestorage.app",
	messagingSenderId: "234809004964",
	appId: "1:234809004964:web:873941d90ec0bea3fc6731",
});

// Public site key, only valid on the production domain.
export const RECAPTCHA_KEY = "6LeFGlMuAAAAAGJCIYJ29oYeTOqJUE3XO1z4eK3j";
