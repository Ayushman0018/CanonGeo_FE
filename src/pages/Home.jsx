import React from "react";
import { Globe2, MapPin, Cloud, FileText, Router } from "lucide-react";

const Home = () => {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen px-6 text-center bg-gradient-to-b from-blue-50 to-white">
      <h1 className="mb-4 text-6xl font-bold text-blue-700">CanonGeo</h1>
      <p className="max-w-2xl mb-8 text-lg text-gray-600">
        AI-powered platform that extracts, analyzes, and visualizes geospatial entities
        from text, files, and queries — bridging the gap between unstructured data and
        spatial intelligence.
      </p>

      <div className="grid grid-cols-1 gap-6 mb-10 sm:grid-cols-2 lg:grid-cols-4">
        <Feature icon={<MapPin size={36} />} title="Entity Extraction" desc="Identify cities, rivers, mountains, and more from any text." />
        <Feature icon={<FileText size={36} />} title="Document Analysis" desc="Upload text or files and get instant geographic insights." />
        <Feature icon={<Globe2 size={36} />} title="Real-Time Mapping" desc="Visualize recognized entities on interactive maps." />
        <Feature icon={<Cloud size={36} />} title="Contextual Intelligence" desc="Fetch live weather, distance, and related data instantly." />
      </div>

      <button className="px-6 py-3 text-white transition-all bg-blue-600 shadow rounded-2xl hover:bg-blue-700">
        Launch CanonGeo
      </button>

      <footer className="mt-10 text-sm text-gray-500">
        © {new Date().getFullYear()} CanonGeo — Bridging Language and Geography
      </footer>
    </div>
  );
};

const Feature = ({ icon, title, desc }) => (
  <div className="p-5 transition bg-white shadow-md rounded-2xl hover:shadow-lg">
    <div className="flex justify-center mb-3 text-blue-600">{icon}</div>
    <h3 className="mb-2 text-lg font-semibold">{title}</h3>
    <p className="text-sm text-gray-500">{desc}</p>
  </div>
);

export default Home;
