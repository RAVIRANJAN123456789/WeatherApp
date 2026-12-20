# SKYCRED · Weather

> Check the sky’s credit score before you step out.

**Live:** https://skycred-weather-five.vercel.app

A single-page, CRED-styled weather lookup. Type a city — or tap one of ten popular
ones — and get the current conditions on a dark “credit card”, complete with a
one-line, plain-language weather verdict.

**Stack:** static HTML/CSS/JS · one Vercel serverless function · WeatherAPI.com

---

## What it does

- **One card, one answer.** Current temperature, condition, feels-like, local time
  in the city’s own timezone, plus humidity, wind and UV.
- **The mood pill.** A client-side rule engine turns raw numbers into a human
  verdict (“Blissful & Breezy”, “Sticky Situation”, …) so nobody has to interpret
  humidity percentages.
- **Ten popular cities** as one-tap chips: Mumbai, Delhi, Bengaluru, Hyderabad,
  Chennai, Kolkata, Pune, Ahmedabad, New York, London. Mumbai loads by default.
- **The raw data, on demand.** A Formatted / Raw JSON panel below the card with a
  one-click Copy button — useful for developers and students learning APIs.
- **Four honest states.** Loading, success, API error (the API’s own message) and
  network error. No dead spinners, no fake data.

## Weather mood rules

**getMood(tempC, humidity, windKph)** checks these top to bottom and returns the
first match. It uses the **unrounded** temp_c, so a card reading 36°C (from
35.6°C) can still say “Warm & Sunny” rather than “Scorching Mode”.

| # | Rule | Mood | Advice |
|---|------|------|--------|
| 1 | temp ≥ 36°C | 🔥 Scorching Mode | Blazing hot — hydrate and stay indoors. |
| 2 | temp ≤ 8°C | 🥶 Freeze Frame | Bone-chilling cold — bundle up tight. |
| 3 | 20–28°C, humidity < 60%, wind < 15 kph | 😎 Blissful & Breezy | Textbook perfect weather — go outside. |
| 4 | humidity ≥ 80% | 💦 Sticky Situation | Heavy, humid air — expect some sweat. |
| 5 | wind ≥ 30 kph | 🌪️ Wild & Windy | Strong gusts — hold onto your hat. |
| 6 | temp > 28°C | ☀️ Warm & Sunny | Pleasant warmth, light layers work. |
| 7 | temp < 20°C | 🧥 Cool & Crisp | A light jacket will serve you well. |
| 8 | anything else | 🙂 Mild Mood | Nothing extreme — a balanced day ahead. |

## Project structure

    .
    ├── index.html        # the whole app: markup, styles and client logic
    ├── api/
    │   └── weather.js    # GET /api/weather?q=<city> → WeatherAPI current.json
    ├── vercel.json       # clean URLs, no-store on the API, basic security headers
    ├── package.json
    ├── .env.example      # WEATHERAPI_KEY placeholder
    └── .env              # your real key (git-ignored)

No framework, no bundler, no build step. index.html is served as-is.

## Local development

    npm i -g vercel        # one-time
    cp .env.example .env   # then paste your WeatherAPI key
    vercel dev             # http://localhost:3000

**vercel dev** serves the static page and runs **api/weather.js** locally, reading
**WEATHERAPI_KEY** from .env.

> Opening index.html straight from disk will not work — the page calls
> /api/weather, which only exists when the app is served by Vercel.

## Environment

| Variable | Required | Description |
|---|---|---|
| WEATHERAPI_KEY | yes | Free key from weatherapi.com. Free plan: 100,000 calls/month. |

Set it on Vercel under **Project → Settings → Environment Variables** (all
environments), or:

    vercel env add WEATHERAPI_KEY production

## API

The browser makes exactly one kind of request:

    GET /api/weather?q=Mumbai

The function forwards to:

    GET https://api.weatherapi.com/v1/current.json?key=<WEATHERAPI_KEY>&q=Mumbai

and returns the upstream body and status unchanged, so the client can surface
WeatherAPI’s own error text (for example “No matching location found.”).

**q** accepts everything WeatherAPI does: city names, lat,lon, US zip codes,
UK/Canada postcodes, iata:DXB, metar:EGLL, auto:ip, and so on. Responses are
never cached.

### One deliberate difference from the original build

The original page called WeatherAPI **directly from the browser** with the key
hardcoded in the inline script, which meant anyone could read it and spend the
quota. This rebuild keeps the same single-page, no-build architecture but puts
the key in a Vercel environment variable behind api/weather.js. The client still
makes one call per search, still gets the raw API payload, and still shows the
API’s own error messages — the key just isn’t public anymore.

## Deploying

    vercel --prod

Or connect the GitHub repository to Vercel: every push to **main** redeploys.

## Attribution

Weather data by [WeatherAPI.com](https://www.weatherapi.com/). Not a real credit
score, just vibes.
