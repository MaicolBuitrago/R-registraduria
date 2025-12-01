import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import './Header.css';

const Header = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const menuRef = useRef(null);
  const buttonRef = useRef(null);

  const menuItems = [
    { path: '/reporte-departamento', label: '📊 Reporte Departamento' },
    { path: '/reporte-persona', label: '👥 Reporte Persona' }
  ];

  useEffect(() => {
    const handleClickOutside = (event) => {
      // Si el clic fue fuera del menú y del botón, cerrar el menú
      if (
        menuRef.current && 
        buttonRef.current &&
        !menuRef.current.contains(event.target) && 
        !buttonRef.current.contains(event.target)
      ) {
        setIsMenuOpen(false);
      }
    };

    // Agregar el event listener
    document.addEventListener('mousedown', handleClickOutside);
    
    // Limpiar el event listener
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const handleMenuToggle = (e) => {
    e.stopPropagation(); // Prevenir propagación del evento
    setIsMenuOpen(!isMenuOpen);
  };

  const handleMenuItemClick = (path) => {
    navigate(path);
    setIsMenuOpen(false);
  };

  return (
    <header className="header-container">
      <div className="header-content">
        <div className="header-inner">
          {/* Logo y Nombre */}
          <div className="header-logo-section">
            <div className="header-logo">
              <span className="header-logo-text">
                RG
              </span>
            </div>
            <div className="header-title-container">
              <h1 className="header-title">
                Registraduría Nacional
              </h1>
              <p className="header-subtitle">
                Sistema de Gestión Integral
              </p>
            </div>
          </div>

          {/* Menú desplegable */}
          <div className="header-menu-container">
            <button
              ref={buttonRef}
              onClick={handleMenuToggle}
              className="menu-button"
              type="button"
              aria-expanded={isMenuOpen}
              aria-haspopup="true"
            >
              <span className="menu-button-content">
                <span className="menu-button-icon">📈</span>
                <span>Reportes</span>
              </span>
              <svg 
                className={`menu-button-arrow ${isMenuOpen ? 'rotated' : ''}`}
                fill="none" 
                stroke="currentColor" 
                viewBox="0 0 24 24"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M19 9l-7 7-7-7" />
              </svg>
            </button>

            {isMenuOpen && (
              <>
                {/* Overlay para capturar clics fuera del menú */}
                <div 
                  className="menu-dropdown-overlay active"
                  onClick={() => setIsMenuOpen(false)}
                />
                
                <div 
                  ref={menuRef}
                  className="menu-dropdown"
                  role="menu"
                  aria-labelledby="menu-button"
                >
                  {menuItems.map((item, index) => (
                    <button
                      key={item.path}
                      onClick={() => handleMenuItemClick(item.path)}
                      className={`menu-item ${location.pathname === item.path ? 'active' : ''}`}
                      style={{ animationDelay: `${index * 100}ms` }}
                      role="menuitem"
                    >
                      <span className="menu-item-content">
                        {item.label}
                      </span>
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Efecto de partículas */}
      <div className="particles-container">
        <div className="particle-1"></div>
        <div className="particle-2"></div>
        <div className="particle-3"></div>
      </div>
    </header>
  );
};

export default Header;