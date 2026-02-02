Weather demo using Open-Meteo (no API key required)

Files:
- index.html
- style.css
- script.js

How it works:
- The page can use your browser geolocation (requires HTTPS or localhost) or you can type a place name.
- Place names are resolved via Open-Meteo Geocoding API.
- Weather data is fetched from Open-Meteo `current_weather` endpoint.

To run locally:
- Easiest: serve with a simple HTTP server to enable geolocation and avoid mixed-content issues.

Python 3 (from project folder):

```bash
python -m http.server 8000
```

Then open http://localhost:8000 in your browser.

Notes:
- No API key required.
- Geolocation only works on secure contexts (https) or localhost.
- You can change units or add more fields by modifying `script.js` and the Open-Meteo query parameters.