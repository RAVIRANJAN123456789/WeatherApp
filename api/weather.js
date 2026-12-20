/**
 * GET /api/weather?q=<city>
 *
 * Thin server-side proxy for WeatherAPI.com's current.json endpoint.
 * The API key lives in the WEATHERAPI_KEY environment variable so it never
 * reaches the browser or the public repository.
 *
 * The upstream response body (including WeatherAPI's own error object and
 * status code) is passed through unchanged, which keeps the client's error
 * messages identical to the ones the API itself returns.
 */

const UPSTREAM = "https://api.weatherapi.com/v1/current.json";

module.exports = async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store, max-age=0");
  res.setHeader("Content-Type", "application/json; charset=utf-8");

  if (req.method !== "GET" && req.method !== "HEAD") {
    res.setHeader("Allow", "GET, HEAD");
    return res.status(405).json({ error: { code: 405, message: "Method not allowed." } });
  }

  const raw = req.query && req.query.q;
  const q = String(Array.isArray(raw) ? raw[0] : raw || "").trim();

  if (!q || q.length > 120) {
    return res.status(400).json({ error: { code: 1003, message: "No matching location found." } });
  }

  const key = process.env.WEATHERAPI_KEY;
  if (!key) {
    return res.status(500).json({
      error: { code: 500, message: "Weather service is not configured (missing WEATHERAPI_KEY)." },
    });
  }

  try {
    const url = UPSTREAM + "?key=" + encodeURIComponent(key) + "&q=" + encodeURIComponent(q);
    const upstream = await fetch(url, { headers: { Accept: "application/json" } });
    const body = await upstream.text();
    res.status(upstream.status).send(body);
  } catch (err) {
    res.status(502).json({
      error: { code: 1006, message: "Network error — could not reach the weather service." },
    });
  }
};
