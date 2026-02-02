const $ = id => document.getElementById(id)
const statusEl = $('status')
const weatherEl = $('weather')
const placeEl = $('place')
const tempEl = $('temp')
const descEl = $('desc')
const windEl = $('wind')
const timeEl = $('time')
const tzEl = $('tz')
const iconEl = $('icon')

const searchInput = $('search')
const searchBtn = $('searchBtn')
const locBtn = $('locBtn')

searchBtn.addEventListener('click', () => {
  const q = searchInput.value.trim()
  if (!q) return setStatus('Type a place to search')
  geocodeAndFetch(q)
})

locBtn.addEventListener('click', () => {
  if (!navigator.geolocation) return setStatus('Geolocation not supported')
  setStatus('Getting current location...')
  navigator.geolocation.getCurrentPosition(pos => {
    const { latitude, longitude } = pos.coords
    fetchWeather(latitude, longitude, 'Current location')
  }, err => setStatus('Permission denied or unavailable'))
})

function setStatus(msg){statusEl.textContent = msg}

async function geocodeAndFetch(query){
  try{
    setStatus('Looking up location...')
    const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(query)}&count=1`
    const r = await fetch(url)
    if(!r.ok) throw new Error('Geocoding failed')
    const data = await r.json()
    if(!data.results || data.results.length===0) return setStatus('Location not found')
    const place = data.results[0]
    fetchWeather(place.latitude, place.longitude, `${place.name}${place.country ? ', '+place.country : ''}`)
  }catch(e){
    setStatus('Error during geocoding')
  }
}

async function fetchWeather(lat, lon, label){
  try{
    setStatus('Fetching weather...')
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current_weather=true&timezone=auto`
    const r = await fetch(url)
    if(!r.ok) throw new Error('Weather fetch failed')
    const data = await r.json()
    if(!data.current_weather) return setStatus('No current weather available')
    renderWeather(data, label)
    setStatus('')
  }catch(e){
    console.error(e)
    setStatus('Failed to fetch weather')
  }
}

function renderWeather(apiData, label){
  const cw = apiData.current_weather
  const timezone = apiData.timezone || 'UTC'
  placeEl.textContent = label
  tempEl.textContent = `${cw.temperature}°C`
  descEl.textContent = weatherCodeToText(cw.weathercode)
  windEl.textContent = `${cw.windspeed} m/s (${cw.winddirection}°)`
  timeEl.textContent = cw.time
  tzEl.textContent = timezone
  iconEl.textContent = weatherCodeToEmoji(cw.weathercode)
  weatherEl.classList.remove('hidden')
}

function weatherCodeToText(code){
  const map = {
    0: 'Clear sky',
    1: 'Mainly clear',
    2: 'Partly cloudy',
    3: 'Overcast',
    45: 'Fog',
    48: 'Depositing rime fog',
    51: 'Light drizzle',
    53: 'Moderate drizzle',
    55: 'Dense drizzle',
    56: 'Freezing drizzle',
    57: 'Dense freezing drizzle',
    61: 'Slight rain',
    63: 'Moderate rain',
    65: 'Heavy rain',
    66: 'Freezing rain',
    67: 'Heavy freezing rain',
    71: 'Slight snow',
    73: 'Moderate snow',
    75: 'Heavy snow',
    77: 'Snow grains',
    80: 'Rain showers',
    81: 'Moderate rain showers',
    82: 'Violent rain showers',
    85: 'Slight snow showers',
    86: 'Heavy snow showers',
    95: 'Thunderstorm',
    96: 'Thunderstorm with slight hail',
    99: 'Thunderstorm with heavy hail'
  }
  return map[code] || 'Unknown'
}

function weatherCodeToEmoji(code){
  if(code===0) return '☀️'
  if(code===1||code===2) return '🌤️'
  if(code===3) return '☁️'
  if([45,48].includes(code)) return '🌫️'
  if([51,53,55,56,57,61,63,65,66,67,80,81,82].includes(code)) return '🌧️'
  if([71,73,75,77,85,86].includes(code)) return '❄️'
  if([95,96,99].includes(code)) return '⛈️'
  return '🌡️'
}

// optional: trigger a default search for a common city
fetchWeather(51.5074, -0.1278, 'London (example)')
setStatus('Showing example data for London — search or use location')