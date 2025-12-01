import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Header from './components/Header';
import ReportePersona from './pages/ReportePersona';
import ReporteDepartamento from './pages/ReporteDepartamento';
import './App.css';

function App() {
  return (
    <Router>
      <div className="app-container">
        <Header />
        <main className="app-main">
          <Routes>
            <Route path="/" element={<div className="route-transition"><ReportePersona /></div>} />
            <Route path="/reporte-persona" element={<div className="route-transition"><ReportePersona /></div>} />
            <Route path="/reporte-departamento" element={<div className="route-transition"><ReporteDepartamento /></div>} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

export default App;