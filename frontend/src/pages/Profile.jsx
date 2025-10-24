import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import PushNotificationManager from '../components/PushNotificationManager';
import { useConfig } from '../contexts/ConfigContext';
import Navbar from '../components/Navbar';
import axios from 'axios';
import Swal from 'sweetalert2';
import { getImageUrl, getServerUrl } from '../config/constants';

function Profile() {
  const [formData, setFormData] = useState({
    nombres: '',
    apellidos: '',
    email: '',
    telefono: '',
    clave: '',
    confirmarClave: ''
  });
  const { config } = useConfig();
  const [avatar, setAvatar] = useState(null);
  const [avatarPreview, setAvatarPreview] = useState(null);
  const [loading, setLoading] = useState(true);
  const { user, logout, isAuthenticated, loading: authLoading, updateUser } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      navigate('/login');
    } else if (!authLoading && isAuthenticated) {
      fetchProfile();
    }
  }, [isAuthenticated, navigate, authLoading]);

  const fetchProfile = async () => {
    try {
      const response = await axios.get('/api/profile/me');
      const userData = response.data.user;
      setFormData({
        nombres: userData.nombres,
        apellidos: userData.apellidos,
        email: userData.email || '',
        telefono: userData.telefono || '',
        clave: '',
        confirmarClave: ''
      });
      if (userData.avatar) {
        setAvatarPreview(`${getImageUrl(userData.avatar)}`);
      }
      setLoading(false);
    } catch (error) {
      console.error('Error al obtener perfil:', error);
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleAvatarChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        Swal.fire({
          icon: 'error',
          title: 'Error',
          text: 'El archivo es demasiado grande. Máximo 5MB'
        });
        return;
      }
      setAvatar(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setAvatarPreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (formData.clave && formData.clave !== formData.confirmarClave) {
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: 'Las contraseñas no coinciden'
      });
      return;
    }

    try {
      const dataToSend = {
        nombres: formData.nombres,
        apellidos: formData.apellidos,
        email: formData.email,
        telefono: formData.telefono
      };

      if (formData.clave) {
        dataToSend.clave = formData.clave;
      }

      await axios.put('/api/profile/me', dataToSend);

      if (avatar) {
        const formDataFile = new FormData();
        formDataFile.append('avatar', avatar);
        await axios.post('/api/profile/avatar', formDataFile);
      }

      Swal.fire({
        icon: 'success',
        title: '¡Éxito!',
        text: 'Perfil actualizado correctamente'
      });

      setFormData({
        ...formData,
        clave: '',
        confirmarClave: ''
      });
      setAvatar(null);
      fetchProfile();
      await updateUser();
    } catch (error) {
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: error.response?.data?.message || 'Error al actualizar el perfil'
      });
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  // Mostrar loading mientras se verifica la autenticación
  if (authLoading || loading) {
    return <div className="loading"><div className="spinner"></div></div>;
  }

  // Si no está autenticado, mostrar loading (será redirigido)
  if (!isAuthenticated) {
    return <div className="loading"><div className="spinner"></div></div>;
  }

  return (
    <div style={{
      minHeight: '100vh',
      background: `linear-gradient(135deg, ${config.color_primario || '#667eea'}CC 0%, ${config.color_secundario || '#764ba2'}CC 100%)`,
      position: 'relative'
    }}>
      <style>{`
        @media (max-width: 768px) {
          .profile-container {
            padding: 1rem !important;
            max-width: 100% !important;
          }
          .profile-title {
            font-size: 1.8rem !important;
            padding: 1rem !important;
            margin-bottom: 1rem !important;
          }
          .profile-cards-grid {
            grid-template-columns: 1fr !important;
            gap: 1rem !important;
            margin-bottom: 1rem !important;
          }
          .profile-card {
            padding: 1.5rem !important;
            margin: 0 !important;
            width: 100% !important;
            max-width: 100% !important;
            box-sizing: border-box !important;
          }
          .profile-card-title {
            font-size: 1.2rem !important;
            margin-bottom: 1.5rem !important;
          }
          .profile-form-fields {
            gap: 1rem !important;
          }
          .profile-field-label {
            font-size: 0.9rem !important;
            margin-bottom: 0.4rem !important;
          }
          .profile-field-input {
            font-size: 0.9rem !important;
            padding: 0.6rem 0.8rem !important;
          }
          .profile-avatar-section {
            margin-bottom: 1.5rem !important;
          }
          .profile-avatar-preview {
            width: 150px !important;
            height: 150px !important;
            margin-bottom: 1rem !important;
          }
          .profile-avatar-button {
            font-size: 0.9rem !important;
            padding: 0.75rem 1.5rem !important;
          }
          .profile-avatar-info {
            font-size: 0.8rem !important;
            margin-top: 0.5rem !important;
          }
          .profile-password-grid {
            grid-template-columns: 1fr !important;
            gap: 1rem !important;
          }
          .profile-buttons {
            flex-direction: column !important;
            gap: 1rem !important;
            align-items: stretch !important;
            margin-top: 2rem !important;
          }
          .profile-button {
            width: 100% !important;
            justify-content: center !important;
            font-size: 1rem !important;
            padding: 1rem !important;
          }
        }
      `}</style>
      {/* Navbar unificado */}
      <Navbar />

      {/* Contenido principal */}
      <main style={{ padding: '3rem 0' }}>
        <div className="container profile-container">
          {/* Título de página */}
          <div style={{
            marginBottom: '2rem'
          }}>
            <h1 className="profile-title" style={{ 
              margin: 0, 
              fontSize: '2.5rem', 
              background: 'rgba(255, 255, 255, 0.95)',
              backdropFilter: 'blur(10px)',
              padding: '1.5rem 2rem',
              borderRadius: '16px',
              boxShadow: '0 10px 40px rgba(0, 0, 0, 0.1)',
              border: '1px solid rgba(255, 255, 255, 0.3)',
              color: '#1f2937',
              fontWeight: '800'
            }}>
              👤 Mi Perfil
            </h1>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="profile-cards-grid" style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))',
              gap: '2rem',
              marginBottom: '2rem'
            }}>
              {/* Card: Avatar */}
              <div className="profile-card" style={{
                background: 'rgba(255, 255, 255, 0.95)',
                backdropFilter: 'blur(10px)',
                borderRadius: '20px',
                padding: '2.5rem',
                boxShadow: '0 10px 40px rgba(0, 0, 0, 0.1)',
                border: '1px solid rgba(255, 255, 255, 0.3)',
                textAlign: 'center'
              }}>
                <h2 className="profile-card-title" style={{ 
                  marginBottom: '2rem',
                  fontSize: '1.5rem',
                  fontWeight: '700',
                  color: '#1f2937'
                }}>
                  📸 Foto de Perfil
                </h2>
                
                <div className="profile-avatar-section" style={{
                  width: '200px',
                  height: '200px',
                  margin: '0 auto 2rem',
                  borderRadius: '50%',
                  overflow: 'hidden',
                  border: `4px solid ${config.color_primario || '#667eea'}`,
                  boxShadow: `0 10px 30px ${config.color_primario || '#667eea'}40`,
                  backgroundColor: '#f3f4f6',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}>
                  {avatarPreview ? (
                    <img 
                      src={avatarPreview} 
                      alt="Avatar" 
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    />
                  ) : (
                    <span style={{ fontSize: '5rem' }}>👤</span>
                  )}
                </div>

                <input
                  type="file"
                  id="avatar"
                  accept="image/*"
                  onChange={handleAvatarChange}
                  style={{ display: 'none' }}
                />
                <label 
                  htmlFor="avatar" 
                  className="profile-avatar-button"
                  style={{ 
                    display: 'inline-block',
                    padding: '0.75rem 2rem',
                    background: '#3b82f6',
                    color: 'white',
                    borderRadius: '10px',
                    fontWeight: '600',
                    cursor: 'pointer',
                    boxShadow: '0 4px 15px rgba(59, 130, 246, 0.4)',
                    transition: 'transform 0.2s',
                    border: 'none'
                  }}
                  onMouseEnter={(e) => e.target.style.transform = 'translateY(-2px)'}
                  onMouseLeave={(e) => e.target.style.transform = 'translateY(0)'}
                >
                  📷 Cambiar Foto
                </label>
                <p className="profile-avatar-info" style={{ 
                  marginTop: '1.5rem', 
                  fontSize: '0.875rem', 
                  color: '#6b7280',
                  lineHeight: '1.6'
                }}>
                  Tamaño máximo: 5MB<br />
                  Formatos: JPG, PNG, GIF, WEBP
                </p>
              </div>

              {/* Card: Información Personal */}
              <div className="profile-card" style={{
                background: 'rgba(255, 255, 255, 0.95)',
                backdropFilter: 'blur(10px)',
                borderRadius: '20px',
                padding: '2.5rem',
                boxShadow: '0 10px 40px rgba(0, 0, 0, 0.1)',
                border: '1px solid rgba(255, 255, 255, 0.3)'
              }}>
                <h2 className="profile-card-title" style={{ 
                  marginBottom: '2rem',
                  fontSize: '1.5rem',
                  fontWeight: '700',
                  color: '#1f2937'
                }}>
                  📋 Información Personal
                </h2>

                <div className="profile-form-fields" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                  <div>
                    <label className="profile-field-label" style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '600', color: '#374151' }}>
                      Nombres *
                    </label>
                    <input
                      type="text"
                      name="nombres"
                      value={formData.nombres}
                      onChange={handleInputChange}
                      required
                      className="profile-field-input"
                      style={{
                        width: '100%',
                        padding: '0.75rem 1rem',
                        borderRadius: '10px',
                        border: '2px solid #e5e7eb',
                        fontSize: '1rem',
                        transition: 'border-color 0.2s',
                        outline: 'none'
                      }}
                      onFocus={(e) => e.target.style.borderColor = config.color_primario || '#667eea'}
                      onBlur={(e) => e.target.style.borderColor = '#e5e7eb'}
                    />
                  </div>

                  <div>
                    <label className="profile-field-label" style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '600', color: '#374151' }}>
                      Apellidos *
                    </label>
                    <input
                      type="text"
                      name="apellidos"
                      value={formData.apellidos}
                      onChange={handleInputChange}
                      required
                      className="profile-field-input"
                      style={{
                        width: '100%',
                        padding: '0.75rem 1rem',
                        borderRadius: '10px',
                        border: '2px solid #e5e7eb',
                        fontSize: '1rem',
                        transition: 'border-color 0.2s',
                        outline: 'none'
                      }}
                      onFocus={(e) => e.target.style.borderColor = config.color_primario || '#667eea'}
                      onBlur={(e) => e.target.style.borderColor = '#e5e7eb'}
                    />
                  </div>

                  <div>
                    <label className="profile-field-label" style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '600', color: '#374151' }}>
                      Email
                    </label>
                    <input
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleInputChange}
                      className="profile-field-input"
                      style={{
                        width: '100%',
                        padding: '0.75rem 1rem',
                        borderRadius: '10px',
                        border: '2px solid #e5e7eb',
                        fontSize: '1rem',
                        transition: 'border-color 0.2s',
                        outline: 'none'
                      }}
                      onFocus={(e) => e.target.style.borderColor = config.color_primario || '#667eea'}
                      onBlur={(e) => e.target.style.borderColor = '#e5e7eb'}
                    />
                  </div>

                  <div>
                    <label className="profile-field-label" style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '600', color: '#374151' }}>
                      Teléfono
                    </label>
                    <input
                      type="tel"
                      name="telefono"
                      value={formData.telefono}
                      onChange={handleInputChange}
                      className="profile-field-input"
                      style={{
                        width: '100%',
                        padding: '0.75rem 1rem',
                        borderRadius: '10px',
                        border: '2px solid #e5e7eb',
                        fontSize: '1rem',
                        transition: 'border-color 0.2s',
                        outline: 'none'
                      }}
                      onFocus={(e) => e.target.style.borderColor = config.color_primario || '#667eea'}
                      onBlur={(e) => e.target.style.borderColor = '#e5e7eb'}
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Card: Cambiar Contraseña */}
            <div className="profile-card" style={{
              background: 'rgba(255, 255, 255, 0.95)',
              backdropFilter: 'blur(10px)',
              borderRadius: '20px',
              padding: '2.5rem',
              boxShadow: '0 10px 40px rgba(0, 0, 0, 0.1)',
              border: '1px solid rgba(255, 255, 255, 0.3)',
              marginBottom: '2rem'
            }}>
              <h2 className="profile-card-title" style={{ 
                marginBottom: '2rem',
                fontSize: '1.5rem',
                fontWeight: '700',
                color: '#1f2937'
              }}>
                🔒 Cambiar Contraseña
              </h2>

              <div className="profile-password-grid" style={{ 
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
                gap: '1.5rem'
              }}>
                <div>
                  <label className="profile-field-label" style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '600', color: '#374151' }}>
                    Nueva Contraseña
                  </label>
                  <input
                    type="password"
                    name="clave"
                    value={formData.clave}
                    onChange={handleInputChange}
                    placeholder="Dejar en blanco para no cambiar"
                    className="profile-field-input"
                    style={{
                      width: '100%',
                      padding: '0.75rem 1rem',
                      borderRadius: '10px',
                      border: '2px solid #e5e7eb',
                      fontSize: '1rem',
                      transition: 'border-color 0.2s',
                      outline: 'none'
                    }}
                    onFocus={(e) => e.target.style.borderColor = config.color_primario || '#667eea'}
                    onBlur={(e) => e.target.style.borderColor = '#e5e7eb'}
                  />
                </div>

                <div>
                  <label className="profile-field-label" style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '600', color: '#374151' }}>
                    Confirmar Contraseña
                  </label>
                  <input
                    type="password"
                    name="confirmarClave"
                    value={formData.confirmarClave}
                    onChange={handleInputChange}
                    placeholder="Confirmar nueva contraseña"
                    className="profile-field-input"
                    style={{
                      width: '100%',
                      padding: '0.75rem 1rem',
                      borderRadius: '10px',
                      border: '2px solid #e5e7eb',
                      fontSize: '1rem',
                      transition: 'border-color 0.2s',
                      outline: 'none'
                    }}
                    onFocus={(e) => e.target.style.borderColor = config.color_primario || '#667eea'}
                    onBlur={(e) => e.target.style.borderColor = '#e5e7eb'}
                  />
                </div>
              </div>
            </div>

            {/* Botones de acción */}
            <div className="profile-buttons" style={{
              display: 'flex',
              gap: '1rem',
              justifyContent: 'center'
            }}>
              <button
                type="submit"
                className="profile-button"
                style={{
                  padding: '1rem 3rem',
                  background: '#3b82f6',
                  color: 'white',
                  border: 'none',
                  borderRadius: '10px',
                  fontSize: '1.1rem',
                  fontWeight: '600',
                  cursor: 'pointer',
                  boxShadow: '0 4px 15px rgba(59, 130, 246, 0.4)',
                  transition: 'transform 0.2s, box-shadow 0.2s'
                }}
                onMouseEnter={(e) => {
                  e.target.style.transform = 'translateY(-2px)';
                  e.target.style.boxShadow = '0 6px 20px rgba(59, 130, 246, 0.6)';
                }}
                onMouseLeave={(e) => {
                  e.target.style.transform = 'translateY(0)';
                  e.target.style.boxShadow = '0 4px 15px rgba(59, 130, 246, 0.4)';
                }}
              >
                💾 Guardar Cambios
              </button>

              <Link
                to="/dashboard"
                className="profile-button"
                style={{
                  padding: '1rem 3rem',
                  background: 'white',
                  color: '#6b7280',
                  border: '2px solid #e5e7eb',
                  borderRadius: '10px',
                  fontSize: '1.1rem',
                  fontWeight: '600',
                  cursor: 'pointer',
                  textDecoration: 'none',
                  display: 'inline-block',
                  transition: 'all 0.2s'
                }}
                onMouseEnter={(e) => {
                  e.target.style.borderColor = config.color_primario || '#667eea';
                  e.target.style.color = config.color_primario || '#667eea';
                }}
                onMouseLeave={(e) => {
                  e.target.style.borderColor = '#e5e7eb';
                  e.target.style.color = '#6b7280';
                }}
              >
                ← Volver
              </Link>
            </div>
          </form>
          <PushNotificationManager />
        </div>
      </main>
    </div>
  );
}

export default Profile;
