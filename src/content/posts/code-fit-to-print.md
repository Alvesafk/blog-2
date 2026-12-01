---
title: "Code fit to print"
description: "It's been a while since my last post, i've been really busy with a lot of things in my life, but finally, i rebuilt and redeployed my blog."
tags: ["Programming", "Life"]
createdAt: "Dec 1 2026"
---

It's been a while since my last post, i've been really busy with a lot of things in my life, but finally, i rebuilt and redeployed my _blog_.

## The Blog

And this is it, **Alves's Blog** version 2... not really, one of the reasons on why it took me so long to deploy this new blog is because i went through a lot of iterations on how to build this blog. Just a bit of context on the old blog, it was one of my first projects ever, back when i was still beginning my web dev path, i knew only **Python**, **HTML**, **CSS** and very little **JavaScript**, so when thinking on how i would do it i settled on a very simple framework where i could use all that i knew (which was very little), so i used the _[Django](https://djangoproject.com)_ framework, it's a very nice one but very opinionated, my code back then wasn't the best (not saying that it is today) so the whole blog was a bizarre monolith where the backend and frontend were intertwinned, you need to begin somewhere.

## The Loss

The blog was deployed on a _always-free_ **Oracle** VPS, still is, the only problem is, when formatting my computer i... lost the SSH key...

At this time i was learning _[Go](https://go.dev)_ and i was feeling the need to remake the blog using it, so, i jumped into it... what a mistake... i made from scratch the backend of this blog at least 4 times, using different technologies, frameworks and every time i would have a better codebase, but never felt good with it. The frontend went through a lot of different versions aswell, the first iteration was using _React Router_, then *Svelte, then i ditched the frontend frameworks and decided to use _HTMX_, and again, nothing was good enough for me... until...

## The Birth

This blog is made with the _[Astro](https://astro.build)_ framework, it's a content driven framework, it uses minimal _JS_, the bundle is <small>small</small> so it's very performant, the posts are just _Markdown_ files that are built into pages during deploy, and with it i have **0 lines of backend**. For the comments im using _Firebase_ because... it's simple! And that's something i learned recently that the simpler, the better, specially when we are in the beginning of our learning journey we have the tendency of making things harder then they have to be, learning that i decided to do a simple frontend using the most simple and easy to use software ever, like _Vercel_ and _Firebase_.

I'm happy with how the blog is looking, and i will still work more in it, i still have a lot of ideas on what to build in it, and a lot of post ideas that i postponed because i didn't had my blog anymore, well, now i do, and i will use it a lot.

See you in the _Web of Lies_,

Sincerely, Alvesafk.
