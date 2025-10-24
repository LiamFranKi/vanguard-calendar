import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useConfig } from '../contexts/ConfigContext';
import { getImageUrl } from '../config/constants';
import NotificationBell from './NotificationBell';
import { showInstallPrompt, canInstallPWA } from '../utils/pwa';

const Navbar = () => {
  const { user, logout } = useAuth();
  const { config } = useConfig();
  const location = useLocation();
  const navigate = useNavigate();
  const [showInstallButton, setShowInstallButton] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);
  const [isTablet, setIsTablet] = useState(window.innerWidth >= 768 && window.innerWidth < 1024);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const handleInstallPWA = () => {
    showInstallPrompt();
  };

  const toggleMobileMenu = () => {
    setIsMobileMenuOpen(!isMobileMenuOpen);
  };

  const closeMobileMenu = () => {
    setIsMobileMenuOpen(false);
  };

  useEffect(() => {
    const checkInstallability = async () => {
      const canInstall = await canInstallPWA();
      setShowInstallButton(canInstall);
    };
    
    checkInstallability();
  }, []);

  // Detectar cambios de tamaño de pantalla
  useEffect(() => {
    const handleResize = () => {
      const width = window.innerWidth;
      setIsMobile(width < 768);
      setIsTablet(width >= 768 && width < 1024);
      
      if (width >= 768) {
        setIsMobileMenuOpen(false);
      }
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Cerrar menú móvil al cambiar de ruta
  useEffect(() => {
    closeMobileMenu();
  }, [location.pathname]);

  const isActive = (path) => {
    return location.pathname === path;
  };

  const getLinkStyle = (path) => {
    const baseStyle = {
      textDecoration: 'none',
      fontWeight: '500',
      padding: '0.5rem 0.75rem',
      borderRadius: '6px',
      transition: 'all 0.3s ease',
      whiteSpace: 'nowrap',
      position: 'relative',
      overflow: 'hidden'
    };

    if (isActive(path)) {
      return {
        ...baseStyle,
        color: '#1f2937',
        fontWeight: '600',
        backgroundColor: 'rgba(59, 130, 246, 0.1)',
        borderBottom: '2px solid #3b82f6',
        transform: 'translateY(-1px)',
        boxShadow: '0 2px 8px rgba(59, 130, 246, 0.2)'
      };
    }

    return {
      ...baseStyle,
      color: '#6b7280'
    };
  };

  // Componente para enlaces de navegación
  const NavLink = ({ to, children, onClick }) => (
    <Link 
      to={to} 
      style={getLinkStyle(to)}
      onClick={onClick}
      onMouseEnter={(e) => {
        if (!isActive(to)) {
          e.target.style.backgroundColor = 'rgba(59, 130, 246, 0.08)';
          e.target.style.color = '#3b82f6';
          e.target.style.transform = 'translateY(-1px)';
          e.target.style.boxShadow = '0 2px 8px rgba(59, 130, 246, 0.15)';
        }
      }}
      onMouseLeave={(e) => {
        if (!isActive(to)) {
          e.target.style.backgroundColor = 'transparent';
          e.target.style.color = '#6b7280';
          e.target.style.transform = 'translateY(0)';
          e.target.style.boxShadow = 'none';
        }
      }}
    >
      {children}
    </Link>
  );

  // Componente para botones de acción
  const ActionButton = ({ onClick, title, children }) => (
    <button 
      onClick={onClick}
      style={{ 
        background: 'none',
        border: 'none',
        fontSize: '1.5rem',
        cursor: 'pointer',
        transition: 'transform 0.2s',
        padding: '0.25rem',
        borderRadius: '6px'
      }}
      onMouseEnter={(e) => e.target.style.transform = 'scale(1.2)'}
      onMouseLeave={(e) => e.target.style.transform = 'scale(1)'}
      title={title}
    >
      {children}
    </button>
  );

  return (
    <>
      <nav style={{
        background: 'rgba(255, 255, 255, 0.95)',
        backdropFilter: 'blur(10px)',
        boxShadow: '0 4px 30px rgba(0, 0, 0, 0.1)',
        padding: '1rem 0',
        position: 'sticky',
        top: 0,
        zIndex: 100,
        borderBottom: '1px solid rgba(255, 255, 255, 0.3)'
      }}>
        <div className="container" style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          maxWidth: '1200px',
          margin: '0 auto',
          padding: '0 1rem'
        }}>
          {/* Logo y nombre */}
          <Link to="/dashboard" style={{
            fontSize: '1.5rem',
            fontWeight: '700',
            textDecoration: 'none',
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            color: '#1f2937',
            whiteSpace: 'nowrap',
            flex: '1'
          }}>
            {config.logo ? (
              <img 
                src={`${getImageUrl(config.logo)}`} 
                alt="Logo" 
                style={{ 
                  width: '45px', 
                  height: '45px', 
                  objectFit: 'contain'
                }} 
              />
            ) : (
              <span style={{ fontSize: '2.2rem' }}>📅</span>
            )}
            <span style={{ 
              whiteSpace: 'nowrap',
              display: isMobile ? 'inline' : 'inline',
              fontSize: isMobile ? '1rem' : isTablet ? '1.2rem' : '1.5rem'
            }}>
              {config.nombre_proyecto}
            </span>
          </Link>
          
          {/* Menú de escritorio - OCULTO EN MÓVIL */}
          <div style={{ 
            display: !isMobile ? 'flex' : 'none', 
            gap: isTablet ? '0.1rem' : '0.25rem', 
            alignItems: 'center' 
          }}>
            {/* En tablets, mostrar menos elementos en horizontal */}
            {!isTablet && (
              <>
                <NavLink to="/dashboard">Dashboard</NavLink>
                <NavLink to="/calendario">Calendario</NavLink>
                <NavLink to="/eventos">Eventos</NavLink>
                <NavLink to="/tareas">Tareas</NavLink>
                <NavLink to="/reportes">Reportes</NavLink>
              </>
            )}
            
            {/* En tablets, mostrar solo elementos principales */}
            {isTablet && (
              <>
                <NavLink to="/dashboard">📊</NavLink>
                <NavLink to="/calendario">📅</NavLink>
                <NavLink to="/eventos">🎉</NavLink>
                <NavLink to="/tareas">✅</NavLink>
                <NavLink to="/reportes">📈</NavLink>
              </>
            )}
            
            {/* Menú de administrador */}
            {user?.rol === 'administrador' && !isTablet && (
              <>
                <NavLink to="/users">Usuarios</NavLink>
                <NavLink to="/settings">Configuración</NavLink>
              </>
            )}
            
            {/* Iconos de acción */}
            <div style={{ display: 'flex', alignItems: 'center', gap: isTablet ? '0.1rem' : '0.25rem', marginLeft: isTablet ? '0.5rem' : '0.75rem' }}>
              {/* En tablets, agregar botón de menú para opciones adicionales */}
              {isTablet && user?.rol === 'administrador' && (
                <ActionButton onClick={toggleMobileMenu} title="Más opciones">
                  ⚙️
                </ActionButton>
              )}
              
              <ActionButton onClick={() => navigate('/profile')} title="Mi Perfil">
                👤
              </ActionButton>
              
              <NotificationBell />

              {showInstallButton && (
                <ActionButton onClick={handleInstallPWA} title="Instalar App">
                  📱
                </ActionButton>
              )}

              <ActionButton onClick={handleLogout} title="Cerrar Sesión">
                🔒
              </ActionButton>
            </div>
          </div>

          {/* Botón hamburguesa - SOLO EN MÓVIL */}
          <div style={{ 
            display: isMobile ? 'flex' : 'none', 
            alignItems: 'center', 
            gap: '0.5rem' 
          }}>
            <NotificationBell />
            
            <button
              onClick={toggleMobileMenu}
              style={{
                background: 'none',
                border: 'none',
                fontSize: '1.5rem',
                cursor: 'pointer',
                padding: '0.5rem',
                borderRadius: '6px',
                transition: 'all 0.3s ease'
              }}
              onMouseEnter={(e) => {
                e.target.style.backgroundColor = 'rgba(59, 130, 246, 0.1)';
                e.target.style.transform = 'scale(1.1)';
              }}
              onMouseLeave={(e) => {
                e.target.style.backgroundColor = 'transparent';
                e.target.style.transform = 'scale(1)';
              }}
              title="Menú"
            >
              {isMobileMenuOpen ? '✕' : '☰'}
            </button>
          </div>
        </div>
      </nav>

      {/* Menú móvil/tablet desplegable */}
      {isMobileMenuOpen && (
        <div style={{
          position: 'fixed',
          top: '80px',
          left: 0,
          right: 0,
          background: 'rgba(255, 255, 255, 0.98)',
          backdropFilter: 'blur(10px)',
          boxShadow: '0 8px 32px rgba(0, 0, 0, 0.1)',
          zIndex: 99,
          borderBottom: '1px solid rgba(255, 255, 255, 0.3)',
          animation: 'slideDown 0.3s ease-out'
        }}>
          <div style={{
            padding: '1rem',
            display: 'flex',
            flexDirection: 'column',
            gap: '0.5rem'
          }}>
            <NavLink to="/dashboard" onClick={closeMobileMenu}>
              📊 Dashboard
            </NavLink>
            <NavLink to="/calendario" onClick={closeMobileMenu}>
              📅 Calendario
            </NavLink>
            <NavLink to="/eventos" onClick={closeMobileMenu}>
              🎉 Eventos
            </NavLink>
            <NavLink to="/tareas" onClick={closeMobileMenu}>
              ✅ Tareas
            </NavLink>
            <NavLink to="/reportes" onClick={closeMobileMenu}>
              📈 Reportes
            </NavLink>
            
            {/* Menú de administrador en móvil/tablet */}
            {user?.rol === 'administrador' && (
              <>
                <div style={{
                  height: '1px',
                  background: 'rgba(0, 0, 0, 0.1)',
                  margin: '0.5rem 0'
                }} />
                <NavLink to="/users" onClick={closeMobileMenu}>
                  👥 Usuarios
                </NavLink>
                <NavLink to="/settings" onClick={closeMobileMenu}>
                  ⚙️ Configuración
                </NavLink>
              </>
            )}
            
            {/* Acciones en móvil */}
            <div style={{
              height: '1px',
              background: 'rgba(0, 0, 0, 0.1)',
              margin: '0.5rem 0'
            }} />
            
            <button
              onClick={() => {
                navigate('/profile');
                closeMobileMenu();
              }}
              style={{
                ...getLinkStyle('/profile'),
                background: 'none',
                border: 'none',
                textAlign: 'left',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem'
              }}
            >
              👤 Mi Perfil
            </button>

            {showInstallButton && (
              <button
                onClick={() => {
                  handleInstallPWA();
                  closeMobileMenu();
                }}
                style={{
                  ...getLinkStyle('/install'),
                  background: 'none',
                  border: 'none',
                  textAlign: 'left',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem'
                }}
              >
                📱 Instalar App
              </button>
            )}

            <button
              onClick={() => {
                handleLogout();
                closeMobileMenu();
              }}
              style={{
                ...getLinkStyle('/logout'),
                background: 'none',
                border: 'none',
                textAlign: 'left',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem',
                color: '#dc2626'
              }}
            >
              🔒 Cerrar Sesión
            </button>
          </div>
        </div>
      )}

      {/* Overlay para cerrar menú móvil */}
      {isMobileMenuOpen && (
        <div
          onClick={closeMobileMenu}
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: 'rgba(0, 0, 0, 0.3)',
            zIndex: 98
          }}
        />
      )}

      {/* CSS para animación */}
      <style jsx>{`
        @keyframes slideDown {
          from {
            opacity: 0;
            transform: translateY(-20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
      `}</style>
    </>
  );
};

export default Navbar;
