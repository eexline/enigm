import { proxyToFastapi } from "./proxy-core.js";

export default async function handler(req, res) {
    return proxyToFastapi(req, res, "consume");
}
