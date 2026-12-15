# Yemeni Students' Scholarship Guide 🎓

**A free, step-by-step guide that helps Yemeni high-school students apply for fully funded scholarships around the world by themselves, plus a website with an AI assistant built around it.**

🌐 **Live website:** https://scholarship-guide-for-yemeni-students.netlify.app/

> The website works on Yemeni mobile and Wi-Fi networks. A mirror is also available at
> [iamasshs.github.io/scholarship-guide-for-yemeni-students](https://iamasshs.github.io/scholarship-guide-for-yemeni-students/) for visitors outside Yemen.

---

## The problem

Many Yemeni students wait for government scholarships and don't know that many countries offer scholarships to international students directly.
Those who do apply often get rejected because their files are incomplete, or they pay offices to apply on their behalf.

Between 2021 and 2022 I applied to around **40 scholarships in more than 17 countries**, was accepted at Najran University (Saudi Arabia), and then helped students from different governorates apply.
I saw the same mistakes again and again, so I turned that experience into a guide.

## The guide

A 15-page Arabic PDF, written in a simple, friendly style, covering three stages:

| Stage | What it covers |
|---|---|
| **1. Before applying** | Every document scholarships usually ask for, and how to prepare, translate and certify each one in Yemen: passport, certificates, recommendations, good-conduct certificate, motivation letter, medical exam, TOEFL/IELTS, courses, CV, and how to organize your files digitally |
| **2. While applying** | Where to find trustworthy scholarship sources, choosing specialties, applying early, a professional email, and common mistakes that lead to rejection |
| **3. After applying** | Interviews, declining offers politely, preparing to travel, and making the most of university life abroad |

📥 [Download the guide (PDF)](https://scholarship-guide-for-yemeni-students.netlify.app/files/scholarship-guide-for-yemeni-students.pdf)

## The website

The website gives the guide a home and helps students get more out of it:

- **Download the guide** as a light PDF (1.3 MB, reduced from 5.4 MB without any visual change) to save mobile data.
- **"I benefited from this guide" button:** the student picks their governorate. No login, and no personal data is collected.
- **Bilingual dashboard (Arabic/English)** that shows how many students benefited in each governorate, with the student's own governorate highlighted.
- **"Al-Dhalei AI" assistant** that answers questions about the guide (see below).
- **Responsive design** for phones, tablets and computers, in right-to-left Arabic.

## The AI assistant ("Al-Dhalei AI")

Students ask the same questions again and again ("How many recommendations do I need?", "What TOEFL score is required?").
The assistant answers them instantly, around the clock, **only from the guide's content**.

**How it works**

```
Student's browser ──► Netlify Function (/api/chat) ──► Cloudflare Worker ──► OpenAI API
                        same website domain           holds the API key
                                                       enforces the limits
```

**Design decisions**

- **The API key is never in the website code.** It is stored as an encrypted secret in Cloudflare.
- **Grounded answers:** the model receives a condensed knowledge base of the guide, is told to answer only from it, and to say "this is not in the guide" otherwise. It never invents scholarships, dates or links.
- **Every answer ends with a 📖 reference** (topic, point and page), so the student goes back and reads the guide itself.
- **Low and predictable cost:** short answers, a small model, 3 questions per student per day, a per-network cap, a global daily cap, and a monthly spending limit on the OpenAI account.
- **After the last question,** a card shows when the questions renew, my contact accounts, and a button to share the guide with a friend on WhatsApp.

## Making it work in Yemen

When a friend in Yemen tested the first version, the site did not open on local networks: `github.io` timed out and `workers.dev` was blocked at the DNS level.
I fixed this step by step:

1. Built a small **diagnostic page** to test each external service from a Yemeni network.
2. **Self-hosted** the fonts, icons, chart library and the Firebase SDK, so the page doesn't depend on third-party CDNs.
3. Deployed the same repository to **Netlify**, which loads in Yemen.
4. Routed the AI chat through a **Netlify Function**, so the browser only talks to the website's own domain.

## Skills I gained

**Writing the guide**
- Turning personal experience into a structured, practical guide for a specific audience.
- Writing in clear, friendly Arabic for high-school students.
- Researching scholarship requirements and organizing them into stages and checklists.

**Building the website**
- HTML, CSS and JavaScript (ES modules), responsive and right-to-left layouts.
- Firebase Firestore, and writing **security rules** that only allow valid updates.
- **AI integration:** prompt design, grounding a model in a knowledge base, and controlling cost and abuse.
- **Serverless backends:** Cloudflare Workers (KV storage, secrets) and Netlify Functions.
- Data visualization with Chart.js, and a bilingual interface.
- **Debugging real networks:** diagnosing blocked domains and choosing hosting that works for the users.
- Web performance (image and PDF compression, self-hosted assets), accessibility and privacy by design.
- Git and GitHub: clear commits and deploying to more than one host.

## Tech stack

| Part | Technology |
|---|---|
| Frontend | HTML, CSS, JavaScript |
| Hosting | Netlify (main), GitHub Pages and Cloudflare (mirrors) |
| Database | Firebase Firestore |
| AI | OpenAI API via a Cloudflare Worker and a Netlify Function |
| Charts | Chart.js |

## Project structure

```
├── index.html, style.css, script.js     Main page and the benefit button
├── chat.js, chat.css                    AI assistant interface
├── firebase.js, governorates.js         Shared Firebase setup and governorates list
├── dashboard/                           Bilingual statistics dashboard
├── netlify/functions/chat.mjs           Netlify Function that relays chat requests
├── files/                               The guide (PDF)
├── fonts/, vendor/, images/             Self-hosted fonts, libraries and images
└── wrangler.jsonc, .assetsignore        Cloudflare static-site configuration
```

## Privacy

- No accounts and no login.
- The benefit button stores only the governorate, as an aggregate count.
- The assistant uses an anonymous random ID in the browser to count daily questions. Questions are not saved by the website.

## Credits

- Icons: [Font Awesome Free](https://fontawesome.com) (CC BY 4.0)
- Fonts: Cairo and Poppins (SIL Open Font License)
- Libraries: [Chart.js](https://www.chartjs.org) (MIT) and [Firebase JS SDK](https://github.com/firebase/firebase-js-sdk) (Apache 2.0)

## Contact

If you read the guide and still have a question, feel free to reach out:

[Instagram](https://www.instagram.com/iamasshs/) · [X](https://x.com/IamASShS) · [LinkedIn](https://www.linkedin.com/in/iamasshs) · [Facebook](https://www.facebook.com/IamASShS/) · asshaieas@gmail.com

---

© 2026 Abdulbaset bin Saleh Al-Dhalei. All rights reserved for the guide's content.
If the guide helped you, please share it with a friend who is still in high school. 🤍
