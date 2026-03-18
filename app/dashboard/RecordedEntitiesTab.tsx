"use client";

import { useState, useEffect } from "react";
import { apiFetch } from "@/app/lib/api";

interface Location {
  id: string;
  name: string;
  type: string;
  latitude: number;
  longitude: number;
  created_at: string;
}

interface NewsArticle {
  title: string;
  description: string;
  url: string;
  image?: string;
  source?: string;
}

interface Weather {
  temperature: number;
  condition: string;
  humidity: number;
  windSpeed: number;
}

const API_BASE = process.env.NEXT_PUBLIC_API_BASE || "http://localhost:8000/api";
const GNEWS_API_KEY = process.env.NEXT_PUBLIC_GNEWS_API_KEY || "";

export default function RecordedEntitiesTab() {
  const [locations, setLocations] = useState<Location[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedLocation, setSelectedLocation] = useState<Location | null>(null);
  const [newsArticles, setNewsArticles] = useState<NewsArticle[]>([]);
  const [weather, setWeather] = useState<Weather | null>(null);
  const [newsLoading, setNewsLoading] = useState(false);
  const [weatherLoading, setWeatherLoading] = useState(false);

  useEffect(() => {
    fetchLocations();
  }, []);

  const fetchLocations = async () => {
    try {
      setLoading(true);
      const response = await apiFetch("GET", `${API_BASE}/locations/`);

      if (!response.ok) {
        console.error("Failed to fetch locations");
        return;
      }

      const data = await response.json();
      setLocations(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("Error fetching locations:", error);
    } finally {
      setLoading(false);
    }
  };

  const fetchWeather = async (lat: number, lng: number) => {
    try {
      setWeatherLoading(true);
      // Using Open-Meteo free weather API
      const response = await fetch(
        `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lng}&current=temperature_2m,weather_code,relative_humidity_2m,wind_speed_10m`
      );

      if (!response.ok) throw new Error("Weather fetch failed");

      const data = await response.json();
      const current = data.current;

      setWeather({
        temperature: Math.round(current.temperature_2m),
        condition: getWeatherCondition(current.weather_code),
        humidity: current.relative_humidity_2m,
        windSpeed: Math.round(current.wind_speed_10m),
      });
    } catch (error) {
      console.error("Error fetching weather:", error);
      setWeather(null);
    } finally {
      setWeatherLoading(false);
    }
  };

  const fetchNews = async (locationName: string) => {
    try {
      setNewsLoading(true);
      // Using GNews API
      const response = await fetch(
        `https://gnews.io/api/v4/search?q=${encodeURIComponent(locationName)}&lang=en&max=5&apikey=${GNEWS_API_KEY}`
      );

      if (!response.ok) {
        // Fallback: Show placeholder news
        setNewsArticles([
          {
            title: `Latest news from ${locationName}`,
            description: "Unable to fetch news at this moment. Please try again later.",
            url: "#",
            source: "News API",
          },
        ]);
        return;
      }

      const data = await response.json();
      const articles = data.articles?.slice(0, 5).map((article: any) => ({
        title: article.title,
        description: article.description,
        url: article.url,
        image: article.image,
        source: article.source?.name,
      }));

      setNewsArticles(articles || []);
    } catch (error) {
      console.error("Error fetching news:", error);
      setNewsArticles([]);
    } finally {
      setNewsLoading(false);
    }
  };

  const handleLocationClick = async (location: Location) => {
    setSelectedLocation(location);
    setNewsArticles([]);
    setWeather(null);

    // Fetch weather and news simultaneously
    await Promise.all([
      fetchWeather(location.latitude, location.longitude),
      fetchNews(location.name),
    ]);
  };

  const formatMapUrl = (lat: number, lng: number) => {
    const zoom = 12;
    const bboxSize = 0.03;
    const left = lng - bboxSize;
    const right = lng + bboxSize;
    const top = lat + bboxSize;
    const bottom = lat - bboxSize;

    return `https://www.openstreetmap.org/export/embed.html?bbox=${left}%2C${bottom}%2C${right}%2C${top}&layer=mapnik&marker=${lat}%2C${lng}`;
  };

  const getWeatherCondition = (code: number): string => {
    const weatherCodes: { [key: number]: string } = {
      0: "Clear sky",
      1: "Mainly clear",
      2: "Partly cloudy",
      3: "Overcast",
      45: "Foggy",
      48: "Foggy with rime",
      51: "Light drizzle",
      53: "Moderate drizzle",
      55: "Dense drizzle",
      61: "Slight rain",
      63: "Moderate rain",
      65: "Heavy rain",
      71: "Slight snow",
      73: "Moderate snow",
      75: "Heavy snow",
      80: "Slight rain showers",
      81: "Moderate rain showers",
      82: "Violent rain showers",
      85: "Slight snow showers",
      86: "Heavy snow showers",
      95: "Thunderstorm",
      96: "Thunderstorm with hail",
      99: "Thunderstorm with large hail",
    };

    return weatherCodes[code] || "Unknown";
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-semibold text-slate-900">Recorded Entities</h2>
        <p className="text-slate-700">
          Review the places, addresses, and coordinates that CanonGeo has
          extracted from your sessions.
        </p>
      </div>

      {loading ? (
        <div className="text-center text-slate-500">Loading locations...</div>
      ) : locations.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 text-center">
          <p className="text-slate-500">No locations recorded yet. Start a chat or upload documents!</p>
        </div>
      ) : (
        <>
          <div className="grid gap-4 md:grid-cols-3">
            <div className="rounded-xl bg-slate-50 p-4">
              <p className="text-xs font-semibold text-slate-500">Total Locations</p>
              <p className="mt-2 text-lg font-semibold text-slate-900">{locations.length}</p>
            </div>
            <div className="rounded-xl bg-slate-50 p-4">
              <p className="text-xs font-semibold text-slate-500">Types</p>
              <p className="mt-2 text-lg font-semibold text-slate-900">
                {new Set(locations.map((l) => l.type)).size}
              </p>
            </div>
            <div className="rounded-xl bg-slate-50 p-4">
              <p className="text-xs font-semibold text-slate-500">Last Updated</p>
              <p className="mt-2 text-sm font-semibold text-slate-900">
                {locations.length > 0
                  ? new Date(locations[0].created_at).toLocaleDateString()
                  : "N/A"}
              </p>
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {locations.map((location) => (
              <button
                key={location.id}
                onClick={() => handleLocationClick(location)}
                className={`rounded-xl text-left p-4 transition border-2 ${
                  selectedLocation?.id === location.id
                    ? "border-emerald-500 bg-emerald-50"
                    : "border-slate-200 bg-white hover:border-emerald-500 hover:shadow-md"
                }`}
              >
                <p className="font-semibold text-slate-900">{location.name}</p>
                <p className="text-xs text-slate-500 mt-1">{location.type}</p>
                <p className="text-xs text-slate-400 mt-2">
                  {location.latitude.toFixed(4)}, {location.longitude.toFixed(4)}
                </p>
                <p className="text-xs text-slate-400 mt-1">
                  {new Date(location.created_at).toLocaleDateString()}
                </p>
              </button>
            ))}
          </div>

          {selectedLocation && (
            <div 
              className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
              onClick={() => setSelectedLocation(null)}
            >
              <div 
                className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="flex items-center justify-between sticky top-0 bg-white border-b border-slate-200 p-6">
                  <div>
                    <h3 className="text-xl font-semibold text-slate-900">{selectedLocation.name}</h3>
                    <p className="text-sm text-slate-500">{selectedLocation.type}</p>
                  </div>
                  <button
                    onClick={() => setSelectedLocation(null)}
                    className="text-3xl text-slate-400 hover:text-slate-600 transition"
                  >
                    ✕
                  </button>
                </div>

                <div className="p-6 space-y-6">
                  <div className="grid gap-6 lg:grid-cols-2">
                    {/* Map Section */}
                    <div>
                      <h4 className="font-semibold text-slate-900 mb-3">Location Map</h4>
                      <iframe
                        src={formatMapUrl(selectedLocation.latitude, selectedLocation.longitude)}
                        className="w-full h-80 rounded-xl"
                        title="Location Map"
                      />
                    </div>

                    {/* Weather Section */}
                    <div>
                      <h4 className="font-semibold text-slate-900 mb-3">
                        {weatherLoading ? "Loading Weather..." : "Current Weather"}
                      </h4>
                      {weather ? (
                        <div className="rounded-xl bg-gradient-to-br from-blue-50 to-cyan-50 p-6 space-y-4">
                          <div className="text-center">
                            <p className="text-4xl font-bold text-slate-900">{weather.temperature}°C</p>
                            <p className="text-slate-600">{weather.condition}</p>
                          </div>
                          <div className="grid grid-cols-2 gap-4">
                            <div className="bg-white rounded-lg p-3 text-center">
                              <p className="text-xs text-slate-500">Humidity</p>
                              <p className="text-lg font-semibold text-slate-900">{weather.humidity}%</p>
                            </div>
                            <div className="bg-white rounded-lg p-3 text-center">
                              <p className="text-xs text-slate-500">Wind Speed</p>
                              <p className="text-lg font-semibold text-slate-900">{weather.windSpeed} km/h</p>
                            </div>
                          </div>
                        </div>
                      ) : (
                        <div className="rounded-xl bg-slate-50 p-6 text-center text-slate-500">
                          {weatherLoading ? "Fetching weather..." : "Unable to load weather data"}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* News Section */}
                  <div>
                    <h4 className="font-semibold text-slate-900 mb-3">
                      {newsLoading ? "Loading News..." : "Recent News Headlines"}
                    </h4>
                    {newsArticles.length > 0 ? (
                      <div className="space-y-3 max-h-64 overflow-y-auto">
                        {newsArticles.map((article, index) => (
                          <a
                            key={index}
                            href={article.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="block p-4 rounded-lg bg-slate-50 hover:bg-slate-100 transition border border-slate-200"
                          >
                            <p className="font-medium text-slate-900 hover:text-emerald-600">
                              {article.title}
                            </p>
                            <p className="text-sm text-slate-600 mt-1 line-clamp-2">
                              {article.description}
                            </p>
                            {article.source && (
                              <p className="text-xs text-slate-400 mt-2">Source: {article.source}</p>
                            )}
                          </a>
                        ))}
                      </div>
                    ) : (
                      <div className="rounded-lg bg-slate-50 p-4 text-center text-slate-500">
                        {newsLoading ? "Fetching news..." : "No news articles available"}
                      </div>
                    )}
                  </div>

                  {/* Location Details */}
                  <div className="border-t border-slate-200 pt-4">
                    <p className="text-sm text-slate-600">
                      <span className="font-semibold">Coordinates:</span> {selectedLocation.latitude.toFixed(6)}, {selectedLocation.longitude.toFixed(6)}
                    </p>
                    <p className="text-sm text-slate-600 mt-2">
                      <span className="font-semibold">Recorded:</span> {new Date(selectedLocation.created_at).toLocaleString()}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
