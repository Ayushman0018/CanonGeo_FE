"use client";

import { useState, useRef, useEffect } from "react";
import { apiFetch } from "@/app/lib/api";

interface Location {
  lat?: number;
  lng?: number;
  name?: string;
  coordinates?: { lat: number; lng: number };
}

interface Document {
  id: string;
  name: string;
  locations: Location[];
}

const API_BASE = 'http://localhost:8000/api';

export default function DocumentAnalysisTab() {
  const [documents, setDocuments] = useState<Document[]>([]);
  const [selectedDocument, setSelectedDocument] = useState<Document | null>(null);
  const [selectedLocation, setSelectedLocation] = useState<Location | null>(null);
  const [uploading, setUploading] = useState(false);
  const [loading, setLoading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Load documents on component mount
  useEffect(() => {
    loadDocuments();
  }, []);

  const loadDocuments = async () => {
    try {
      setLoading(true);
      const response = await apiFetch('GET', `${API_BASE}/documents/`);

      if (!response.ok) {
        throw new Error('Failed to load documents');
      }

      const data = await response.json();
      // API returns direct array of documents
      setDocuments(Array.isArray(data) ? data : data.documents || []);
    } catch (error) {
      console.error('Error loading documents:', error);
    } finally {
      setLoading(false);
    }
  };

  const uploadDocument = async (file: File) => {
    const formData = new FormData();
    formData.append('file', file);

    try {
      setUploading(true);
      const response = await apiFetch('POST', `${API_BASE}/extract-locations-file/`, formData);

      if (!response.ok) {
        throw new Error('Failed to upload document');
      }

      const data = await response.json();

      // Add the new document to the list based on API response format
      const newDocument: Document = {
        id: `${Date.now()}`, // Generate temporary ID
        name: file.name,
        locations: data.locations || [],
      };

      setDocuments(prev => [newDocument, ...prev]);
    } catch (error) {
      console.error('Error uploading document:', error);
      alert('Failed to upload document. Please try again.');
    } finally {
      setUploading(false);
    }
  };

  const deleteDocument = async (documentName: string) => {
    try {
      const response = await apiFetch('DELETE', `${API_BASE}/documents/${documentName}/delete/`);

      if (!response.ok) {
        throw new Error('Failed to delete document');
      }

      setDocuments(prev => prev.filter(doc => doc.name !== documentName));
      if (selectedDocument?.name === documentName) {
        setSelectedDocument(null);
        setSelectedLocation(null);
      }
    } catch (error) {
      console.error('Error deleting document:', error);
      alert('Failed to delete document. Please try again.');
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      uploadDocument(file);
    }
    // Reset file input
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleDocumentClick = async (document: Document) => {
    setSelectedDocument(document);
    // Set the first location as selected if there are locations
    if (document.locations && document.locations.length > 0) {
      setSelectedLocation(document.locations[0]);
    } else {
      setSelectedLocation(null);
    }
  };

  const formatMapUrl = (location: Location) => {
    // Handle both coordinate formats
    const lat = location.coordinates?.lat || location.lat;
    const lng = location.coordinates?.lng || location.lng;

    if (!lat || !lng) {
      return '';
    }

    const zoom = 12;
    const bboxSize = 0.03;
    const left = lng - bboxSize;
    const right = lng + bboxSize;
    const top = lat + bboxSize;
    const bottom = lat - bboxSize;

    return `https://www.openstreetmap.org/export/embed.html?bbox=${left}%2C${bottom}%2C${right}%2C${top}&layer=mapnik&marker=${lat}%2C${lng}`;
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString();
  };

  return (
    <div className="flex h-full flex-col gap-6 relative">
      {/* Loading Overlay */}
      {(loading || uploading) && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 backdrop-blur-sm">
          <div className="flex flex-col items-center gap-6">
            {/* Animated Spinner */}
            <div className="relative w-24 h-24">
              {/* Outer ring with pulse */}
              <div className="absolute inset-0 rounded-full border-4 border-transparent border-t-emerald-500 border-r-emerald-400 spinner pulse-ring" />
              
              {/* Inner rotating ring */}
              <div className="absolute inset-2 rounded-full border-2 border-transparent border-b-emerald-500 spinner" 
                   style={{ animationDirection: 'reverse', animationDuration: '2s' }} />
              
              {/* Center dot */}
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="w-3 h-3 bg-emerald-500 rounded-full" />
              </div>
            </div>

            {/* Loading Text */}
            <div className="text-center">
              <p className="text-lg font-semibold text-white">
                {uploading ? 'Uploading Document' : 'Loading Documents'}
              </p>
              <p className="text-sm text-white/70 mt-2">
                {uploading ? 'Processing your file...' : 'Please wait while we fetch your documents...'}
              </p>
            </div>

            {/* Progress dots */}
            <div className="flex gap-2">
              <span className="w-2 h-2 bg-emerald-400 rounded-full animate-bounce" style={{ animationDelay: '0s' }} />
              <span className="w-2 h-2 bg-emerald-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }} />
              <span className="w-2 h-2 bg-emerald-400 rounded-full animate-bounce" style={{ animationDelay: '0.4s' }} />
            </div>
          </div>
        </div>
      )}

      <div className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-2xl font-semibold text-slate-900">Document Analysis</h2>
            <p className="text-sm text-slate-700">
              Upload a document and we will extract locations and entities for you.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <label className="relative cursor-pointer rounded-full border border-slate-200 bg-slate-50 px-5 py-2 text-sm font-semibold text-slate-900 transition hover:bg-white">
              {uploading ? 'Uploading...' : 'Upload Document'}
              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf,.doc,.docx,.txt,.rtf"
                className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
                onChange={handleFileSelect}
                disabled={uploading}
              />
            </label>
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          <div className="space-y-3 rounded-2xl border border-slate-200 bg-slate-50 p-4">
            <p className="text-sm font-semibold text-slate-900">Extracted locations</p>
            <div className="flex flex-wrap gap-2">
              {selectedDocument?.locations && selectedDocument.locations.length > 0 ? (
                selectedDocument.locations.map((location, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setSelectedLocation(location)}
                    className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
                      selectedLocation === location
                        ? "bg-emerald-500 text-white"
                        : "bg-white text-slate-700 hover:bg-emerald-50"
                    }`}
                  >
                    {location.name || `Location ${idx + 1}`}
                  </button>
                ))
              ) : (
                <p className="text-sm text-slate-600">
                  {selectedDocument ? 'No locations extracted' : 'Select a document to view locations'}
                </p>
              )}
            </div>
            <p className="text-sm text-slate-600">
              Click a location to view it on the map.
            </p>
          </div>

          <div className="col-span-2 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
            <p className="text-sm font-semibold text-slate-900">Map preview</p>
            <div className="mt-3 h-80 w-full overflow-hidden rounded-xl border border-slate-200">
              {selectedLocation && formatMapUrl(selectedLocation) ? (
                <iframe
                  title="Location map"
                  src={formatMapUrl(selectedLocation)}
                  className="h-full w-full"
                  loading="lazy"
                />
              ) : (
                <div className="flex h-full items-center justify-center text-sm text-slate-500">
                  {selectedDocument
                    ? 'No locations found in this document'
                    : 'Select a document to preview locations on the map.'}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold text-slate-900">Your documents</h3>
          <span className="text-sm text-slate-500">{documents.length} uploaded</span>
        </div>

        {loading ? (
          <div className="flex justify-center items-center py-8">
            <p className="text-sm text-slate-500">Loading...</p>
          </div>
        ) : documents.length === 0 ? (
          <p className="mt-2 text-sm text-slate-700">
            Upload a document to see it listed here.
          </p>
        ) : (
          <div className="mt-4 grid gap-3">
            {documents.map((doc) => (
              <div
                key={doc.id}
                className={`flex items-center justify-between rounded-xl border px-4 py-3 cursor-pointer transition ${
                  selectedDocument?.name === doc.name
                    ? 'border-emerald-500 bg-emerald-50'
                    : 'border-slate-200 bg-slate-50 hover:border-emerald-300'
                }`}
                onClick={() => handleDocumentClick(doc)}
              >
                <div>
                  <p className="text-sm font-semibold text-slate-900">{doc.name}</p>
                  <p className="text-xs text-slate-500">{doc.locations?.length || 0} locations found</p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    className="rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDocumentClick(doc);
                    }}
                  >
                    View
                  </button>
                  <button
                    type="button"
                    className="rounded-full border border-red-200 bg-red-50 px-3 py-1 text-xs font-semibold text-red-700 transition hover:bg-red-100"
                    onClick={(e) => {
                      e.stopPropagation();
                      if (confirm('Are you sure you want to delete this document?')) {
                        deleteDocument(doc.id);
                      }
                    }}
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
