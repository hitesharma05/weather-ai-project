const cityInput = document.getElementById("cityInput");
const searchBtn = document.getElementById("searchBtn");
const weatherBox = document.getElementById("weatherBox");

async function getHybridWeather(city) {
  if (!city) return;
  weatherBox.innerHTML = `<div class="loading">Loading weather...</div>`;

  try {
    // 1️⃣ Fetch real weather from OpenWeatherMap
    const weatherRes = await fetch(
      `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${OPENWEATHER_API_KEY}&units=metric`
    );

    if (!weatherRes.ok) throw new Error("City not found");

    const data = await weatherRes.json();
    const temp = Math.round(data.main.temp);
    const desc = data.weather[0].description;
    const humidity = data.main.humidity;
    const wind = data.wind.speed;

    // 2️⃣ Ask AI for a friendly description
    const aiRes = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${OPENROUTER_API_KEY}`
      },
      body: JSON.stringify({
        model: "gpt-4o-mini",
        messages: [
          {
            role: "system",
            content: "You are a helpful weather assistant. Give a friendly description based on real weather data."
          },
          {
            role: "user",
            content: `City: ${city}, Temperature: ${temp}°C, Weather: ${desc}, Humidity: ${humidity}%, Wind: ${wind} m/s. Please write a short friendly message about this weather.`
          }
        ],
        temperature: 0.7
      })
    });

    const aiData = await aiRes.json();
    const aiMessage = aiData.choices?.[0]?.message?.content || "";

    // 3️⃣ Show real data + AI message
    weatherBox.innerHTML = `
      <h2>${city}</h2>
      <p>🌡️ Temp: ${temp}°C</p>
      <p>🌦️ Weather: ${desc}</p>
      <p>💧 Humidity: ${humidity}%</p>
      <p>💨 Wind: ${wind} m/s</p>
      <p class="ai-response">🤖 AI says: ${aiMessage}</p>
    `;
  } catch (err) {
    weatherBox.innerHTML = `<p class="error">${err.message}</p>`;
  }
}

searchBtn.addEventListener("click", () => {
  const city = cityInput.value.trim();
  if (city) getHybridWeather(city);
});

cityInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") searchBtn.click();
});
