import { useState, useRef } from "react";
import axios from "axios";
import { FaSearch, FaCloudSun, FaSpinner, FaLocationArrow } from "react-icons/fa";
import { WiHumidity, WiStrongWind, WiBarometer, WiThermometer } from "react-icons/wi";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";

export default function WeatherApp() {
  const [searchCity, setSearchCity] = useState("");
  const [weatherData, setWeatherData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [forecast, setForecast] = useState(null);
  const [unit, setUnit] = useState("metric");
  const appRef = useRef();
  const cardRef = useRef();
  const inputRef = useRef();
  const buttonRef = useRef();
  const unitToggleRef = useRef();

  const API_KEY = "722c046a85b4ff39787706b26bb30a80";

  // Initialize animations
  useGSAP(() => {
    // Entrance animations
    gsap.from([inputRef.current, buttonRef.current, unitToggleRef.current], {
      y: 30,
      opacity: 0,
      duration: 0.8,
      stagger: 0.15,
      ease: "power2.out",
      delay: 0.3
    });

    // Continuous floating animation for header icon
    gsap.to(".header-icon", {
      y: 10,
      duration: 3,
      repeat: -1,
      yoyo: true,
      ease: "sine.inOut"
    });
  }, []);

  // Weather data animation
  useGSAP(() => {
    if (weatherData && cardRef.current) {
      gsap.from(".weather-card-element", {
        y: 50,
        opacity: 0,
        duration: 0.8,
        stagger: 0.1,
        ease: "back.out(1.7)"
      });
    }
  }, [weatherData]);

  const fetchWeather = async () => {
    const city = searchCity.trim();

    if (!city) {
      showError("Please enter a city name");
      return;
    }

    try {
      setError("");
      setLoading(true);
      
      // Button click animation
      gsap.to(buttonRef.current, {
        scale: 0.92,
        duration: 0.1,
        yoyo: true,
        repeat: 1,
        ease: "power1.inOut"
      });

      const [weatherRes, forecastRes] = await Promise.all([
        axios.get(`https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${API_KEY}&units=${unit}`),
        axios.get(`https://api.openweathermap.org/data/2.5/forecast?q=${city}&appid=${API_KEY}&units=${unit}&cnt=5`)
      ]);
      
      setWeatherData(weatherRes.data);
      setForecast(forecastRes.data.list);
      
    } catch (err) {
      showError("City not found! Please try another location.");
      setWeatherData(null);
      setForecast(null);
    } finally {
      setLoading(false);
    }
  };

  const showError = (message) => {
    setError(message);
    gsap.to(inputRef.current, {
      x: [0, 15, -15, 10, -10, 0],
      duration: 0.6,
      ease: "power1.inOut"
    });
  };

  const getWeatherBackground = () => {
    if (!weatherData) return "from-gray-900 to-gray-800";
    
    const weather = weatherData.weather[0].main.toLowerCase();
    const isDay = weatherData.weather[0].icon.includes('d');
    
    if (weather.includes('clear')) {
      return isDay ? "from-blue-400 to-blue-600" : "from-blue-900 to-indigo-900";
    } else if (weather.includes('cloud')) {
      return isDay ? "from-gray-300 to-gray-500" : "from-gray-600 to-gray-800";
    } else if (weather.includes('rain')) {
      return "from-gray-500 to-blue-800";
    } else if (weather.includes('thunderstorm')) {
      return "from-gray-700 to-indigo-900";
    } else if (weather.includes('snow')) {
      return "from-blue-100 to-blue-300";
    }
    return "from-gray-900 to-gray-800";
  };

  const getWeatherIcon = (condition, size = "text-6xl") => {
    const icons = {
      "Clear": "☀️",
      "Clouds": "☁️",
      "Rain": "🌧️",
      "Drizzle": "🌦️",
      "Thunderstorm": "⛈️",
      "Snow": "❄️"
    };
    return <span className={`${size}`}>{icons[condition] || "🌤️"}</span>;
  };

  const toggleUnit = () => {
    setUnit(unit === "metric" ? "imperial" : "metric");
    gsap.to(unitToggleRef.current, {
      scale: 1.1,
      duration: 0.2,
      yoyo: true,
      repeat: 1
    });
  };

  return (
    <div 
      ref={appRef}
      className={`min-h-screen flex flex-col items-center justify-start pt-10 bg-gradient-to-b ${getWeatherBackground()} text-white p-4 transition-colors duration-1000`}
    >
      <h1 className="text-4xl font-bold mb-2 flex items-center gap-2">
        <FaCloudSun className="header-icon" /> Weather Forecast
      </h1>

      <p className="mb-6 text-blue-100">Get real-time weather updates worldwide</p>

      <div className="flex flex-col sm:flex-row items-center gap-2 w-full max-w-md mb-2">
        <input
          ref={inputRef}
          type="text"
          value={searchCity}
          onChange={(e) => setSearchCity(e.target.value)}
          onKeyPress={(e) => e.key === "Enter" && fetchWeather()}
          className="px-4 py-3 rounded-xl text-white w-full shadow-lg focus:outline-none focus:shadow-lg"
          placeholder="Enter city name"
        />
        <button
          ref={buttonRef}
          onClick={fetchWeather}
          disabled={loading}
          className="bg-blue-600 hover:bg-blue-700 px-4 py-3 rounded-xl flex items-center gap-1 w-full sm:w-auto justify-center shadow-lg transition-colors disabled:bg-blue-400 min-w-[120px]"
        >
          {loading ? <FaSpinner className="animate-spin" /> : <FaSearch />}
          {loading ? "Searching..." : "Search"}
        </button>
      </div>

      <div className="flex gap-2 mb-6">
        <button
          ref={unitToggleRef}
          onClick={toggleUnit}
          className="bg-white/20 px-3 py-1 rounded-lg text-sm"
        >
          {unit === "metric" ? "°C" : "°F"}
        </button>
        <button className="bg-white/20 px-3 py-1 rounded-lg text-sm flex items-center gap-1">
          <FaLocationArrow size={12} /> My Location
        </button>
      </div>

      {error && (
        <div className="mb-4 bg-red-500/90 text-white p-3 rounded-lg max-w-md w-full text-center animate-shake">
          {error}
        </div>
      )}

      {loading && !weatherData && (
        <div className="mt-6 flex flex-col items-center">
          <FaSpinner className="animate-spin text-4xl mb-2 text-blue-300" />
          <p>Loading weather data...</p>
        </div>
      )}

      {weatherData && !loading && (
        <div
          ref={cardRef}
          className="bg-white/20 backdrop-blur-md rounded-2xl mt-2 p-6 w-full max-w-md shadow-2xl border border-white/10 weather-card"
        >
          <div className="flex justify-between items-center mb-4 weather-card-element">
            <div className="text-left">
              <h2 className="text-2xl font-semibold">{weatherData.name}, {weatherData.sys.country}</h2>
              <p className="text-sm opacity-80">
                {new Date().toLocaleDateString('en-US', { 
                  weekday: 'long', 
                  month: 'short', 
                  day: 'numeric' 
                })}
              </p>
            </div>
            <div>
              {getWeatherIcon(weatherData.weather[0].main, "text-4xl")}
            </div>
          </div>

          <div className="flex items-center justify-center gap-4 my-6 weather-card-element">
            <div className="text-8xl font-bold">
              {Math.round(weatherData.main.temp)}°{unit === "metric" ? "C" : "F"}
            </div>
          </div>

          <div className="text-center mb-6 weather-card-element">
            <p className="text-xl capitalize">{weatherData.weather[0].description}</p>
            <p className="text-sm mt-1">
              Feels like {Math.round(weatherData.main.feels_like)}°{unit === "metric" ? "C" : "F"}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-4 mt-2 weather-card-element">
            <div className="bg-white/10 p-3 rounded-xl border border-white/10 flex items-center gap-2">
              <WiHumidity className="text-3xl" />
              <div>
                <p className="text-xs">Humidity</p>
                <p className="text-xl font-semibold">{weatherData.main.humidity}%</p>
              </div>
            </div>
            <div className="bg-white/10 p-3 rounded-xl border border-white/10 flex items-center gap-2">
              <WiStrongWind className="text-3xl" />
              <div>
                <p className="text-xs">Wind</p>
                <p className="text-xl font-semibold">{weatherData.wind.speed} {unit === "metric" ? "m/s" : "mph"}</p>
              </div>
            </div>
            <div className="bg-white/10 p-3 rounded-xl border border-white/10 flex items-center gap-2">
              <WiBarometer className="text-3xl" />
              <div>
                <p className="text-xs">Pressure</p>
                <p className="text-xl font-semibold">{weatherData.main.pressure} hPa</p>
              </div>
            </div>
            <div className="bg-white/10 p-3 rounded-xl border border-white/10 flex items-center gap-2">
              <WiThermometer className="text-3xl" />
              <div>
                <p className="text-xs">Min/Max</p>
                <p className="text-xl font-semibold">
                  {Math.round(weatherData.main.temp_min)}°/{Math.round(weatherData.main.temp_max)}°
                </p>
              </div>
            </div>
          </div>

          {forecast && (
            <div className="mt-6 pt-4 border-t border-white/10 weather-card-element">
              <h3 className="text-lg font-semibold mb-3">5-Day Forecast</h3>
              <div className="grid grid-cols-5 gap-2">
                {forecast.map((item, index) => (
                  <div key={index} className="flex flex-col items-center">
                    <p className="text-xs mb-1">
                      {new Date(item.dt * 1000).toLocaleDateString('en-US', { weekday: 'short' })}
                    </p>
                    {getWeatherIcon(item.weather[0].main, "text-2xl")}
                    <p className="text-sm font-medium">
                      {Math.round(item.main.temp)}°
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Copyright Notice */}
      <footer className="mt-8 mb-4 text-sm text-white/50 text-center">
        <p>© {new Date().getFullYear()} Weather Forecast App. All rights reserved By CR.</p>
        <p className="mt-1">Data provided by OpenWeatherMap</p>
      </footer>

      <style jsx global>{`
        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          20%, 60% { transform: translateX(-10px); }
          40%, 80% { transform: translateX(10px); }
        }
        .animate-shake {
          animation: shake 0.5s cubic-bezier(.36,.07,.19,.97) both;
        }
        .weather-card {
          transform-style: preserve-3d;
        }
        .weather-card::before {
          content: '';
          position: absolute;
          inset: 0;
          background: radial-gradient(circle at 50% 0%, rgba(255,255,255,0.1) 0%, transparent 70%);
          border-radius: inherit;
          pointer-events: none;
        }
      `}</style>
    </div>
  );
}