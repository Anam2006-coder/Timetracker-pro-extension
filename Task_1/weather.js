// Using Open-Meteo API - No API key required!
// Free weather API: https://open-meteo.com/

async function getCoordinates(city) {
    // Try multiple geocoding approaches for better coverage
    const searches = [
        // Primary search with more results
        `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=5&language=en&format=json`,
        // Alternative: try with different encoding
        `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city.toLowerCase())}&count=5&language=en&format=json`
    ];
    
    for (let searchUrl of searches) {
        try {
            const response = await fetch(searchUrl);
            if (!response.ok) continue;
            
            const data = await response.json();
            if (data.results && data.results.length > 0) {
                // Prefer exact matches or major cities
                const result = data.results.find(r => 
                    r.name.toLowerCase() === city.toLowerCase() ||
                    r.feature_code === 'PPLC' || // Capital city
                    r.feature_code === 'PPL' ||  // Populated place
                    r.population > 100000
                ) || data.results[0];
                
                return {
                    lat: result.latitude,
                    lon: result.longitude,
                    name: result.name,
                    country: result.country || result.country_code,
                    admin1: result.admin1 || ''
                };
            }
        } catch (error) {
            console.log('Search attempt failed:', error);
            continue;
        }
    }
    
    // Fallback: Try Nominatim (OpenStreetMap) geocoding
    try {
        const nominatimUrl = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(city)}&format=json&limit=1&addressdetails=1`;
        const response = await fetch(nominatimUrl);
        
        if (response.ok) {
            const data = await response.json();
            if (data && data.length > 0) {
                const result = data[0];
                return {
                    lat: parseFloat(result.lat),
                    lon: parseFloat(result.lon),
                    name: result.address?.city || result.address?.town || result.address?.village || result.display_name.split(',')[0],
                    country: result.address?.country || 'Unknown',
                    admin1: result.address?.state || result.address?.region || ''
                };
            }
        }
    } catch (error) {
        console.log('Nominatim fallback failed:', error);
    }
    
    throw new Error('Location not found. Try being more specific (e.g., "New York, NY" or "London, UK")');
}

async function getWeather() {
    const city = document.getElementById("cityInput").value;
    const resultDiv = document.getElementById("weatherResult");

    if (city === "") {
        resultDiv.innerHTML = "<p>Please enter a city name.</p>";
        return;
    }

    resultDiv.innerHTML = "<p>Loading weather data...</p>";

    try {
        // First get coordinates for the city
        const location = await getCoordinates(city);
        
        // Then get weather data using coordinates
        const weatherUrl = `https://api.open-meteo.com/v1/forecast?latitude=${location.lat}&longitude=${location.lon}&current=temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code&timezone=auto`;
        
        const weatherResponse = await fetch(weatherUrl);
        if (!weatherResponse.ok) {
            throw new Error('Failed to fetch weather data');
        }
        
        const weatherData = await weatherResponse.json();
        const current = weatherData.current;
        
        // Convert weather code to description
        const weatherDescription = getWeatherDescription(current.weather_code);
        
        resultDiv.innerHTML = `
            <p><strong>Location:</strong> ${location.name}${location.admin1 ? ', ' + location.admin1 : ''}, ${location.country}</p>
            <p><strong>Temperature:</strong> ${current.temperature_2m}°C</p>
            <p><strong>Weather:</strong> ${weatherDescription}</p>
            <p><strong>Humidity:</strong> ${current.relative_humidity_2m}%</p>
            <p><strong>Wind Speed:</strong> ${current.wind_speed_10m} km/h</p>
        `;
        
    } catch (error) {
        console.error('Weather Error:', error);
        if (error.message.includes('City not found')) {
            resultDiv.innerHTML = "<p>City not found. Please check the spelling and try again.</p>";
        } else {
            resultDiv.innerHTML = `<p>Error: ${error.message}</p>`;
        }
    }
}

function getWeatherDescription(code) {
    const weatherCodes = {
        0: 'Clear sky',
        1: 'Mainly clear',
        2: 'Partly cloudy',
        3: 'Overcast',
        45: 'Fog',
        48: 'Depositing rime fog',
        51: 'Light drizzle',
        53: 'Moderate drizzle',
        55: 'Dense drizzle',
        61: 'Slight rain',
        63: 'Moderate rain',
        65: 'Heavy rain',
        71: 'Slight snow fall',
        73: 'Moderate snow fall',
        75: 'Heavy snow fall',
        80: 'Slight rain showers',
        81: 'Moderate rain showers',
        82: 'Violent rain showers',
        95: 'Thunderstorm',
        96: 'Thunderstorm with slight hail',
        99: 'Thunderstorm with heavy hail'
    };
    
    return weatherCodes[code] || 'Unknown weather condition';
}
