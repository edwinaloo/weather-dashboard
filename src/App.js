import React, { useState, useEffect } from "react";
import "./custom.css";

function App() {
  const [city, setCity] = useState("");
  const [weather, setWeather] = useState(null);
  const [forecast, setForecast] = useState([]);
  const API_KEY = "c9de1c9466120598789a62c8bb97570e";

  const fetchWeather = async (cityName) => {
    try {
      const res = await fetch(
        `https://api.openweathermap.org/data/2.5/weather?q=${cityName}&units=metric&appid=${API_KEY}`
      );
      const data = await res.json();
      if (data.cod === 200) {
        setWeather(data);
        fetchForecast(cityName);
      } else {
        setWeather(null);
        alert("City not found");
      }
    } catch (error) {
      console.error(error);
    }
  };

  const fetchForecast = async (cityName) => {
    try {
      const res = await fetch(
        `https://api.openweathermap.org/data/2.5/forecast?q=${cityName}&units=metric&appid=${API_KEY}`
      );
      const data = await res.json();
      if (data.cod === "200") {
        const daily = data.list.filter((item) =>
          item.dt_txt.includes("12:00:00")
        );
        setForecast(daily.slice(0, 3));
      }
    } catch (error) {
      console.error(error);
    }
  };

  const fetchWeatherByLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(async (pos) => {
        const { latitude, longitude } = pos.coords;
        try {
          const res = await fetch(
            `https://api.openweathermap.org/data/2.5/weather?lat=${latitude}&lon=${longitude}&units=metric&appid=${API_KEY}`
          );
          const data = await res.json();
          setWeather(data);
          fetchForecast(data.name);
        } catch (error) {
          console.error(error);
        }
      });
    }
  };

  useEffect(() => {
    fetchWeatherByLocation();
  }, []);

  const getIcon = (condition) => {
    if (condition.includes("cloud")) return "☁️";
    if (condition.includes("rain")) return "🌧️";
    if (condition.includes("clear")) return "☀️";
    if (condition.includes("snow")) return "❄️";
    return "🌤️";
  };

  return (
    <div className="weather-container">
      <h1 className="title">🌤 Weather Dashboard</h1>

      {/* Search */}
      <div className="flex w-full max-w-md mb-4 mx-auto">
        <input
          type="text"
          placeholder="Enter city..."
          value={city}
          onChange={(e) => setCity(e.target.value)}
          className="flex-1 p-3 rounded-l-xl text-black outline-none"
        />
        <button
          onClick={() => fetchWeather(city)}
          className="bg-yellow-400 hover:bg-yellow-500 text-black px-4 rounded-r-xl transition"
        >
          Search
        </button>
      </div>

      {/* Current Weather */}
      {weather && (
        <div className="glass-card p-6 rounded-xl text-center mb-6 w-full max-w-sm mx-auto">
          <h2 className="text-2xl font-semibold">{weather.name}</h2>
          <p className="text-lg capitalize">{weather.weather[0].description}</p>
          <div className="text-6xl my-3">
            {getIcon(weather.weather[0].main.toLowerCase())}
          </div>
          <p className="text-4xl font-bold">{Math.round(weather.main.temp)}°C</p>
        </div>
      )}

      {/* Forecast */}
      {forecast.length > 0 && (
        <div className="forecast-grid">
          {forecast.map((day, i) => (
            <div
              key={i}
              className="glass-card p-4 rounded-xl text-center"
            >
              <p className="font-semibold">
                {new Date(day.dt_txt).toLocaleDateString("en-US", {
                  weekday: "short",
                })}
              </p>
              <div className="text-4xl my-2">
                {getIcon(day.weather[0].main.toLowerCase())}
              </div>
              <p className="text-lg font-bold">{Math.round(day.main.temp)}°C</p>
              <p className="capitalize">{day.weather[0].description}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default App;
