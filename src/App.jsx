import React, { useState, createContext } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Home from "./pages/Home";
import BrandBar from "./components/BrandBar";
import Navbar from "./components/Navbar";
import Signup from "./pages/Signup";
import Login from "./pages/Login";
import Chat from "./pages/Chat";

// ✅ Create Global Context
export const AppContext = createContext();

const App = () => {
  const [showBar, setShowBar] = useState(true);
  const [logged, setLogged] = useState(false);

  return (
    <AppContext.Provider value={{ showBar, setShowBar, logged, setLogged }}>
      <BrowserRouter>
        {showBar ? (logged ? <Navbar /> : <BrandBar />) : null}

        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/login" element={<Login />} />
          <Route path="/chat" element={<Chat />} />
        </Routes>
      </BrowserRouter>
    </AppContext.Provider>
  );
};

export default App;
