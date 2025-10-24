import { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useConfig } from '../contexts/ConfigContext';
import Navbar from '../components/Navbar';
import { showInstallPrompt, canInstallPWA } from '../utils/pwa';
import axios from 'axios';
import { getImageUrl, getServerUrl } from '../config/constants';

function Dashboard() {
  const { user, isAuthenticated, logout, loading } = useAuth();
  const { config } = useConfig();
  const navigate = useNavigate();
  const [currentTime, setCurrentTime] = useState(new Date());
  const [stats, setStats] = useState({
    tareasPendientes: 0,
    tareasCompletadas: 0,
    eventosProximos: 0,
    notificaciones: 0
  });
  const [recentTasks, setRecentTasks] = useState([]);
  const [upcomingEvents, setUpcomingEvents] = useState([]);
  const [showInstallButton, setShowInstallButton] = useState(false);

  useEffect(() => {
    if (!loading && !isAuthenticated) {
      navigate('/login');
    } else if (!loading && isAuthenticated) {
      fetchStats();
    }
  }, [isAuthenticated, user, loading, navigate]);

  // Detectar si se puede instalar la PWA
  useEffect(() => {
    const checkInstallAvailability = () => {
      setShowInstallButton(canInstallPWA());
    };

    // Verificar inmediatamente
    checkInstallAvailability();

    // Escuchar eventos de instalación
    window.addEventListener('pwa-install-available', checkInstallAvailability);

    return () => {
      window.removeEventListener('pwa-install-available', checkInstallAvailability);
    };
  }, []);

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const fetchStats = async () => {
    try {
      // Obtener tareas
      const tasksResponse = await axios.get('/api/tasks');
      if (tasksResponse.data.success) {
        const tasks = tasksResponse.data.data;
        const pendientes = tasks.filter(t => t.status === 'pendiente' || t.status === 'en_progreso').length;
        const completadas = tasks.filter(t => t.status === 'completada').length;
        
        // Últimas 3 tareas más recientes
        const recent = tasks.slice(0, 3);
        
        setStats(prev => ({
          ...prev,
          tareasPendientes: pendientes,
          tareasCompletadas: completadas
        }));
        
        setRecentTasks(recent);
      }

      // Obtener notificaciones no leídas
      const notifResponse = await axios.get('/api/notifications?unread_only=true');
      if (notifResponse.data.success) {
        setStats(prev => ({
          ...prev,
          notificaciones: notifResponse.data.unread_count
        }));
      }

      // Obtener eventos próximos (próximos 30 días)
      const today = new Date().toISOString().split('T')[0];
      const futureDate = new Date();
      futureDate.setDate(futureDate.getDate() + 30);
      const endDate = futureDate.toISOString().split('T')[0];

      const eventsResponse = await axios.get('/api/calendar/events', {
        params: {
          start_date: today,
          end_date: endDate,
          type: 'events'
        }
      });

      if (eventsResponse.data.success) {
        const events = eventsResponse.data.data;
        setStats(prev => ({
          ...prev,
          eventosProximos: events.length
        }));
        
        // Solo los 3 primeros eventos próximos (ordenados por fecha)
        setUpcomingEvents(events.slice(0, 3));
      }
    } catch (error) {
      console.error('Error al obtener estadísticas:', error);
    }
  };

  // Mostrar loading mientras se verifica la autenticación
  if (loading) {
    return <div className="loading"><div className="spinner"></div></div>;
  }

  // Si no está autenticado, mostrar loading (será redirigido)
  if (!isAuthenticated) {
    return <div className="loading"><div className="spinner"></div></div>;
  }

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const handleInstallPWA = async () => {
    try {
      const installed = await showInstallPrompt();
      if (installed) {
        setShowInstallButton(false);
        alert('¡Aplicación instalada exitosamente!');
      }
    } catch (error) {
      console.error('Error al instalar PWA:', error);
    }
  };


  const getGreeting = () => {
    const hour = currentTime.getHours();
    if (hour < 12) return '¡Buenos días';
    if (hour < 19) return '¡Buenas tardes';
    return '¡Buenas noches';
  };

  const formatDate = (date) => {
    const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    return date.toLocaleDateString('es-ES', options);
  };

  const formatTime = (date) => {
    return date.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  };

  return (
    <div style={{
      minHeight: '100vh',
      background: `linear-gradient(135deg, ${config.color_primario || '#667eea'}CC 0%, ${config.color_secundario || '#764ba2'}CC 100%)`,
      position: 'relative'
    }}>
      {/* Navbar unificado */}
      <Navbar />

      {/* Contenido principal */}
      <main className="dashboard-main-content" style={{ padding: '3rem 0' }}>
        <div className="container">
          {/* Header con saludo y fecha */}
          <div style={{
            background: 'rgba(255, 255, 255, 0.95)',
            backdropFilter: 'blur(10px)',
            borderRadius: '20px',
            padding: '2.5rem',
            marginBottom: '2rem',
            boxShadow: '0 20px 60px rgba(0, 0, 0, 0.15)',
            border: '1px solid rgba(255, 255, 255, 0.3)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '2rem'
          }}>
            <style>{
              `@media (max-width: 768px) {
                .dashboard-header {
                  flex-direction: column !important;
                  text-align: center !important;
                  padding: 1rem !important;
                  gap: 1rem !important;
                }
                .dashboard-avatar {
                  width: 150px !important;
                  height: 150px !important;
                }
                .dashboard-time {
                  text-align: center !important;
                  align-items: center !important;
                  width: 100% !important;
                }
                .dashboard-greeting h1 {
                  font-size: 1.6rem !important;
                  white-space: nowrap !important;
                }
                .dashboard-greeting h2 {
                  font-size: 1.4rem !important;
                  white-space: nowrap !important;
                }
                .dashboard-role {
                  justify-content: center !important;
                  width: 100% !important;
                }
                .dashboard-main-content {
                  padding: 1rem 0 !important;
                }
              }`
            }</style>
            <div className="dashboard-header" style={{ display: 'flex', alignItems: 'center', gap: '2rem' }}>
              <div className="dashboard-avatar" style={{
                width: '100px',
                height: '100px',
                borderRadius: '50%',
                overflow: 'hidden',
                border: `4px solid ${config.color_primario || '#667eea'}`,
                boxShadow: `0 10px 30px ${config.color_primario || '#667eea'}40`,
                backgroundColor: '#f3f4f6',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}>
                {user?.avatar ? (
                  <img 
                    src={`${getImageUrl(user.avatar)}`} 
                    alt={user.nombres}
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  />
                ) : (
                  <span style={{ fontSize: '4rem' }}>👤</span>
                )}
              </div>
              
              <div>
                <div className="dashboard-greeting">
                  <h1 style={{ 
                    margin: 0, 
                    fontSize: '2.5rem', 
                    background: `linear-gradient(135deg, ${config.color_primario || '#667eea'}, ${config.color_secundario || '#764ba2'})`,
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                    fontWeight: '800',
                    letterSpacing: '-0.02em'
                  }}>
                    {getGreeting()}!
                  </h1>
                  <h2 style={{ 
                    margin: '0.25rem 0 0 0', 
                    fontSize: '2rem', 
                    background: `linear-gradient(135deg, ${config.color_primario || '#667eea'}, ${config.color_secundario || '#764ba2'})`,
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                    fontWeight: '700',
                    letterSpacing: '-0.02em'
                  }}>
                    {user?.nombres}
                  </h2>
                </div>
                <p style={{ 
                  margin: '0.5rem 0', 
                  fontSize: '1.1rem',
                  color: '#6b7280'
                }}>
                  {formatDate(currentTime)}
                </p>
                <div className="dashboard-role" style={{ display: 'flex', gap: '0.75rem', alignItems: 'center', marginTop: '0.75rem' }}>
                  <span style={{ 
                    padding: '0.5rem 1rem',
                    borderRadius: '8px',
                    fontSize: '0.9rem',
                    fontWeight: '600',
                    background: user?.rol === 'administrador' 
                      ? 'linear-gradient(135deg, #f87171, #dc2626)' 
                      : user?.rol === 'docente' 
                      ? 'linear-gradient(135deg, #60a5fa, #2563eb)' 
                      : 'linear-gradient(135deg, #34d399, #059669)',
                    color: 'white',
                    textTransform: 'capitalize',
                    boxShadow: '0 4px 15px rgba(0, 0, 0, 0.2)'
                  }}>
                    {user?.rol || 'Usuario'}
                  </span>
                </div>
              </div>
            </div>
            
            <div className="dashboard-time" style={{ 
              textAlign: 'right',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'flex-end',
              gap: '0.5rem'
            }}>
              <div style={{ 
                fontSize: '3rem', 
                fontWeight: '700',
                background: `linear-gradient(135deg, ${config.color_primario || '#667eea'}, ${config.color_secundario || '#764ba2'})`,
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                letterSpacing: '-0.02em'
              }}>
                {formatTime(currentTime)}
              </div>
              <div style={{ 
                fontSize: '1rem',
                color: '#6b7280',
                fontWeight: '500'
              }}>
                Hora actual
              </div>
            </div>
          </div>

          {/* Cards de estadísticas */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
            gap: '1.5rem',
            marginBottom: '2rem'
          }}>
            {[
              { icon: '📅', label: 'Eventos Próximos', value: stats.eventosProximos, gradient: 'linear-gradient(135deg, #667eea, #764ba2)', color: '#667eea' },
              { icon: '✅', label: 'Tareas Completadas', value: stats.tareasCompletadas, gradient: 'linear-gradient(135deg, #34d399, #059669)', color: '#10b981' },
              { icon: '⏰', label: 'Tareas Pendientes', value: stats.tareasPendientes, gradient: 'linear-gradient(135deg, #fbbf24, #f59e0b)', color: '#f59e0b' },
              { icon: '🔔', label: 'Notificaciones', value: stats.notificaciones, gradient: 'linear-gradient(135deg, #60a5fa, #2563eb)', color: '#3b82f6' }
            ].map((stat, index) => (
              <div key={index} style={{
                background: 'rgba(255, 255, 255, 0.95)',
                backdropFilter: 'blur(10px)',
                borderRadius: '16px',
                padding: '2rem',
                boxShadow: '0 10px 40px rgba(0, 0, 0, 0.1)',
                border: '1px solid rgba(255, 255, 255, 0.3)',
                transition: 'transform 0.3s, box-shadow 0.3s',
                cursor: 'pointer',
                position: 'relative',
                overflow: 'hidden',
                textAlign: 'center'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'translateY(-8px)';
                e.currentTarget.style.boxShadow = '0 20px 60px rgba(0, 0, 0, 0.15)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = '0 10px 40px rgba(0, 0, 0, 0.1)';
              }}
              >
                <div style={{
                  position: 'absolute',
                  top: '-50%',
                  right: '-20%',
                  width: '200px',
                  height: '200px',
                  background: stat.gradient,
                  borderRadius: '50%',
                  opacity: '0.1',
                  filter: 'blur(40px)'
                }} />
                
                <div style={{ 
                  fontSize: '3rem', 
                  marginBottom: '1rem',
                  position: 'relative',
                  zIndex: 1
                }}>
                  {stat.icon}
                </div>
                <h3 style={{ 
                  fontSize: '3rem', 
                  fontWeight: '800',
                  margin: '0.5rem 0',
                  background: stat.gradient,
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  position: 'relative',
                  zIndex: 1
                }}>
                  {stat.value}
                </h3>
                <p style={{ 
                  color: '#6b7280', 
                  fontSize: '1rem',
                  fontWeight: '500',
                  margin: 0,
                  position: 'relative',
                  zIndex: 1
                }}>
                  {stat.label}
                </p>
              </div>
            ))}
          </div>

          {/* Sección de contenido */}
          <div className="dashboard-content" style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))',
            gap: '2rem',
            marginBottom: '2rem'
          }}>
            <style>{
              `@media (max-width: 768px) {
                .dashboard-content {
                  grid-template-columns: 1fr !important;
                  gap: 1rem !important;
                }
                .dashboard-card {
                  padding: 1rem !important;
                  margin: 0 !important;
                  width: 100% !important;
                  max-width: 100% !important;
                  box-sizing: border-box !important;
                }
                .dashboard-content {
                  padding: 0 0.5rem !important;
                }
                .dashboard-card-content {
                  overflow-x: hidden !important;
                }
                .dashboard-event-item {
                  padding: 0.75rem !important;
                  margin: 0.5rem 0 !important;
                }
                .dashboard-event-details {
                  flex-wrap: wrap !important;
                  gap: 0.25rem !important;
                  font-size: 0.7rem !important;
                }
                .dashboard-task-item {
                  padding: 1rem !important;
                  margin: 0.5rem 0 !important;
                }
                .dashboard-task-details {
                  flex-wrap: wrap !important;
                  gap: 0.25rem !important;
                  font-size: 0.75rem !important;
                }
                .container {
                  padding: 0 1rem !important;
                  max-width: 100% !important;
                  box-sizing: border-box !important;
                }
              }`
            }</style>
            {/* Próximos eventos */}
            <div className="dashboard-card" style={{
              background: 'rgba(255, 255, 255, 0.95)',
              backdropFilter: 'blur(10px)',
              borderRadius: '20px',
              padding: '2rem',
              boxShadow: '0 10px 40px rgba(0, 0, 0, 0.1)',
              border: '1px solid rgba(255, 255, 255, 0.3)'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                <h2 style={{ 
                  margin: 0, 
                  fontSize: '1.5rem',
                  fontWeight: '700',
                  color: '#1f2937'
                }}>
                  📅 Próximos Eventos
                </h2>
                <Link to="/eventos" style={{ 
                  color: config.color_primario || '#667eea',
                  textDecoration: 'none',
                  fontWeight: '600',
                  fontSize: '0.9rem'
                }}>
                  Ver todos →
                </Link>
              </div>
              {upcomingEvents.length === 0 ? (
                <div style={{
                  padding: '3rem',
                  textAlign: 'center',
                  color: '#9ca3af',
                  background: 'rgba(249, 250, 251, 0.5)',
                  borderRadius: '12px',
                  border: '2px dashed #e5e7eb'
                }}>
                  <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>📭</div>
                  <p style={{ margin: 0, fontSize: '1.1rem' }}>No hay eventos próximos</p>
                  <Link to="/calendario" style={{
                    display: 'inline-block',
                    marginTop: '1rem',
                    padding: '0.75rem 1.5rem',
                    background: '#3b82f6',
                    color: 'white',
                    textDecoration: 'none',
                    borderRadius: '8px',
                    fontWeight: '600',
                    boxShadow: '0 4px 15px rgba(59, 130, 246, 0.4)',
                    transition: 'transform 0.2s'
                  }}
                  onMouseEnter={(e) => e.target.style.transform = 'translateY(-2px)'}
                  onMouseLeave={(e) => e.target.style.transform = 'translateY(0)'}
                  >
                    Crear evento
                  </Link>
                </div>
              ) : (
                <div className="dashboard-card-content" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  {upcomingEvents.map(event => (
                    <Link
                      key={event.id}
                      to="/calendario"
                      className="dashboard-event-item"
                      style={{
                        textDecoration: 'none',
                        display: 'block',
                        padding: '1rem',
                        background: event.color ? `${event.color}15` : '#f0fdf4',
                        borderLeft: `4px solid ${event.color || '#22c55e'}`,
                        borderRadius: '8px',
                        transition: 'transform 0.2s, box-shadow 0.2s',
                        boxShadow: '0 2px 8px rgba(0, 0, 0, 0.05)'
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.transform = 'translateX(4px)';
                        e.currentTarget.style.boxShadow = '0 4px 12px rgba(0, 0, 0, 0.1)';
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.transform = 'translateX(0)';
                        e.currentTarget.style.boxShadow = '0 2px 8px rgba(0, 0, 0, 0.05)';
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.5rem' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                          <span style={{ fontSize: '1.2rem' }}>🎉</span>
                          <h4 style={{ margin: 0, color: '#1f2937', fontSize: '1rem', fontWeight: '600' }}>
                            {event.title}
                          </h4>
                        </div>
                        {event.todo_el_dia && (
                          <span style={{
                            fontSize: '0.75rem',
                            padding: '0.25rem 0.5rem',
                            background: 'rgba(59, 130, 246, 0.1)',
                            color: '#3b82f6',
                            borderRadius: '12px',
                            fontWeight: '600'
                          }}>
                            Todo el día
                          </span>
                        )}
                      </div>
                      {event.description && (
                        <p style={{
                          margin: '0 0 0.5rem 0',
                          fontSize: '0.875rem',
                          color: '#6b7280',
                          display: '-webkit-box',
                          WebkitLineClamp: 2,
                          WebkitBoxOrient: 'vertical',
                          overflow: 'hidden'
                        }}>
                          {event.description}
                        </p>
                      )}
                      <div className="dashboard-event-details" style={{ display: 'flex', gap: '1rem', fontSize: '0.8rem', color: '#9ca3af' }}>
                        <span>📅 {new Date(event.date).toLocaleDateString('es-ES', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
                        {event.ubicacion && <span>📍 {event.ubicacion}</span>}
                        {event.attendees && event.attendees.length > 0 && (
                          <span>👥 {event.attendees.length} asistente{event.attendees.length > 1 ? 's' : ''}</span>
                        )}
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </div>

            {/* Tareas recientes */}
            <div className="dashboard-card" style={{
              background: 'rgba(255, 255, 255, 0.95)',
              backdropFilter: 'blur(10px)',
              borderRadius: '20px',
              padding: '2rem',
              boxShadow: '0 10px 40px rgba(0, 0, 0, 0.1)',
              border: '1px solid rgba(255, 255, 255, 0.3)'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                <h2 style={{ 
                  margin: 0, 
                  fontSize: '1.5rem',
                  fontWeight: '700',
                  color: '#1f2937'
                }}>
                  ✅ Tareas Recientes
                </h2>
                <Link to="/tareas" style={{ 
                  color: config.color_primario || '#667eea',
                  textDecoration: 'none',
                  fontWeight: '600',
                  fontSize: '0.9rem'
                }}>
                  Ver todas →
                </Link>
              </div>
              {recentTasks.length === 0 ? (
                <div style={{
                  padding: '3rem',
                  textAlign: 'center',
                  color: '#9ca3af',
                  background: 'rgba(249, 250, 251, 0.5)',
                  borderRadius: '12px',
                  border: '2px dashed #e5e7eb'
                }}>
                  <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>📝</div>
                  <p style={{ margin: 0, fontSize: '1.1rem' }}>No hay tareas registradas</p>
                  <Link to="/tareas" style={{
                    display: 'inline-block',
                    marginTop: '1rem',
                    padding: '0.75rem 1.5rem',
                    background: '#3b82f6',
                    color: 'white',
                    textDecoration: 'none',
                    borderRadius: '8px',
                    fontWeight: '600',
                    boxShadow: '0 4px 15px rgba(59, 130, 246, 0.4)',
                    transition: 'transform 0.2s'
                  }}
                  onMouseEnter={(e) => e.target.style.transform = 'translateY(-2px)'}
                  onMouseLeave={(e) => e.target.style.transform = 'translateY(0)'}
                  >
                    Crear tarea
                  </Link>
                </div>
              ) : (
                <div className="dashboard-card-content" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  {recentTasks.map(task => (
                    <div 
                      key={task.id}
                      className="dashboard-task-item"
                      style={{
                        padding: '1.25rem',
                        background: 'white',
                        borderRadius: '12px',
                        border: '1px solid #e5e7eb',
                        boxShadow: '0 2px 8px rgba(0, 0, 0, 0.05)',
                        transition: 'all 0.2s'
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.transform = 'translateY(-2px)';
                        e.currentTarget.style.boxShadow = '0 4px 12px rgba(0, 0, 0, 0.1)';
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.transform = 'translateY(0)';
                        e.currentTarget.style.boxShadow = '0 2px 8px rgba(0, 0, 0, 0.05)';
                      }}
                    >
                      {/* Título de la tarea */}
                      <div style={{ 
                        fontWeight: '600', 
                        color: '#1f2937',
                        marginBottom: '0.75rem',
                        fontSize: '1rem',
                        lineHeight: '1.4'
                      }}>
                        {task.title}
                      </div>

                      {/* Información de la tarea */}
                      <div className="dashboard-task-details" style={{ 
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        flexWrap: 'wrap',
                        gap: '0.5rem'
                      }}>
                        {/* Información izquierda */}
                        <div style={{ 
                          display: 'flex',
                          gap: '1rem',
                          alignItems: 'center',
                          flexWrap: 'wrap'
                        }}>
                          {/* Proyecto */}
                          {task.project_name && (
                            <div style={{ 
                              display: 'flex', 
                              alignItems: 'center', 
                              gap: '0.5rem',
                              padding: '0.25rem 0.75rem',
                              background: '#f3f4f6',
                              borderRadius: '20px',
                              fontSize: '0.85rem',
                              color: '#374151'
                            }}>
                              <div style={{
                                width: '8px',
                                height: '8px',
                                borderRadius: '50%',
                                background: task.project_color || '#6b7280'
                              }} />
                              {task.project_name}
                            </div>
                          )}

                          {/* Fecha */}
                          {task.due_date && (
                            <div style={{
                              display: 'flex',
                              alignItems: 'center',
                              gap: '0.25rem',
                              fontSize: '0.85rem',
                              color: '#6b7280'
                            }}>
                              📅 {new Date(task.due_date).toLocaleDateString('es-ES', { day: 'numeric', month: 'short' })}
                            </div>
                          )}

                          {/* Asignados */}
                          {task.assignee_count > 0 && (
                            <div style={{
                              display: 'flex',
                              alignItems: 'center',
                              gap: '0.25rem',
                              fontSize: '0.85rem',
                              color: '#6b7280'
                            }}>
                              👥 {task.assignee_count}
                            </div>
                          )}
                        </div>

                        {/* Estado y prioridad */}
                        <div style={{ 
                          display: 'flex', 
                          gap: '0.5rem', 
                          alignItems: 'center' 
                        }}>
                          {/* Estado */}
                          <div style={{
                            padding: '0.25rem 0.75rem',
                            borderRadius: '20px',
                            fontSize: '0.8rem',
                            fontWeight: '600',
                            background: task.status === 'completada' ? '#dcfce7' : 
                                       task.status === 'en_progreso' ? '#dbeafe' : 
                                       task.status === 'cancelada' ? '#fee2e2' : '#f3f4f6',
                            color: task.status === 'completada' ? '#166534' : 
                                   task.status === 'en_progreso' ? '#1e40af' : 
                                   task.status === 'cancelada' ? '#dc2626' : '#6b7280'
                          }}>
                            {task.status === 'completada' ? '✅ Completada' : 
                             task.status === 'en_progreso' ? '🔄 En Progreso' : 
                             task.status === 'cancelada' ? '❌ Cancelada' : '⏳ Pendiente'}
                          </div>

                          {/* Prioridad */}
                          {task.priority === 'urgente' && (
                            <div style={{
                              padding: '0.25rem 0.5rem',
                              background: '#fef2f2',
                              color: '#dc2626',
                              borderRadius: '20px',
                              fontSize: '0.8rem',
                              fontWeight: '600'
                            }}>
                              🔥 Urgente
                            </div>
                          )}
                          {task.priority === 'alta' && (
                            <div style={{
                              padding: '0.25rem 0.5rem',
                              background: '#fef2f2',
                              color: '#dc2626',
                              borderRadius: '20px',
                              fontSize: '0.8rem',
                              fontWeight: '600'
                            }}>
                              🔴 Alta
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Accesos rápidos */}
          <div style={{
            background: 'rgba(255, 255, 255, 0.95)',
            backdropFilter: 'blur(10px)',
            borderRadius: '20px',
            padding: '2.5rem',
            boxShadow: '0 10px 40px rgba(0, 0, 0, 0.1)',
            border: '1px solid rgba(255, 255, 255, 0.3)',
            textAlign: 'center'
          }}>
            <h2 style={{ 
              marginBottom: '1.5rem',
              fontSize: '1.75rem',
              fontWeight: '700',
              color: '#1f2937'
            }}>
              🚀 Accesos Rápidos
            </h2>
            <p style={{ 
              color: '#6b7280', 
              marginBottom: '2rem',
              fontSize: '1.1rem'
            }}>
              Accede rápidamente a las funciones principales del sistema
            </p>
            <div style={{ 
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
              gap: '1rem'
            }}>
              {[
                { to: '/calendario', icon: '📅', label: 'Ver Calendario', color: '#667eea' },
                { to: '/eventos', icon: '🎯', label: 'Gestionar Eventos', color: '#f59e0b' },
                { to: '/tareas', icon: '✅', label: 'Gestionar Tareas', color: '#10b981' },
                { to: '/reportes', icon: '📊', label: 'Generar Reportes', color: '#8b5cf6' }
              ].map((item, index) => (
                <Link 
                  key={index}
                  to={item.to} 
                  style={{
                    padding: '1.5rem',
                    background: 'white',
                    borderRadius: '12px',
                    textDecoration: 'none',
                    color: '#1f2937',
                    fontWeight: '600',
                    boxShadow: '0 4px 20px rgba(0, 0, 0, 0.08)',
                    transition: 'all 0.3s',
                    border: '2px solid transparent',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: '0.75rem'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.transform = 'translateY(-4px)';
                    e.currentTarget.style.boxShadow = '0 8px 30px rgba(0, 0, 0, 0.12)';
                    e.currentTarget.style.borderColor = item.color;
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = 'translateY(0)';
                    e.currentTarget.style.boxShadow = '0 4px 20px rgba(0, 0, 0, 0.08)';
                    e.currentTarget.style.borderColor = 'transparent';
                  }}
                >
                  <div style={{ fontSize: '2.5rem' }}>{item.icon}</div>
                  <span>{item.label}</span>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

export default Dashboard;


