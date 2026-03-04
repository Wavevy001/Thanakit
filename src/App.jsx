import keys from './keys'
import './App.css';
import React, { useState, useEffect } from 'react'



const api = {
  key: keys.API_KEY,
  base: keys.BASE_URL,
  geoBase: keys.geoBase
}

function App() {

  const [unit, setUnit] = useState("metric"); // metric = °C, imperial = °F
  const [query, setQuery] = useState("");
  const [weather, setWeather] = useState({});
  const [suggestions, setSuggestions] = useState([]);

  useEffect(() => {
    if (!weather.name) return;

    fetch(
      `${api.base}weather?q=${weather.name}&units=${unit}&appid=${api.key}`
    )
      .then(res => res.json())
      .then(result => {
        setWeather(result);
      });
  }, [unit]);

  const fetchCities = async (value) => {
    if (!value) {
      setSuggestions([]);
      return;
    }

    const res = await fetch(
      `${api.geoBase}direct?q=${value}&limit=5&appid=${api.key}`
    );
    const data = await res.json();
    setSuggestions(data);
    console.log("typing:", value);
    console.log("cities:", data);
  };

  const dataBuilt = (d) => {
    let date = String(new window.Date());
    date = date.slice(3, 15);
    return date;
  }



  const search = (e) => {
    if (e.key === "Enter") {

      // fetch(`${api.base}weather?q=${query}&units=metric&appid=${api.key}`)
      fetch(`${api.base}weather?q=${query}&units=${unit}&appid=${api.key}`)
        .then((res) => res.json())
        .then((results) => {
          setWeather(results);
          console.log(results);
          setSuggestions([]);
        })
    }
  }



  return (
    <div className={
      typeof weather.main != "undefined"
        ? weather.main.temp > 18
          ? "App hot"
          : "App cold"
        : "App"
    }>
      <main>
        <header className="app-header">
          <h1>🌦 Weather App</h1>
          <p>Check Weather</p>
        </header>

        <div className="search-container">
          <div className="unit-toggle">
            <button onClick={() => setUnit("metric")}>°C</button>
            <button onClick={() => setUnit("imperial")}>°F</button>
          </div>
          <input type="text" placeholder="Search..."
            className="search-bar"
            onChange={(e) => {
              setQuery(e.target.value);
              fetchCities(e.target.value);
            }}
            value={query}
            onKeyDown={search}
          />
          {suggestions.length > 0 && (
            <ul className="autocomplete">
              {suggestions.map((city, index) => (
                <li
                  key={index}
                  onClick={() => {
                    fetch(
                      // `${api.base}weather?lat=${city.lat}&lon=${city.lon}&units=metric&appid=${api.key}`
                      `${api.base}weather?lat=${city.lat}&lon=${city.lon}&units=${unit}&appid=${api.key}`
                    )
                      .then(res => res.json())
                      .then(result => {
                        setWeather(result);
                        setQuery(`${city.name}, ${city.country}`);
                        setSuggestions([]);
                      });
                  }}
                >
                  {city.name}
                  {city.state ? `, ${city.state}` : ""}, {city.country}
                </li>
              ))}
            </ul>
          )}
        </div>
        {typeof weather.main != "undefined" ? (
          <div>
            <div className="location-container">
              <div className="location">
                {weather.name}, {weather.sys.country}
              </div>
              <div className="date">{dataBuilt(new Date())}</div>
            </div>
            <div className="weather-container">
              <div className="temperature">
                {/* /* {Math.round(weather.main.temp)}°C * */}
                {Math.round(weather.main.temp)}°{unit === "metric" ? "C" : "F"}
              </div>
              <div className="weather">{weather.weather[0].main}</div>
              <div className="humidity">
                Humidity: {weather.main.humidity}% 💧
              </div>
            </div>
          </div>
        ) : (
          ""
        )}
      </main>

    </div>
  );
}

export default App;
