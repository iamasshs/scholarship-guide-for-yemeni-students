// =====================================================
//  Netlify Function: /api/chat
//  Passes chat questions from the website to the Cloudflare Worker.
//  Why: workers.dev is blocked on some Yemeni networks, but netlify.app works.
//  The browser talks to netlify.app only; Netlify's servers talk to the Worker.
//  The OpenAI key and the daily limits stay in the Worker.
// =====================================================

const WORKER_URL = "https://aldhalei-ai.iamasshs.workers.dev";
const MAX_BODY_CHARS = 2000;
const TIMEOUT_MS = 25000;

function json(data, status) {
    return new Response(JSON.stringify(data), {
        status,
        headers: {
            "Content-Type": "application/json; charset=utf-8",
            "Cache-Control": "no-store"
        }
    });
}

export default async (req, context) => {
    if (req.method !== "POST") {
        return json({ error: "method_not_allowed" }, 405);
    }

    const secret = Netlify.env.get("CHAT_PROXY_SECRET");

    if (!secret) {
        console.error("CHAT_PROXY_SECRET is not set in Netlify");
        return json({ error: "ai_unavailable" }, 500);
    }

    const body = await req.text();

    if (body.length > MAX_BODY_CHARS) {
        return json({ error: "too_long" }, 400);
    }

    try {
        const res = await fetch(WORKER_URL, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "X-Proxy-Secret": secret,
                // The real visitor IP, so the per-network limit still works
                "X-Client-IP": context.ip || ""
            },
            body,
            signal: AbortSignal.timeout(TIMEOUT_MS)
        });

        const text = await res.text();

        return new Response(text, {
            status: res.status,
            headers: {
                "Content-Type": "application/json; charset=utf-8",
                "Cache-Control": "no-store"
            }
        });

    } catch (error) {
        console.error("Worker request failed:", error);
        return json({ error: "ai_unavailable" }, 502);
    }
};

export const config = {
    path: "/api/chat"
};
