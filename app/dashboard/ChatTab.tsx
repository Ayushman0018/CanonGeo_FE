"use client";

import { useState, useEffect, useRef } from "react";
import { apiFetch } from "@/app/lib/api";

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

interface Location {
  id: string;
  name: string;
  coordinates?: { lat: number; lng: number };
  type: string;
}

interface Chat {
  chat_id: string;
  created_at?: string;
  message_preview?: string;
  title?: string;
}

const API_BASE = 'http://localhost:8000/api';

export default function ChatTab() {
  const [chatId, setChatId] = useState<string | null>(null);
  const [chatTitle, setChatTitle] = useState<string>("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputMessage, setInputMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [locations, setLocations] = useState<Location[]>([]);
  const [selectedLocation, setSelectedLocation] = useState<Location | null>(null);
  const [previousChats, setPreviousChats] = useState<Chat[]>([]);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const initializeRef = useRef(false);

  // Create new chat on component mount
  useEffect(() => {
    if (initializeRef.current) return; // Prevent double initialization
    initializeRef.current = true;
    
    const initializeChat = async () => {
      await createNewChat();
      await fetchPreviousChats();
    };
    
    initializeChat();
  }, []);

  // Scroll to bottom when new messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const createNewChat = async () => {
    try {
      const response = await apiFetch('POST', `${API_BASE}/new/`);

      if (!response.ok) {
        throw new Error('Failed to create chat');
      }

      const data = await response.json();
      setChatId(data.chat_id);
      setChatTitle("");
      setMessages([]);
      setLocations([]);
      setSelectedLocation(null);
      // Refresh chat history
      fetchPreviousChats();
    } catch (error) {
      console.error('Error creating chat:', error);
    }
  };

  const fetchPreviousChats = async () => {
    try {
      const response = await apiFetch('GET', `${API_BASE}/chats/`);

      if (!response.ok) {
        throw new Error('Failed to fetch chats');
      }

      const data = await response.json();
      // Assuming API returns array of chats or {chats: [...]}
      setPreviousChats(Array.isArray(data) ? data : data.chats || []);
    } catch (error) {
      console.error('Error fetching previous chats:', error);
    }
  };

  const loadChat = async (selectedChatId: string) => {
    try {
      setLoading(true);
      const response = await apiFetch('GET', `${API_BASE}/${selectedChatId}/`);

      if (!response.ok) {
        throw new Error('Failed to load chat');
      }

      const data = await response.json();
      setChatId(selectedChatId);
      setChatTitle(data.title || "");
      
      // Convert to Message interface format
      const chatMessages: Message[] = (data.messages || []).map((msg: any) => ({
        id: msg.id || crypto.randomUUID(),
        role: msg.role,
        content: msg.content,
        timestamp: new Date(msg.timestamp || Date.now()),
      }));
      
      setMessages(chatMessages);
      setLocations([]);
      setSelectedLocation(null);
    } catch (error) {
      console.error('Error loading chat:', error);
    } finally {
      setLoading(false);
    }
  };

  const updateChatTitle = async (newTitle: string) => {
    if (!chatId || !newTitle.trim()) return;
    
    try {
      const response = await apiFetch('PATCH', `${API_BASE}/${chatId}/title/`, { title: newTitle });
      
      if (!response.ok) {
        console.error('Failed to update chat title');
        return;
      }
      
      setChatTitle(newTitle);
      // Refresh chat list to show updated title
      fetchPreviousChats();
    } catch (error) {
      console.error('Error updating chat title:', error);
    }
  };

  const sendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputMessage.trim() || !chatId || loading) return;

    const userMessage: Message = {
      id: crypto.randomUUID(),
      role: 'user',
      content: inputMessage.trim(),
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, userMessage]);
    setInputMessage("");
    setLoading(true);

    // Auto-generate title from first message if chat doesn't have one
    if (!chatTitle) {
      const generatedTitle = inputMessage.trim().substring(0, 50);
      updateChatTitle(generatedTitle);
    }

    try {
      const [response, location_response] = await Promise.all([
        apiFetch('POST', `${API_BASE}/${chatId}/send/`, { message: userMessage.content }),
        apiFetch('POST', `${API_BASE}/get-locations`, { message: userMessage.content }),
      ])

      if (!response.ok) {
        throw new Error('Failed to send message');
      }

      if (!location_response.ok) {
        throw new Error("Failed to fetch locations");
      }

      const [data, location_data] = await Promise.all([response.json(), location_response.json()])
      const assistantMessage: Message = {
        id: crypto.randomUUID(),
        role: 'assistant',
        content: data.response,
        timestamp: new Date(),
      };

      setMessages(prev => [...prev, assistantMessage]);
      setLocations(prevLocations => {
        const newLocations = location_data.locations || [];
        const merged = [...prevLocations, ...newLocations];
        // Remove duplicates based on id
        const unique = merged.filter((location, index, self) => 
          index === self.findIndex(l => l.id === location.id)
        );
        return unique;
      });
      // Set the first new location as selected if there are new locations and none currently selected
      if (location_data.locations && location_data.locations.length > 0 && !selectedLocation) {
        setSelectedLocation(location_data.locations[0]);
      }
    } catch (error) {
      console.error('Error sending message:', error);
      // Add error message
      const errorMessage: Message = {
        id: crypto.randomUUID(),
        role: 'assistant',
        content: 'Sorry, I encountered an error. Please try again.',
        timestamp: new Date(),
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setLoading(false);
    }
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

  return (
    <div className="grid w-full h-full min-h-0 gap-6 lg:grid-cols-[1fr_1fr]">
      <aside className="flex flex-col gap-4 overflow-y-auto">
        {/* Previous Chats Section */}
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <h3 className="text-sm font-semibold text-slate-900">Previous Chats</h3>
          <div className="mt-3 space-y-2 max-h-64 overflow-y-auto">
            {previousChats.length === 0 ? (
              <p className="text-sm text-slate-500">No previous chats</p>
            ) : (
              previousChats.map((chat) => (
                <button
                  key={chat.chat_id}
                  onClick={() => loadChat(chat.chat_id)}
                  className={`w-full rounded-xl border px-3 py-2 text-left transition ${
                    chatId === chat.chat_id
                      ? 'border-emerald-500 bg-emerald-50'
                      : 'border-slate-200 bg-slate-50 hover:border-emerald-500 hover:bg-white'
                  }`}
                >
                  <p className="text-xs font-medium text-slate-900 truncate">
                    {chat.title ? chat.title : (chat.message_preview ? chat.message_preview.substring(0, 40) : `Chat ${chat.chat_id.slice(0, 8)}...`)}
                  </p>
                  {chat.created_at && (
                    <p className="text-xs text-slate-500">
                      {new Date(chat.created_at).toLocaleDateString()}
                    </p>
                  )}
                </button>
              ))
            )}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <h3 className="text-sm font-semibold text-slate-900">Extracted Locations</h3>
          <div className="mt-3 space-y-2">
            {locations.length === 0 ? (
              <p className="text-sm text-slate-500">No locations extracted yet</p>
            ) : (
              locations.map((location) => (
                <button
                  key={location.id}
                  onClick={() => setSelectedLocation(location)}
                  className={`w-full rounded-xl border px-3 py-2 text-left text-sm transition ${
                    selectedLocation?.id === location.id
                      ? 'border-emerald-500 bg-emerald-50'
                      : 'border-slate-200 bg-slate-50 hover:border-emerald-500 hover:bg-white'
                  }`}
                >
                  <span className="font-medium text-slate-900">{location.name}</span>
                  <span className="ml-2 text-xs text-slate-500">({location.type})</span>
                </button>
              ))
            )}
          </div>
        </div>

        <div className="flex-1 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <h3 className="text-sm font-semibold text-slate-900">Map Preview</h3>
          <div className="mt-3">
            {selectedLocation?.coordinates ? (
              <iframe
                key={selectedLocation.id}
                src={formatMapUrl(selectedLocation.coordinates.lat, selectedLocation.coordinates.lng)}
                className="h-80 w-full rounded-xl"
                title="Location Map"
              />
            ) : (
              <div className="flex h-80 items-center justify-center rounded-xl bg-slate-50 text-sm text-slate-500">
                Send a message to extract locations and view them on the map
              </div>
            )}
          </div>
        </div>
      </aside>

      <section className="flex h-full min-h-0 flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex-shrink-0 flex items-center justify-between border-b border-slate-200 p-6">
          <div>
            <p className="text-lg font-semibold text-slate-900">{chatTitle || "New Chat"}</p>
            <p className="text-sm text-slate-500">Ask questions about locations and datasets.</p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={createNewChat}
              className="rounded-xl bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700 transition hover:bg-slate-200"
            >
              New Chat
            </button>
          </div>
        </div>

        <div className="flex flex-1 min-h-0 flex-col gap-3 overflow-auto p-4 bg-slate-50">
          {messages.length === 0 ? (
            <div className="flex h-full items-center justify-center text-sm text-slate-500">
              Start a conversation by typing a message below
            </div>
          ) : (
            messages.map((message) => (
              <div
                key={message.id}
                className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[80%] rounded-2xl px-4 py-2 text-sm break-words ${
                    message.role === 'user'
                      ? 'bg-emerald-600 text-white'
                      : 'bg-white text-slate-800 shadow-sm'
                  }`}
                >
                  {message.content}
                </div>
              </div>
            ))
          )}
          {loading && (
            <div className="flex justify-start">
              <div className="max-w-[80%] rounded-2xl bg-white px-4 py-2 text-sm text-slate-800 shadow-sm">
                <div className="flex items-center gap-2">
                  <div key="dot1" className="h-2 w-2 animate-bounce rounded-full bg-slate-400"></div>
                  <div key="dot2" className="h-2 w-2 animate-bounce rounded-full bg-slate-400" style={{ animationDelay: '0.1s' }}></div>
                  <div key="dot3" className="h-2 w-2 animate-bounce rounded-full bg-slate-400" style={{ animationDelay: '0.2s' }}></div>
                </div>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        <form onSubmit={sendMessage} className="flex-shrink-0 flex items-center gap-3 border-t border-slate-200 bg-white p-4">
          <input
            type="text"
            value={inputMessage}
            onChange={(e) => setInputMessage(e.target.value)}
            placeholder="Ask about locations, places, or geographical data..."
            className="flex-1 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2 text-sm text-slate-900 outline-none focus:border-emerald-400 focus:ring-2 focus:ring-emerald-400/30"
            disabled={loading}
          />
          <button
            type="submit"
            disabled={loading || !inputMessage.trim()}
            className="flex-shrink-0 rounded-xl bg-emerald-600 px-5 py-2 text-sm font-semibold text-white transition hover:bg-emerald-500 disabled:opacity-50"
          >
            {loading ? 'Sending...' : 'Send'}
          </button>
        </form>
      </section>
    </div>
  );
}
