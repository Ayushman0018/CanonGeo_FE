import React, { useState, useRef, useEffect, useContext } from "react";
import { Send } from "lucide-react";
import { AppContext } from "../App";

const Chat = () => {
  const { setShowBar } = useContext(AppContext);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [threshold, setThreshold] = useState(0.5);
  const [scope, setScope] = useState("All");
  const [tags, setTags] = useState([]);
  const [distanceMap, setDistanceMap] = useState({}); // ✅ store all distances here
  const [loading, setLoading] = useState(false);
  const chatEndRef = useRef(null);

  // Hide global bar
  useEffect(() => {
    setShowBar(false);
  }, [setShowBar]);

  // 📨 Handle message send
  const handleSend = async (e) => {
    e.preventDefault();
    if (!input.trim()) return;

    const userMessage = { sender: "user", text: input };
    setMessages((prev) => [...prev, userMessage]);
    const query = input;
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("http://localhost:8000/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query, scope, threshold }),
      });

      const data = await res.json();

      // 🎯 Typing animation for AI
      const fullText = data.response || "No response received.";
      let currentText = "";
      const aiMessage = { sender: "ai", text: "" };
      setMessages((prev) => [...prev, aiMessage]);

      let i = 0;
      const interval = setInterval(() => {
        currentText += fullText[i];
        i++;
        setMessages((prev) => {
          const updated = [...prev];
          updated[updated.length - 1] = { sender: "ai", text: currentText };
          return updated;
        });
        if (i >= fullText.length) clearInterval(interval);
      }, 15);

      // 🗺️ Process place data
      if (data.places_data?.places) {
        const newTags = data.places_data.places.map((p) => ({
          name: p.place,
          lat: p.latitude,
          lon: p.longitude,
          weather: data.places_data.weather?.[p.place],
          distance:
            data.places_data.Distances &&
            Object.entries(data.places_data.Distances)
              .filter(([key]) => key.includes(p.place))
              .map(([, value]) => value)[0],
        }));

        setTags((prev) => {
          const unique = [...prev];
          newTags.forEach((t) => {
            if (!unique.find((x) => x.name === t.name)) unique.push(t);
          });
          return unique;
        });
      }

      // ✅ Store all distance data for popups
      if (data.places_data?.Distances) {
        setDistanceMap(data.places_data.Distances);
      }
    } catch (error) {
      console.error(error);
      setMessages((prev) => [
        ...prev,
        { sender: "ai", text: "Error fetching response from server ⚠️" },
      ]);
    } finally {
      setLoading(false);
    }
  };

  // Auto-scroll
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const isChatEmpty = messages.length === 0;

  return (
    <div className="flex flex-col h-screen bg-white">
      {/* ✅ Top Navbar */}
      <div className="flex items-center justify-between px-6 py-3 bg-white border-b shadow-sm">
        <h1 className="text-xl font-bold text-blue-700 select-none">
          CanonGeo
        </h1>

        {/* Controls Section */}
        <div className="flex items-center gap-4">
          {/* Threshold Slider */}
          <div className="flex items-center gap-2">
            <label className="text-sm text-gray-700">Threshold:</label>
            <input
              type="range"
              min="0"
              max="1"
              step="0.01"
              value={threshold}
              onChange={(e) => setThreshold(parseFloat(e.target.value))}
              className="w-24 accent-blue-600"
            />
            <span className="w-8 text-sm text-right text-gray-600">
              {threshold.toFixed(2)}
            </span>
          </div>

          {/* Scope Dropdown */}
          <div className="flex items-center gap-2">
            <label className="text-sm text-gray-700">Scope:</label>
            <select
              value={scope}
              onChange={(e) => setScope(e.target.value)}
              className="px-2 py-1 text-sm border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option>All</option>
              <option>City</option>
              <option>State</option>
              <option>Country</option>
              <option>Nature</option>
            </select>
          </div>
        </div>
      </div>

      {/* 🏷️ Tags Section */}
      {tags.length > 0 && (
        <div className="flex flex-wrap gap-2 px-6 py-2 border-b bg-yellow-50">
          {tags.map((tag, i) => (
            <div key={i} className="relative group">
              <span className="px-3 py-1 text-xs font-medium text-yellow-900 bg-yellow-300 rounded-full shadow-sm cursor-default">
                {tag.name}
              </span>
              <div className="absolute z-10 hidden w-56 p-3 text-sm text-gray-800 bg-white border rounded-lg shadow-lg top-8 group-hover:block">
                <p className="font-semibold text-blue-700">{tag.name}</p>
                <p>
                  📍 Lat: {tag.lat?.toFixed(3)}, Lon: {tag.lon?.toFixed(3)}
                </p>

                {tag.weather && (
                  <>
                    <p>🌡️ Temp: {tag.weather.temperature_celsius}°C</p>
                    <p>💧 Humidity: {tag.weather.humidity_percent}%</p>
                    <p>🌬️ Wind: {tag.weather.wind_speed_mps} m/s</p>
                    <p>☁️ {tag.weather.weather_summary}</p>
                  </>
                )}

                {tag.distance && (
                  <p>
                    📏{" "}
                    {Object.keys(distanceMap || {})
                      .find((key) => key.includes(tag.name))
                      ?.replace(` -> ${tag.name}`, "")
                      ?.replace("Distance from ", "") || "Distance"}{" "}
                    ➜ {tag.distance.toFixed(2)} km
                  </p>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* 💬 Chat Area */}
      <div className="flex-1 px-4 py-6 overflow-y-auto">
        {isChatEmpty ? (
          <div className="flex flex-col items-center justify-center h-full text-center">
            <h1 className="mb-2 text-4xl font-bold text-blue-700">CanonGeo</h1>
            <p className="max-w-md text-lg text-gray-500">
              Your AI companion for geospatial intelligence. <br />
              Ask about any <strong>city, place, or distance</strong> to begin.
            </p>
          </div>
        ) : (
          messages.map((msg, i) => (
            <div
              key={i}
              className={`flex mb-4 ${
                msg.sender === "user" ? "justify-end" : "justify-start"
              }`}
            >
              <div
                className={`px-4 py-3 max-w-[75%] rounded-2xl text-sm leading-relaxed shadow ${
                  msg.sender === "user"
                    ? "bg-blue-600 text-white rounded-br-none"
                    : "bg-gray-100 text-gray-800 rounded-bl-none"
                }`}
              >
                {msg.text}
              </div>
            </div>
          ))
        )}

        {/* ⏳ Loading Animation */}
        {loading && (
          <div className="flex justify-start mb-4">
            <div className="px-4 py-3 text-gray-600 bg-gray-100 shadow rounded-2xl">
              <div className="flex space-x-1">
                <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></span>
                <span className="w-2 h-2 delay-100 bg-gray-400 rounded-full animate-bounce"></span>
                <span className="w-2 h-2 delay-200 bg-gray-400 rounded-full animate-bounce"></span>
              </div>
            </div>
          </div>
        )}

        <div ref={chatEndRef} />
      </div>

      {/* ✍️ Input Area */}
      <form
        onSubmit={handleSend}
        className="flex justify-center w-full p-4 bg-white border-t"
      >
        <div className="flex items-center w-full max-w-3xl gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask CanonGeo anything about geography..."
            className="flex-1 px-4 py-3 transition border border-gray-300 outline-none rounded-xl focus:ring-2 focus:ring-blue-500"
          />
          <button
            type="submit"
            disabled={loading}
            className={`p-3 text-white rounded-xl ${
              loading ? "bg-blue-400" : "bg-blue-600 hover:bg-blue-700"
            }`}
          >
            <Send size={20} />
          </button>
        </div>
      </form>
    </div>
  );
};

export default Chat;
