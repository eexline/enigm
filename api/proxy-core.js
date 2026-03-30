export async function proxyToFastapi(req, res, endpoint) {
    res.setHeader("Access-Control-Allow-Origin", "*");
    res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type");

    if (req.method === "OPTIONS") {
        return res.status(204).end();
    }

    if (req.method !== "POST") {
        return res.status(405).json({ error: "Method not allowed" });
    }

    const backend = String(process.env.BACKEND_URL || "").replace(/\/+$/, "");
    if (!backend) {
        return res.status(500).json({ ok: false, error: "BACKEND_URL not set on Vercel" });
    }

    const target = `${backend}/miniapp/signals/${endpoint}`;

    let body;
    if (typeof req.body === "string") {
        body = req.body;
    } else if (req.body && typeof req.body === "object") {
        body = JSON.stringify(req.body);
    } else {
        body = "{}";
    }

    let upstream;
    try {
        upstream = await fetch(target, {
            method: "POST",
            headers: {
                "Content-Type": req.headers["content-type"] || "application/json",
            },
            body,
        });
    } catch (e) {
        return res.status(502).json({
            ok: false,
            error: "upstream_unreachable",
            message: String(e && e.message ? e.message : e),
        });
    }

    const text = await upstream.text();
    const ct = upstream.headers.get("content-type") || "application/json";
    res.status(upstream.status);
    res.setHeader("Content-Type", ct);
    return res.send(text);
}
