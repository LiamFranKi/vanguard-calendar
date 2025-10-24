# 📚 DOCUMENTACIÓN COMPLETA - VANGUARD CALENDAR

## 🎯 **RESUMEN EJECUTIVO**

**Vanguard Calendar** es un sistema completo de gestión de calendario y tareas desarrollado como una Progressive Web App (PWA) con notificaciones push, desplegado en un VPS de Hostinger. El sistema incluye autenticación, gestión de usuarios, sistema avanzado de tareas con Kanban, eventos, notificaciones push, email notifications, adjuntos de archivos, dashboard, reportes y funcionalidad offline.

---

## 🏗️ **ARQUITECTURA DEL SISTEMA**

### **📱 Stack Tecnológico**

#### **Backend:**
- **Node.js** + **Express.js** - Servidor web
- **PostgreSQL** - Base de datos relacional
- **JWT** - Autenticación y autorización
- **Bcrypt** - Hashing de contraseñas
- **Multer** - Manejo de archivos
- **Nodemailer** - Envío de emails
- **Web-Push** - Notificaciones push
- **PM2** - Gestión de procesos

#### **Frontend:**
- **React 18** + **Vite** - Framework frontend
- **React Router v6** - Navegación
- **Axios** - Cliente HTTP
- **SweetAlert2** - Alertas y modales
- **Service Worker** - Funcionalidad offline y push notifications
- **PWA** - Progressive Web App

#### **Infraestructura:**
- **Hostinger VPS** - Servidor de producción
- **Nginx** - Servidor web y reverse proxy
- **Putty/WinSCP** - Acceso remoto y transferencia de archivos
- **SSL/HTTPS** - Certificados de seguridad

---

## 🗄️ **ESTRUCTURA DE BASE DE DATOS**

### **📊 Tablas Principales**

#### **👥 Gestión de Usuarios:**
```sql
-- Tabla de usuarios
CREATE TABLE usuarios (
    id SERIAL PRIMARY KEY,
    dni VARCHAR(8) NOT NULL UNIQUE,
    nombres VARCHAR(255) NOT NULL,
    apellidos VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL,
    telefono VARCHAR(20),
    clave VARCHAR(255) NOT NULL, -- bcrypt hash
    rol VARCHAR(50) DEFAULT 'Usuario',
    avatar VARCHAR(500),
    activo BOOLEAN DEFAULT true,
    ultimo_acceso TIMESTAMP,
    configuracion JSONB,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);
```

#### **⚙️ Configuración del Sistema:**
```sql
-- Configuración general del sistema
CREATE TABLE configuracion_sistema (
    id SERIAL PRIMARY KEY,
    nombre_proyecto VARCHAR(255) DEFAULT 'Vanguard Calendar',
    descripcion_proyecto TEXT,
    logo VARCHAR(500),
    logo_favicon VARCHAR(500),
    color_primario VARCHAR(7) DEFAULT '#667eea',
    color_secundario VARCHAR(7) DEFAULT '#764ba2',
    email_sistema VARCHAR(255),
    telefono_sistema VARCHAR(20),
    direccion_sistema TEXT,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);
```

#### **📋 Sistema de Tareas:**
```sql
-- Tabla principal de tareas
CREATE TABLE tareas (
    id SERIAL PRIMARY KEY,
    titulo VARCHAR(255) NOT NULL,
    descripcion TEXT,
    estado VARCHAR(50) DEFAULT 'pendiente',
    prioridad VARCHAR(20) DEFAULT 'media',
    proyecto_id INTEGER REFERENCES projects(id),
    estimacion_horas INTEGER,
    progreso INTEGER DEFAULT 0,
    tags TEXT[],
    fecha_inicio DATE,
    fecha_vencimiento DATE,
    recordatorios JSONB,
    metadata JSONB,
    created_by INTEGER REFERENCES usuarios(id),
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- Asignaciones de tareas (muchos a muchos)
CREATE TABLE tarea_asignaciones (
    id SERIAL PRIMARY KEY,
    tarea_id INTEGER REFERENCES tareas(id) ON DELETE CASCADE,
    usuario_id INTEGER REFERENCES usuarios(id) ON DELETE CASCADE,
    rol VARCHAR(50) DEFAULT 'asignado',
    assigned_by INTEGER REFERENCES usuarios(id),
    assigned_at TIMESTAMP DEFAULT NOW(),
    UNIQUE(tarea_id, usuario_id)
);

-- Comentarios en tareas
CREATE TABLE task_comments (
    id SERIAL PRIMARY KEY,
    task_id INTEGER REFERENCES tareas(id) ON DELETE CASCADE,
    usuario_id INTEGER REFERENCES usuarios(id),
    comentario TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT NOW()
);

-- Historial de cambios en tareas
CREATE TABLE task_history (
    id SERIAL PRIMARY KEY,
    task_id INTEGER REFERENCES tareas(id) ON DELETE CASCADE,
    usuario_id INTEGER REFERENCES usuarios(id),
    campo_cambiado VARCHAR(100),
    valor_anterior TEXT,
    valor_nuevo TEXT,
    metadata JSONB,
    created_at TIMESTAMP DEFAULT NOW()
);

-- Proyectos para organizar tareas
CREATE TABLE projects (
    id SERIAL PRIMARY KEY,
    nombre VARCHAR(255) NOT NULL,
    descripcion TEXT,
    color VARCHAR(7) DEFAULT '#6b7280',
    created_at TIMESTAMP DEFAULT NOW()
);

-- Adjuntos de archivos en tareas
CREATE TABLE task_attachments (
    id SERIAL PRIMARY KEY,
    task_id INTEGER REFERENCES tareas(id) ON DELETE CASCADE,
    user_id INTEGER REFERENCES usuarios(id),
    filename VARCHAR(255) NOT NULL,
    original_name VARCHAR(255) NOT NULL,
    file_path VARCHAR(500) NOT NULL,
    file_size INTEGER NOT NULL,
    file_type VARCHAR(100) NOT NULL,
    version INTEGER DEFAULT 1,
    created_at TIMESTAMP DEFAULT NOW()
);
```

#### **📅 Sistema de Eventos:**
```sql
-- Tabla de eventos
CREATE TABLE eventos (
    id SERIAL PRIMARY KEY,
    titulo VARCHAR(255) NOT NULL,
    descripcion TEXT,
    fecha_inicio TIMESTAMP NOT NULL,
    fecha_fin TIMESTAMP NOT NULL,
    ubicacion VARCHAR(255),
    tipo VARCHAR(50) DEFAULT 'general',
    created_by INTEGER REFERENCES usuarios(id),
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- Asignaciones de eventos
CREATE TABLE evento_asignaciones (
    id SERIAL PRIMARY KEY,
    evento_id INTEGER REFERENCES eventos(id) ON DELETE CASCADE,
    usuario_id INTEGER REFERENCES usuarios(id) ON DELETE CASCADE,
    created_at TIMESTAMP DEFAULT NOW(),
    UNIQUE(evento_id, usuario_id)
);
```

#### **🔔 Sistema de Notificaciones:**
```sql
-- Notificaciones del sistema
CREATE TABLE notificaciones (
    id SERIAL PRIMARY KEY,
    usuario_id INTEGER REFERENCES usuarios(id) ON DELETE CASCADE,
    titulo VARCHAR(255) NOT NULL,
    mensaje TEXT NOT NULL,
    tipo VARCHAR(50) DEFAULT 'info',
    leida BOOLEAN DEFAULT false,
    url_redirect VARCHAR(500),
    metadata JSONB,
    created_at TIMESTAMP DEFAULT NOW()
);

-- Push notifications
CREATE TABLE push_subscriptions (
    id SERIAL PRIMARY KEY,
    usuario_id INTEGER REFERENCES usuarios(id) ON DELETE CASCADE,
    endpoint TEXT NOT NULL,
    p256dh TEXT NOT NULL,
    auth TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW(),
    UNIQUE(usuario_id, endpoint)
);
```

---

## 🔧 **CONFIGURACIÓN Y INSTALACIÓN**

### **📋 Requisitos del Sistema**

#### **Servidor VPS:**
- **Ubuntu 20.04+** o **CentOS 7+**
- **RAM:** Mínimo 2GB (Recomendado 4GB+)
- **Almacenamiento:** 20GB+ SSD
- **CPU:** 2 cores+
- **Conexión:** Ancho de banda estable

#### **Software Requerido:**
- **Node.js** 18.x+
- **PostgreSQL** 12+
- **Nginx** 1.18+
- **PM2** para gestión de procesos
- **Git** para control de versiones

### **🚀 Proceso de Instalación**

#### **1. Preparación del Servidor:**
```bash
# Actualizar sistema
sudo apt update && sudo apt upgrade -y

# Instalar dependencias
sudo apt install -y curl wget git build-essential

# Instalar Node.js
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs

# Instalar PostgreSQL
sudo apt install -y postgresql postgresql-contrib

# Instalar Nginx
sudo apt install -y nginx

# Instalar PM2 globalmente
sudo npm install -g pm2
```

#### **2. Configuración de Base de Datos:**
```bash
# Acceder a PostgreSQL
sudo -u postgres psql

# Crear base de datos
CREATE DATABASE agenda_calendario;
CREATE USER calendario_user WITH PASSWORD 'tu_password_seguro';
GRANT ALL PRIVILEGES ON DATABASE agenda_calendario TO calendario_user;
\q
```

#### **3. Configuración de Nginx:**
```nginx
# /etc/nginx/sites-available/calendario
server {
    listen 80;
    server_name tu-dominio.com;

    # Frontend (React)
    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }

    # Backend API
    location /api/ {
        proxy_pass http://localhost:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }
}
```

#### **4. Configuración SSL con Let's Encrypt:**
```bash
# Instalar Certbot
sudo apt install -y certbot python3-certbot-nginx

# Obtener certificado SSL
sudo certbot --nginx -d tu-dominio.com

# Verificar renovación automática
sudo certbot renew --dry-run
```

### **📁 Estructura de Directorios**

```
/var/www/calendario/
├── backend/
│   ├── controllers/
│   │   ├── auth.controller.js
│   │   ├── user.controller.js
│   │   ├── tasks.controller.js
│   │   ├── events.controller.js
│   │   ├── notification.controller.js
│   │   ├── push.controller.js
│   │   └── config.controller.js
│   ├── routes/
│   │   ├── auth.routes.js
│   │   ├── user.routes.js
│   │   ├── tasks.routes.js
│   │   ├── events.routes.js
│   │   ├── notification.routes.js
│   │   ├── push.routes.js
│   │   └── config.routes.js
│   ├── middleware/
│   │   ├── auth.middleware.js
│   │   └── role.middleware.js
│   ├── utils/
│   │   ├── database.js
│   │   └── email.js
│   ├── uploads/
│   │   ├── avatars/
│   │   └── attachments/
│   ├── server.js
│   ├── package.json
│   └── .env
├── frontend/
│   ├── public/
│   │   ├── manifest.json
│   │   ├── service-worker.js
│   │   └── iconos/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── contexts/
│   │   ├── utils/
│   │   └── styles/
│   ├── package.json
│   └── vite.config.js
├── migrations/
│   ├── 001_initial_schema.sql
│   ├── 002_users_table.sql
│   ├── 003_tasks_system.sql
│   ├── 004_events_system.sql
│   ├── 005_notifications.sql
│   ├── 006_push_notifications.sql
│   └── 007_attachments.sql
└── scripts/
    ├── setup.sh
    ├── deploy.sh
    └── backup.sh
```

---

## 🔐 **SISTEMA DE AUTENTICACIÓN**

### **🔑 Características de Seguridad**

#### **Autenticación JWT:**
- **Tokens JWT** con expiración configurable
- **Refresh tokens** para renovación automática
- **Verificación de middleware** en todas las rutas protegidas
- **Logout seguro** con invalidación de tokens

#### **Gestión de Contraseñas:**
- **Bcrypt** para hashing seguro
- **Salt rounds** configurables
- **Validación de fortaleza** en frontend
- **Cambio de contraseña** con verificación de actual

#### **Control de Acceso:**
- **Roles:** Administrador, Usuario
- **Middleware de roles** para rutas restringidas
- **Verificación de permisos** en cada endpoint
- **Auditoría de accesos** con timestamps

### **🛡️ Configuración de Seguridad**

#### **Variables de Entorno (.env):**
```env
# Base de datos
DB_HOST=localhost
DB_PORT=5432
DB_NAME=agenda_calendario
DB_USER=calendario_user
DB_PASSWORD=tu_password_seguro

# JWT
JWT_SECRET=tu_jwt_secret_muy_seguro
JWT_EXPIRES_IN=24h
JWT_REFRESH_SECRET=tu_refresh_secret_diferente
JWT_REFRESH_EXPIRES_IN=7d

# Email
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_SECURE=false
EMAIL_USER=tuCorreo@gmail.com
EMAIL_PASS=tu_contraseña_de_aplicación

# Push Notifications
VAPID_PUBLIC_KEY=tu_vapid_public_key
VAPID_PRIVATE_KEY=tu_vapid_private_key

# Sistema
NODE_ENV=production
FRONTEND_URL=https://tu-dominio.com
PORT=5000
```

---

## 📱 **PROGRESSIVE WEB APP (PWA)**

### **🎯 Características PWA**

#### **Instalación Nativa:**
- **Manifest.json** completo con metadatos
- **Service Worker** para funcionalidad offline
- **Iconos** en múltiples tamaños (72x72 a 512x512)
- **Shortcuts** de aplicación para acceso rápido
- **Display mode** standalone para experiencia nativa

#### **Funcionalidad Offline:**
- **Caché inteligente** con estrategia Network First
- **Contenido offline** disponible sin conexión
- **Sincronización automática** al reconectar
- **Actualizaciones automáticas** del Service Worker

#### **Push Notifications:**
- **Web-Push** con VAPID keys
- **Notificaciones en tiempo real** para tareas y eventos
- **Permisos del navegador** con manejo de estados
- **Limpieza automática** de suscripciones inválidas

### **🔧 Configuración PWA**

#### **Manifest.json:**
```json
{
  "name": "Vanguard Calendar",
  "short_name": "Vanguard",
  "description": "Sistema de gestión de calendario y tareas",
  "start_url": "/",
  "display": "standalone",
  "background_color": "#667eea",
  "theme_color": "#667eea",
  "orientation": "portrait-primary",
  "categories": ["productivity", "business"],
  "icons": [
    {
      "src": "/icon-72x72.png",
      "sizes": "72x72",
      "type": "image/png"
    },
    {
      "src": "/icon-512x512.png",
      "sizes": "512x512",
      "type": "image/png"
    }
  ],
  "shortcuts": [
    {
      "name": "Nueva Tarea",
      "short_name": "Tarea",
      "description": "Crear una nueva tarea",
      "url": "/tareas?action=new",
      "icons": [{ "src": "/shortcut-task.png", "sizes": "96x96" }]
    }
  ]
}
```

#### **Service Worker:**
```javascript
// Estrategia de caché Network First
self.addEventListener('fetch', event => {
  event.respondWith(
    fetch(event.request)
      .then(response => {
        const responseClone = response.clone();
        caches.open('vanguard-cache-v1')
          .then(cache => cache.put(event.request, responseClone));
        return response;
      })
      .catch(() => caches.match(event.request))
  );
});

// Manejo de push notifications
self.addEventListener('push', event => {
  const options = {
    body: event.data ? event.data.text() : 'Nueva notificación',
    icon: '/icon-192x192.png',
    badge: '/badge-72x72.png',
    vibrate: [100, 50, 100],
    data: {
      dateOfArrival: Date.now(),
      primaryKey: 1
    },
    actions: [
      {
        action: 'explore',
        title: 'Ver detalles',
        icon: '/icon-72x72.png'
      }
    ]
  };
  
  event.waitUntil(
    self.registration.showNotification('Vanguard Calendar', options)
  );
});
```

---

## 📧 **SISTEMA DE NOTIFICACIONES**

### **🔔 Tipos de Notificaciones**

#### **Push Notifications:**
- **Tiempo real** para tareas y eventos
- **Permisos del navegador** con manejo de estados
- **Limpieza automática** de suscripciones inválidas
- **Múltiples dispositivos** por usuario

#### **Email Notifications:**
- **Templates HTML** profesionales y responsive
- **Configuración dinámica** desde base de datos
- **Envío asíncrono** para mejor rendimiento
- **Integración con Gmail** SMTP

#### **Notificaciones del Sistema:**
- **Base de datos** para persistencia
- **Tipos:** info, success, warning, error
- **URLs de redirección** automáticas
- **Marcado como leídas** con timestamps

### **📊 Configuración de Notificaciones**

#### **Backend - Push Controller:**
```javascript
// Suscribir usuario a push notifications
export const subscribe = async (req, res) => {
  try {
    const { subscription } = req.body;
    const userId = req.userId;

    // Verificar si ya existe la suscripción
    const existingSubscription = await query(
      'SELECT * FROM push_subscriptions WHERE usuario_id = $1 AND endpoint = $2',
      [userId, subscription.endpoint]
    );

    if (existingSubscription.rows.length > 0) {
      // Actualizar suscripción existente
      await query(
        'UPDATE push_subscriptions SET p256dh = $1, auth = $2, updated_at = NOW() WHERE id = $3',
        [subscription.keys.p256dh, subscription.keys.auth, existingSubscription.rows[0].id]
      );
    } else {
      // Crear nueva suscripción
      await query(
        'INSERT INTO push_subscriptions (usuario_id, endpoint, p256dh, auth) VALUES ($1, $2, $3, $4)',
        [userId, subscription.endpoint, subscription.keys.p256dh, subscription.keys.auth]
      );
    }

    res.json({ success: true, message: 'Suscripción exitosa' });
  } catch (error) {
    console.error('Error al suscribir:', error);
    res.status(500).json({ success: false, message: 'Error interno del servidor' });
  }
};

// Enviar push notification a usuario
export const sendPushToUser = async (userId, payload) => {
  try {
    const subscriptions = await query(
      'SELECT * FROM push_subscriptions WHERE usuario_id = $1',
      [userId]
    );

    const pushPromises = subscriptions.rows.map(subscription => {
      const pushSubscription = {
        endpoint: subscription.endpoint,
        keys: {
          p256dh: subscription.p256dh,
          auth: subscription.auth
        }
      };

      return webpush.sendNotification(pushSubscription, JSON.stringify(payload));
    });

    await Promise.allSettled(pushPromises);
  } catch (error) {
    console.error('Error al enviar push notification:', error);
  }
};
```

#### **Frontend - Push Notification Manager:**
```javascript
// Componente para gestionar push notifications
const PushNotificationManager = () => {
  const [isSupported, setIsSupported] = useState(false);
  const [isSubscribed, setIsSubscribed] = useState(false);
  const [subscriptionCount, setSubscriptionCount] = useState(0);

  useEffect(() => {
    // Verificar soporte del navegador
    setIsSupported('serviceWorker' in navigator && 'PushManager' in window);
    
    // Verificar estado de suscripción
    checkSubscription();
  }, []);

  const checkSubscription = async () => {
    try {
      const response = await axios.get('/api/push/subscriptions');
      setSubscriptionCount(response.data.count);
      setIsSubscribed(response.data.count > 0);
    } catch (error) {
      console.error('Error al verificar suscripción:', error);
    }
  };

  const handleSubscribe = async () => {
    try {
      const registration = await navigator.serviceWorker.ready;
      const subscription = await registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: VAPID_PUBLIC_KEY
      });

      await axios.post('/api/push/subscribe', { subscription });
      setIsSubscribed(true);
      setSubscriptionCount(1);
      
      Swal.fire({
        icon: 'success',
        title: '¡Notificaciones activadas!',
        text: 'Ahora recibirás notificaciones en tiempo real'
      });
    } catch (error) {
      console.error('Error al suscribirse:', error);
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: 'No se pudieron activar las notificaciones'
      });
    }
  };

  return (
    <div className="push-notification-manager">
      {isSupported ? (
        <div>
          <h3>Notificaciones Push</h3>
          {isSubscribed ? (
            <div>
              <p>✅ Notificaciones activadas</p>
              {subscriptionCount > 1 && (
                <button onClick={cleanupDuplicates}>
                  Limpiar Duplicados ({subscriptionCount})
                </button>
              )}
            </div>
          ) : (
            <button onClick={handleSubscribe}>
              Activar Notificaciones
            </button>
          )}
        </div>
      ) : (
        <p>Tu navegador no soporta notificaciones push</p>
      )}
    </div>
  );
};
```

---

## 📋 **SISTEMA DE TAREAS AVANZADO**

### **🎯 Características del Sistema**

#### **Vista Kanban con Drag & Drop:**
- **4 columnas** por estado: Pendiente, En Progreso, Completada, Cancelada
- **Arrastrar y soltar** tareas entre columnas
- **Cambio automático** de estado al soltar
- **Feedback visual** con opacidad y sombras
- **Scroll independiente** por columna

#### **Sistema de Asignaciones:**
- **Múltiples usuarios** por tarea
- **Roles:** Asignado, Responsable, Colaborador
- **Avatares superpuestos** en vista Kanban
- **Contadores** de usuarios asignados

#### **Sistema de Comentarios:**
- **Comentarios en tiempo real** en tareas
- **Historial cronológico** (más reciente primero)
- **Eliminación** solo por autor o admin
- **Actualización inmediata** sin cerrar modal

#### **Barra de Progreso:**
- **Diseño moderno** con gradiente triple
- **Efecto shimmer** animado
- **Marcadores visuales** en 25%, 50%, 75%
- **Badge de porcentaje** con gradiente

### **🔧 Implementación Técnica**

#### **Backend - Tasks Controller:**
```javascript
// Obtener todas las tareas con filtros
export const getAllTasks = async (req, res) => {
  try {
    const { estado, prioridad, proyecto, search } = req.query;
    const userId = req.userId;

    let query = `
      SELECT 
        t.*,
        p.nombre as proyecto_nombre,
        p.color as proyecto_color,
        u.nombres || ' ' || u.apellidos as created_by_name,
        COUNT(ta.usuario_id) as asignados_count,
        COUNT(tc.id) as comentarios_count
      FROM tareas t
      LEFT JOIN projects p ON t.proyecto_id = p.id
      LEFT JOIN usuarios u ON t.created_by = u.id
      LEFT JOIN tarea_asignaciones ta ON t.id = ta.tarea_id
      LEFT JOIN task_comments tc ON t.id = tc.task_id
    `;

    const conditions = [];
    const params = [];
    let paramCount = 0;

    // Filtros
    if (estado) {
      conditions.push(`t.estado = $${++paramCount}`);
      params.push(estado);
    }

    if (prioridad) {
      conditions.push(`t.prioridad = $${++paramCount}`);
      params.push(prioridad);
    }

    if (proyecto) {
      conditions.push(`t.proyecto_id = $${++paramCount}`);
      params.push(proyecto);
    }

    if (search) {
      conditions.push(`(t.titulo ILIKE $${++paramCount} OR t.descripcion ILIKE $${++paramCount})`);
      params.push(`%${search}%`, `%${search}%`);
    }

    if (conditions.length > 0) {
      query += ` WHERE ${conditions.join(' AND ')}`;
    }

    query += `
      GROUP BY t.id, p.nombre, p.color, u.nombres, u.apellidos
      ORDER BY t.created_at DESC
    `;

    const result = await query(query, params);
    res.json(result.rows);
  } catch (error) {
    console.error('Error al obtener tareas:', error);
    res.status(500).json({ message: 'Error interno del servidor' });
  }
};

// Crear nueva tarea
export const createTask = async (req, res) => {
  try {
    const {
      titulo,
      descripcion,
      estado,
      prioridad,
      proyecto_id,
      estimacion_horas,
      progreso,
      tags,
      fecha_inicio,
      fecha_vencimiento,
      usuarios_asignados
    } = req.body;

    const userId = req.userId;

    // Crear tarea
    const taskResult = await query(
      `INSERT INTO tareas (
        titulo, descripcion, estado, prioridad, proyecto_id,
        estimacion_horas, progreso, tags, fecha_inicio,
        fecha_vencimiento, created_by
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
      RETURNING *`,
      [
        titulo, descripcion, estado, prioridad, proyecto_id,
        estimacion_horas, progreso, tags, fecha_inicio,
        fecha_vencimiento, userId
      ]
    );

    const taskId = taskResult.rows[0].id;

    // Asignar usuarios
    if (usuarios_asignados && usuarios_asignados.length > 0) {
      for (const usuarioId of usuarios_asignados) {
        await query(
          'INSERT INTO tarea_asignaciones (tarea_id, usuario_id, assigned_by) VALUES ($1, $2, $3)',
          [taskId, usuarioId, userId]
        );
      }
    }

    // Crear notificación
    await createNotification({
      usuario_id: userId,
      titulo: 'Nueva Tarea Creada',
      mensaje: `Se creó la tarea: ${titulo}`,
      tipo: 'success',
      url_redirect: `/tareas/${taskId}`
    });

    res.status(201).json({
      success: true,
      message: 'Tarea creada exitosamente',
      task: taskResult.rows[0]
    });
  } catch (error) {
    console.error('Error al crear tarea:', error);
    res.status(500).json({ message: 'Error interno del servidor' });
  }
};
```

#### **Frontend - Tasks Page:**
```javascript
// Página principal de tareas con vista Kanban
const Tasks = () => {
  const [tasks, setTasks] = useState([]);
  const [view, setView] = useState('kanban');
  const [selectedTask, setSelectedTask] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    fetchTasks();
  }, []);

  const fetchTasks = async () => {
    try {
      const response = await axios.get('/api/tasks');
      setTasks(response.data);
    } catch (error) {
      console.error('Error al cargar tareas:', error);
    }
  };

  const handleDragEnd = async (result) => {
    if (!result.destination) return;

    const { source, destination, draggableId } = result;
    
    if (source.droppableId === destination.droppableId) return;

    const taskId = parseInt(draggableId);
    const newEstado = destination.droppableId;

    try {
      await axios.put(`/api/tasks/${taskId}`, { estado: newEstado });
      
      // Actualizar estado local
      setTasks(prevTasks =>
        prevTasks.map(task =>
          task.id === taskId ? { ...task, estado: newEstado } : task
        )
      );

      // Crear notificación
      await axios.post('/api/notifications', {
        titulo: 'Estado de Tarea Actualizado',
        mensaje: `La tarea se movió a: ${newEstado}`,
        tipo: 'info'
      });
    } catch (error) {
      console.error('Error al actualizar estado:', error);
    }
  };

  const KanbanBoard = () => {
    const columns = [
      { id: 'pendiente', title: 'Pendiente', color: '#6b7280' },
      { id: 'en_progreso', title: 'En Progreso', color: '#3b82f6' },
      { id: 'completada', title: 'Completada', color: '#10b981' },
      { id: 'cancelada', title: 'Cancelada', color: '#ef4444' }
    ];

    return (
      <DragDropContext onDragEnd={handleDragEnd}>
        <div className="kanban-board">
          {columns.map(column => {
            const columnTasks = tasks.filter(task => task.estado === column.id);
            
            return (
              <div key={column.id} className="kanban-column">
                <div className="column-header" style={{ backgroundColor: column.color }}>
                  <h3>{column.title}</h3>
                  <span className="task-count">{columnTasks.length}</span>
                </div>
                
                <Droppable droppableId={column.id}>
                  {(provided, snapshot) => (
                    <div
                      ref={provided.innerRef}
                      {...provided.droppableProps}
                      className={`column-content ${snapshot.isDraggingOver ? 'dragging-over' : ''}`}
                    >
                      {columnTasks.map((task, index) => (
                        <Draggable key={task.id} draggableId={task.id.toString()} index={index}>
                          {(provided, snapshot) => (
                            <div
                              ref={provided.innerRef}
                              {...provided.draggableProps}
                              {...provided.dragHandleProps}
                              className={`task-card ${snapshot.isDragging ? 'dragging' : ''}`}
                              onClick={() => openTaskModal(task)}
                            >
                              <h4>{task.titulo}</h4>
                              <div className="task-meta">
                                <span className={`priority-badge priority-${task.prioridad}`}>
                                  {task.prioridad}
                                </span>
                                <div className="progress-bar">
                                  <div 
                                    className="progress-fill"
                                    style={{ width: `${task.progreso}%` }}
                                  />
                                </div>
                              </div>
                              <div className="task-assignees">
                                {task.asignados_count > 0 && (
                                  <span className="assignees-count">
                                    👥 {task.asignados_count}
                                  </span>
                                )}
                              </div>
                            </div>
                          )}
                        </Draggable>
                      ))}
                      {provided.placeholder}
                    </div>
                  )}
                </Droppable>
              </div>
            );
          })}
        </div>
      </DragDropContext>
    );
  };

  return (
    <div className="tasks-page">
      <div className="page-header">
        <h1>Tareas</h1>
        <div className="view-controls">
          <button 
            className={view === 'kanban' ? 'active' : ''}
            onClick={() => setView('kanban')}
          >
            📋 Kanban
          </button>
          <button 
            className={view === 'list' ? 'active' : ''}
            onClick={() => setView('list')}
          >
            📝 Lista
          </button>
        </div>
        <button className="btn-primary" onClick={() => setIsModalOpen(true)}>
          ➕ Nueva Tarea
        </button>
      </div>

      {view === 'kanban' ? <KanbanBoard /> : <TaskList />}
      
      {isModalOpen && (
        <TaskModal
          task={selectedTask}
          onClose={() => {
            setIsModalOpen(false);
            setSelectedTask(null);
          }}
          onSave={() => {
            fetchTasks();
            setIsModalOpen(false);
          }}
        />
      )}
    </div>
  );
};
```

---

## 📅 **SISTEMA DE EVENTOS**

### **🎯 Características del Sistema**

#### **Gestión de Eventos:**
- **CRUD completo** de eventos
- **Asignación múltiple** de usuarios
- **Tipos de eventos** configurables
- **Ubicación** y descripción detallada
- **Fechas de inicio y fin** con validación

#### **Recordatorios Automáticos:**
- **Notificaciones push** 1 día antes
- **Notificaciones push** el día del evento
- **Emails automáticos** a todos los asistentes
- **Configuración personalizable** de recordatorios

### **🔧 Implementación Técnica**

#### **Backend - Events Controller:**
```javascript
// Crear nuevo evento
export const createEvent = async (req, res) => {
  try {
    const {
      titulo,
      descripcion,
      fecha_inicio,
      fecha_fin,
      ubicacion,
      tipo,
      usuarios_asignados
    } = req.body;

    const userId = req.userId;

    // Crear evento
    const eventResult = await query(
      `INSERT INTO eventos (
        titulo, descripcion, fecha_inicio, fecha_fin,
        ubicacion, tipo, created_by
      ) VALUES ($1, $2, $3, $4, $5, $6, $7)
      RETURNING *`,
      [titulo, descripcion, fecha_inicio, fecha_fin, ubicacion, tipo, userId]
    );

    const eventId = eventResult.rows[0].id;

    // Asignar usuarios
    if (usuarios_asignados && usuarios_asignados.length > 0) {
      for (const usuarioId of usuarios_asignados) {
        await query(
          'INSERT INTO evento_asignaciones (evento_id, usuario_id) VALUES ($1, $2)',
          [eventId, usuarioId]
        );
      }
    }

    // Programar recordatorios
    await scheduleEventReminders(eventId, fecha_inicio, usuarios_asignados);

    res.status(201).json({
      success: true,
      message: 'Evento creado exitosamente',
      event: eventResult.rows[0]
    });
  } catch (error) {
    console.error('Error al crear evento:', error);
    res.status(500).json({ message: 'Error interno del servidor' });
  }
};

// Programar recordatorios de eventos
const scheduleEventReminders = async (eventId, fechaInicio, usuariosAsignados) => {
  try {
    const eventDate = new Date(fechaInicio);
    const oneDayBefore = new Date(eventDate.getTime() - 24 * 60 * 60 * 1000);
    const dayOfEvent = new Date(eventDate.getTime());

    // Recordatorio 1 día antes
    if (usuariosAsignados && usuariosAsignados.length > 0) {
      for (const usuarioId of usuariosAsignados) {
        await query(
          `INSERT INTO notificaciones (
            usuario_id, titulo, mensaje, tipo, url_redirect
          ) VALUES ($1, $2, $3, $4, $5)`,
          [
            usuarioId,
            'Recordatorio de Evento',
            `Tienes un evento mañana: ${titulo}`,
            'info',
            `/eventos/${eventId}`
          ]
        );
      }
    }

    // Recordatorio el día del evento
    if (usuariosAsignados && usuariosAsignados.length > 0) {
      for (const usuarioId of usuariosAsignados) {
        await query(
          `INSERT INTO notificaciones (
            usuario_id, titulo, mensaje, tipo, url_redirect
          ) VALUES ($1, $2, $3, $4, $5)`,
          [
            usuarioId,
            'Evento Hoy',
            `Tienes un evento hoy: ${titulo}`,
            'warning',
            `/eventos/${eventId}`
          ]
        );
      }
    }
  } catch (error) {
    console.error('Error al programar recordatorios:', error);
  }
};
```

---

## 📊 **DASHBOARD Y REPORTES**

### **🎯 Características del Dashboard**

#### **Estadísticas en Tiempo Real:**
- **Contadores dinámicos** de tareas, eventos, usuarios
- **Gráficos de progreso** por proyecto
- **Tareas recientes** con información completa
- **Eventos próximos** con recordatorios
- **Actividad reciente** del sistema

#### **Widgets Interactivos:**
- **Reloj en tiempo real** con segundos
- **Cards con glassmorphism** para diseño moderno
- **Hover effects** profesionales
- **Links directos** a secciones específicas

### **🔧 Implementación Técnica**

#### **Backend - Dashboard Controller:**
```javascript
// Obtener estadísticas del dashboard
export const getDashboardStats = async (req, res) => {
  try {
    const userId = req.userId;

    // Contadores principales
    const [
      totalTasks,
      completedTasks,
      pendingTasks,
      totalEvents,
      totalUsers,
      recentTasks
    ] = await Promise.all([
      query('SELECT COUNT(*) as count FROM tareas'),
      query('SELECT COUNT(*) as count FROM tareas WHERE estado = $1', ['completada']),
      query('SELECT COUNT(*) as count FROM tareas WHERE estado = $1', ['pendiente']),
      query('SELECT COUNT(*) as count FROM eventos'),
      query('SELECT COUNT(*) as count FROM usuarios WHERE activo = true'),
      query(`
        SELECT t.*, p.nombre as proyecto_nombre, p.color as proyecto_color
        FROM tareas t
        LEFT JOIN projects p ON t.proyecto_id = p.id
        ORDER BY t.created_at DESC
        LIMIT 5
      `)
    ]);

    // Estadísticas por proyecto
    const projectStats = await query(`
      SELECT 
        p.nombre,
        p.color,
        COUNT(t.id) as total_tasks,
        COUNT(CASE WHEN t.estado = 'completada' THEN 1 END) as completed_tasks
      FROM projects p
      LEFT JOIN tareas t ON p.id = t.proyecto_id
      GROUP BY p.id, p.nombre, p.color
      ORDER BY total_tasks DESC
    `);

    // Eventos próximos
    const upcomingEvents = await query(`
      SELECT e.*, u.nombres || ' ' || u.apellidos as created_by_name
      FROM eventos e
      LEFT JOIN usuarios u ON e.created_by = u.id
      WHERE e.fecha_inicio >= NOW()
      ORDER BY e.fecha_inicio ASC
      LIMIT 5
    `);

    res.json({
      stats: {
        totalTasks: parseInt(totalTasks.rows[0].count),
        completedTasks: parseInt(completedTasks.rows[0].count),
        pendingTasks: parseInt(pendingTasks.rows[0].count),
        totalEvents: parseInt(totalEvents.rows[0].count),
        totalUsers: parseInt(totalUsers.rows[0].count)
      },
      recentTasks: recentTasks.rows,
      projectStats: projectStats.rows,
      upcomingEvents: upcomingEvents.rows
    });
  } catch (error) {
    console.error('Error al obtener estadísticas:', error);
    res.status(500).json({ message: 'Error interno del servidor' });
  }
};
```

#### **Frontend - Dashboard Page:**
```javascript
// Página principal del dashboard
const Dashboard = () => {
  const [stats, setStats] = useState(null);
  const [recentTasks, setRecentTasks] = useState([]);
  const [upcomingEvents, setUpcomingEvents] = useState([]);
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    fetchDashboardData();
    
    // Actualizar reloj cada segundo
    const timeInterval = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);

    return () => clearInterval(timeInterval);
  }, []);

  const fetchDashboardData = async () => {
    try {
      const response = await axios.get('/api/dashboard/stats');
      setStats(response.data.stats);
      setRecentTasks(response.data.recentTasks);
      setUpcomingEvents(response.data.upcomingEvents);
    } catch (error) {
      console.error('Error al cargar dashboard:', error);
    }
  };

  const formatTime = (date) => {
    return date.toLocaleTimeString('es-ES', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    });
  };

  const formatDate = (date) => {
    return date.toLocaleDateString('es-ES', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  return (
    <div className="dashboard-page">
      <div className="dashboard-header">
        <div className="welcome-section">
          <h1>¡Bienvenido a Vanguard Calendar!</h1>
          <div className="current-time">
            <div className="time">{formatTime(currentTime)}</div>
            <div className="date">{formatDate(currentTime)}</div>
          </div>
        </div>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon">📋</div>
          <div className="stat-content">
            <div className="stat-number">{stats?.totalTasks || 0}</div>
            <div className="stat-label">Total Tareas</div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon">✅</div>
          <div className="stat-content">
            <div className="stat-number">{stats?.completedTasks || 0}</div>
            <div className="stat-label">Completadas</div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon">⏳</div>
          <div className="stat-content">
            <div className="stat-number">{stats?.pendingTasks || 0}</div>
            <div className="stat-label">Pendientes</div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon">📅</div>
          <div className="stat-content">
            <div className="stat-number">{stats?.totalEvents || 0}</div>
            <div className="stat-label">Eventos</div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon">👥</div>
          <div className="stat-content">
            <div className="stat-number">{stats?.totalUsers || 0}</div>
            <div className="stat-label">Usuarios</div>
          </div>
        </div>
      </div>

      <div className="dashboard-content">
        <div className="recent-tasks">
          <h2>Tareas Recientes</h2>
          <div className="tasks-list">
            {recentTasks.map(task => (
              <div key={task.id} className="task-item">
                <div className="task-info">
                  <h3>{task.titulo}</h3>
                  <p>{task.descripcion}</p>
                  <div className="task-meta">
                    <span className={`priority-badge priority-${task.prioridad}`}>
                      {task.prioridad}
                    </span>
                    <span className="project-badge" style={{ backgroundColor: task.proyecto_color }}>
                      {task.proyecto_nombre}
                    </span>
                  </div>
                </div>
                <div className="task-progress">
                  <div className="progress-bar">
                    <div 
                      className="progress-fill"
                      style={{ width: `${task.progreso}%` }}
                    />
                  </div>
                  <span className="progress-text">{task.progreso}%</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="upcoming-events">
          <h2>Eventos Próximos</h2>
          <div className="events-list">
            {upcomingEvents.map(event => (
              <div key={event.id} className="event-item">
                <div className="event-info">
                  <h3>{event.titulo}</h3>
                  <p>{event.descripcion}</p>
                  <div className="event-meta">
                    <span className="event-date">
                      📅 {new Date(event.fecha_inicio).toLocaleDateString('es-ES')}
                    </span>
                    <span className="event-location">
                      📍 {event.ubicacion}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
```

---

## 📁 **SISTEMA DE ARCHIVOS ADJUNTOS**

### **🎯 Características del Sistema**

#### **Gestión de Archivos:**
- **Subida de archivos** con drag & drop
- **Múltiples formatos** soportados (PDF, Word, Excel, imágenes, etc.)
- **Límite de 10MB** por archivo
- **Validación de tipos** de archivo
- **Nombres únicos** para evitar conflictos

#### **Control de Versiones:**
- **Historial de versiones** (v1, v2, v3...)
- **Control de fechas y horas** de subida
- **Trazabilidad completa** de cambios
- **Eliminación individual** de archivos

### **🔧 Implementación Técnica**

#### **Backend - Attachments Controller:**
```javascript
// Subir archivo adjunto
export const uploadAttachment = async (req, res) => {
  try {
    const { taskId } = req.params;
    const userId = req.userId;

    if (!req.file) {
      return res.status(400).json({ message: 'No se proporcionó archivo' });
    }

    const { filename, originalname, path, size, mimetype } = req.file;

    // Verificar permisos
    const taskCheck = await query(
      'SELECT * FROM tarea_asignaciones WHERE tarea_id = $1 AND usuario_id = $2',
      [taskId, userId]
    );

    if (taskCheck.rows.length === 0) {
      return res.status(403).json({ message: 'No tienes permisos para subir archivos a esta tarea' });
    }

    // Obtener siguiente versión
    const versionResult = await query(
      'SELECT COALESCE(MAX(version), 0) + 1 as next_version FROM task_attachments WHERE task_id = $1',
      [taskId]
    );

    const nextVersion = versionResult.rows[0].next_version;

    // Guardar en base de datos
    const attachmentResult = await query(
      `INSERT INTO task_attachments (
        task_id, user_id, filename, original_name, file_path,
        file_size, file_type, version
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
      RETURNING *`,
      [taskId, userId, filename, originalname, path, size, mimetype, nextVersion]
    );

    res.status(201).json({
      success: true,
      message: 'Archivo subido exitosamente',
      attachment: attachmentResult.rows[0]
    });
  } catch (error) {
    console.error('Error al subir archivo:', error);
    res.status(500).json({ message: 'Error interno del servidor' });
  }
};

// Descargar archivo adjunto
export const downloadAttachment = async (req, res) => {
  try {
    const { attachmentId } = req.params;
    const userId = req.userId;

    // Verificar permisos
    const attachmentResult = await query(
      `SELECT ta.*, t.id as task_id
       FROM task_attachments ta
       JOIN tareas t ON ta.task_id = t.id
       JOIN tarea_asignaciones tas ON t.id = tas.tarea_id
       WHERE ta.id = $1 AND tas.usuario_id = $2`,
      [attachmentId, userId]
    );

    if (attachmentResult.rows.length === 0) {
      return res.status(404).json({ message: 'Archivo no encontrado o sin permisos' });
    }

    const attachment = attachmentResult.rows[0];
    const filePath = path.join(__dirname, '..', 'uploads', 'attachments', attachment.filename);

    // Verificar que el archivo existe
    if (!fs.existsSync(filePath)) {
      return res.status(404).json({ message: 'Archivo no encontrado en el servidor' });
    }

    // Configurar headers para descarga
    res.setHeader('Content-Disposition', `attachment; filename="${attachment.original_name}"`);
    res.setHeader('Content-Type', attachment.file_type);

    // Enviar archivo
    res.sendFile(filePath);
  } catch (error) {
    console.error('Error al descargar archivo:', error);
    res.status(500).json({ message: 'Error interno del servidor' });
  }
};
```

#### **Frontend - Attachments Component:**
```javascript
// Componente para gestionar archivos adjuntos
const AttachmentsSection = ({ taskId }) => {
  const [attachments, setAttachments] = useState([]);
  const [isUploading, setIsUploading] = useState(false);

  useEffect(() => {
    fetchAttachments();
  }, [taskId]);

  const fetchAttachments = async () => {
    try {
      const response = await axios.get(`/api/attachments/task/${taskId}`);
      setAttachments(response.data);
    } catch (error) {
      console.error('Error al cargar adjuntos:', error);
    }
  };

  const handleFileUpload = async (files) => {
    setIsUploading(true);
    
    try {
      const formData = new FormData();
      Array.from(files).forEach(file => {
        formData.append('attachment', file);
      });

      await axios.post(`/api/attachments/task/${taskId}`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });

      await fetchAttachments();
      Swal.fire({
        icon: 'success',
        title: 'Archivos subidos',
        text: 'Los archivos se subieron exitosamente'
      });
    } catch (error) {
      console.error('Error al subir archivos:', error);
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: 'No se pudieron subir los archivos'
      });
    } finally {
      setIsUploading(false);
    }
  };

  const handleDownload = async (attachmentId, filename) => {
    try {
      const response = await axios.get(`/api/attachments/${attachmentId}/download`, {
        responseType: 'blob'
      });

      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', filename);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (error) {
      console.error('Error al descargar archivo:', error);
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: 'No se pudo descargar el archivo'
      });
    }
  };

  const handleDelete = async (attachmentId) => {
    try {
      await Swal.fire({
        title: '¿Estás seguro?',
        text: 'No podrás revertir esta acción',
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#d33',
        cancelButtonColor: '#3085d6',
        confirmButtonText: 'Sí, eliminar'
      });

      await axios.delete(`/api/attachments/${attachmentId}`);
      await fetchAttachments();
      
      Swal.fire({
        icon: 'success',
        title: 'Eliminado',
        text: 'El archivo se eliminó exitosamente'
      });
    } catch (error) {
      console.error('Error al eliminar archivo:', error);
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: 'No se pudo eliminar el archivo'
      });
    }
  };

  return (
    <div className="attachments-section">
      <div className="attachments-header">
        <h3>Archivos Adjuntos</h3>
        <div className="upload-area">
          <input
            type="file"
            multiple
            accept=".pdf,.doc,.docx,.xls,.xlsx,.jpg,.jpeg,.png,.gif,.txt,.zip,.rar"
            onChange={(e) => handleFileUpload(e.target.files)}
            style={{ display: 'none' }}
            id="file-upload"
          />
          <label htmlFor="file-upload" className="upload-button">
            {isUploading ? '⏳ Subiendo...' : '📎 Subir Archivos'}
          </label>
        </div>
      </div>

      <div className="attachments-list">
        {attachments.map(attachment => (
          <div key={attachment.id} className="attachment-item">
            <div className="attachment-info">
              <div className="attachment-icon">
                {getFileIcon(attachment.file_type)}
              </div>
              <div className="attachment-details">
                <div className="attachment-name">{attachment.original_name}</div>
                <div className="attachment-meta">
                  <span className="attachment-size">
                    {formatFileSize(attachment.file_size)}
                  </span>
                  <span className="attachment-version">
                    v{attachment.version}
                  </span>
                  <span className="attachment-date">
                    {formatDate(attachment.created_at)}
                  </span>
                </div>
              </div>
            </div>
            <div className="attachment-actions">
              <button
                onClick={() => handleDownload(attachment.id, attachment.original_name)}
                className="btn-download"
                title="Descargar"
              >
                ⬇️
              </button>
              <button
                onClick={() => handleDelete(attachment.id)}
                className="btn-delete"
                title="Eliminar"
              >
                🗑️
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
```

---

## 🎨 **DISEÑO Y UI/UX**

### **🎯 Características de Diseño**

#### **Diseño Moderno:**
- **Glassmorphism** en todas las páginas
- **Gradientes dinámicos** basados en configuración
- **Transiciones suaves** y efectos hover
- **Colores configurables** desde base de datos
- **Responsive design** para todos los dispositivos

#### **Componentes Reutilizables:**
- **Navbar** consistente en todas las páginas
- **Modales** con SweetAlert2
- **Botones** con estilos unificados
- **Cards** con glassmorphism
- **Formularios** con validaciones

### **🔧 Implementación de Estilos**

#### **CSS Global:**
```css
/* Variables CSS para colores dinámicos */
:root {
  --primary-color: #667eea;
  --secondary-color: #764ba2;
  --background-gradient: linear-gradient(135deg, var(--primary-color) 0%, var(--secondary-color) 100%);
  --glass-bg: rgba(255, 255, 255, 0.1);
  --glass-border: rgba(255, 255, 255, 0.2);
  --text-primary: #333;
  --text-secondary: #666;
  --shadow-light: 0 4px 6px rgba(0, 0, 0, 0.1);
  --shadow-medium: 0 8px 25px rgba(0, 0, 0, 0.15);
  --shadow-heavy: 0 15px 35px rgba(0, 0, 0, 0.2);
}

/* Estilos base */
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
  background: var(--background-gradient);
  min-height: 100vh;
  color: var(--text-primary);
}

/* Glassmorphism effect */
.glass-card {
  background: var(--glass-bg);
  backdrop-filter: blur(10px);
  border: 1px solid var(--glass-border);
  border-radius: 16px;
  box-shadow: var(--shadow-medium);
  padding: 24px;
  transition: all 0.3s ease;
}

.glass-card:hover {
  transform: translateY(-2px);
  box-shadow: var(--shadow-heavy);
}

/* Botones */
.btn-primary {
  background: linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%);
  color: white;
  border: none;
  padding: 12px 24px;
  border-radius: 8px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  box-shadow: var(--shadow-light);
}

.btn-primary:hover {
  transform: translateY(-1px);
  box-shadow: var(--shadow-medium);
}

/* Barra de progreso */
.progress-bar {
  width: 100%;
  height: 12px;
  background: rgba(255, 255, 255, 0.2);
  border-radius: 6px;
  overflow: hidden;
  position: relative;
}

.progress-fill {
  height: 100%;
  background: linear-gradient(90deg, #3b82f6 0%, #8b5cf6 50%, #ec4899 100%);
  border-radius: 6px;
  transition: width 0.5s ease;
  position: relative;
  overflow: hidden;
}

.progress-fill::after {
  content: '';
  position: absolute;
  top: 0;
  left: -100%;
  width: 100%;
  height: 100%;
  background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.4), transparent);
  animation: shimmer 2s infinite;
}

@keyframes shimmer {
  0% { left: -100%; }
  100% { left: 100%; }
}

/* Responsive design */
@media (max-width: 768px) {
  .glass-card {
    padding: 16px;
    border-radius: 12px;
  }
  
  .btn-primary {
    padding: 10px 20px;
    font-size: 14px;
  }
}

/* Animaciones */
@keyframes fadeIn {
  from { opacity: 0; transform: translateY(20px); }
  to { opacity: 1; transform: translateY(0); }
}

.fade-in {
  animation: fadeIn 0.5s ease-out;
}

/* Efectos hover */
.hover-effect {
  transition: all 0.3s ease;
}

.hover-effect:hover {
  transform: scale(1.05);
  box-shadow: var(--shadow-heavy);
}
```

#### **Componentes React con Estilos:**
```javascript
// Componente de tarjeta con glassmorphism
const GlassCard = ({ children, className = '', ...props }) => {
  return (
    <div 
      className={`glass-card ${className}`}
      {...props}
    >
      {children}
    </div>
  );
};

// Componente de botón primario
const PrimaryButton = ({ children, onClick, disabled = false, ...props }) => {
  return (
    <button
      className="btn-primary"
      onClick={onClick}
      disabled={disabled}
      {...props}
    >
      {children}
    </button>
  );
};

// Componente de barra de progreso
const ProgressBar = ({ progress, showPercentage = true }) => {
  return (
    <div className="progress-container">
      <div className="progress-bar">
        <div 
          className="progress-fill"
          style={{ width: `${progress}%` }}
        />
      </div>
      {showPercentage && (
        <span className="progress-percentage">
          {progress}%
        </span>
      )}
    </div>
  );
};
```

---

## 🚀 **DEPLOYMENT Y PRODUCCIÓN**

### **📋 Configuración de Producción**

#### **Variables de Entorno:**
```env
# Producción
NODE_ENV=production
PORT=5000
FRONTEND_URL=https://tu-dominio.com

# Base de datos
DB_HOST=localhost
DB_PORT=5432
DB_NAME=agenda_calendario
DB_USER=calendario_user
DB_PASSWORD=tu_password_seguro

# JWT
JWT_SECRET=tu_jwt_secret_muy_seguro
JWT_EXPIRES_IN=24h

# Email
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_SECURE=false
EMAIL_USER=tuCorreo@gmail.com
EMAIL_PASS=tu_contraseña_de_aplicación

# Push Notifications
VAPID_PUBLIC_KEY=tu_vapid_public_key
VAPID_PRIVATE_KEY=tu_vapid_private_key
```

#### **Configuración de PM2:**
```json
// ecosystem.config.js
{
  "apps": [
    {
      "name": "backend-calendario",
      "script": "server.js",
      "cwd": "/var/www/calendario/backend",
      "instances": 1,
      "exec_mode": "fork",
      "env": {
        "NODE_ENV": "production",
        "PORT": 5000
      },
      "error_file": "/var/log/pm2/backend-error.log",
      "out_file": "/var/log/pm2/backend-out.log",
      "log_file": "/var/log/pm2/backend-combined.log"
    },
    {
      "name": "frontend-calendario",
      "script": "npm",
      "args": "start",
      "cwd": "/var/www/calendario/frontend",
      "instances": 1,
      "exec_mode": "fork",
      "env": {
        "NODE_ENV": "production",
        "PORT": 3000
      },
      "error_file": "/var/log/pm2/frontend-error.log",
      "out_file": "/var/log/pm2/frontend-out.log",
      "log_file": "/var/log/pm2/frontend-combined.log"
    }
  ]
}
```

### **🔧 Scripts de Deployment**

#### **Script de Instalación:**
```bash
#!/bin/bash
# setup.sh

echo "🚀 Configurando Vanguard Calendar..."

# Actualizar sistema
sudo apt update && sudo apt upgrade -y

# Instalar dependencias
sudo apt install -y curl wget git build-essential nginx postgresql postgresql-contrib

# Instalar Node.js
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs

# Instalar PM2
sudo npm install -g pm2

# Configurar PostgreSQL
sudo -u postgres psql -c "CREATE DATABASE agenda_calendario;"
sudo -u postgres psql -c "CREATE USER calendario_user WITH PASSWORD 'tu_password_seguro';"
sudo -u postgres psql -c "GRANT ALL PRIVILEGES ON DATABASE agenda_calendario TO calendario_user;"

# Configurar Nginx
sudo cp nginx.conf /etc/nginx/sites-available/calendario
sudo ln -s /etc/nginx/sites-available/calendario /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx

# Instalar dependencias del proyecto
cd /var/www/calendario/backend
npm install

cd /var/www/calendario/frontend
npm install

# Ejecutar migraciones
cd /var/www/calendario/backend
node migrations/run.js

# Iniciar aplicaciones con PM2
pm2 start ecosystem.config.js
pm2 save
pm2 startup

echo "✅ Instalación completada!"
```

#### **Script de Backup:**
```bash
#!/bin/bash
# backup.sh

echo "💾 Creando backup de Vanguard Calendar..."

BACKUP_DIR="/var/backups/calendario"
DATE=$(date +%Y%m%d_%H%M%S)

# Crear directorio de backup
mkdir -p $BACKUP_DIR

# Backup de base de datos
pg_dump -h localhost -U calendario_user agenda_calendario > $BACKUP_DIR/db_backup_$DATE.sql

# Backup de archivos
tar -czf $BACKUP_DIR/files_backup_$DATE.tar.gz /var/www/calendario/uploads

# Backup de configuración
tar -czf $BACKUP_DIR/config_backup_$DATE.tar.gz /var/www/calendario/backend/.env

echo "✅ Backup completado en $BACKUP_DIR"
```

---

## 🔍 **MONITOREO Y MANTENIMIENTO**

### **📊 Monitoreo del Sistema**

#### **Logs de PM2:**
```bash
# Ver logs en tiempo real
pm2 logs

# Ver logs de aplicación específica
pm2 logs backend-calendario
pm2 logs frontend-calendario

# Ver estado de aplicaciones
pm2 status

# Reiniciar aplicación
pm2 restart backend-calendario
pm2 restart frontend-calendario

# Recargar configuración
pm2 reload ecosystem.config.js
```

#### **Monitoreo de Base de Datos:**
```bash
# Verificar conexiones activas
sudo -u postgres psql -c "SELECT * FROM pg_stat_activity WHERE datname='agenda_calendario';"

# Verificar tamaño de base de datos
sudo -u postgres psql -c "SELECT pg_size_pretty(pg_database_size('agenda_calendario'));"

# Verificar tablas más grandes
sudo -u postgres psql -c "
SELECT 
    schemaname,
    tablename,
    pg_size_pretty(pg_total_relation_size(schemaname||'.'||tablename)) as size
FROM pg_tables 
WHERE schemaname = 'public'
ORDER BY pg_total_relation_size(schemaname||'.'||tablename) DESC;
"
```

### **🛠️ Mantenimiento Regular**

#### **Tareas de Mantenimiento:**
```bash
# Limpiar logs antiguos
sudo find /var/log/pm2 -name "*.log" -mtime +30 -delete

# Limpiar archivos temporales
sudo find /tmp -type f -mtime +7 -delete

# Actualizar sistema
sudo apt update && sudo apt upgrade -y

# Reiniciar servicios
sudo systemctl restart nginx
sudo systemctl restart postgresql
pm2 restart all
```

#### **Monitoreo de Rendimiento:**
```bash
# Verificar uso de CPU y memoria
htop

# Verificar uso de disco
df -h

# Verificar conexiones de red
netstat -tulpn

# Verificar procesos de Node.js
ps aux | grep node
```

---

## 🎯 **ROADMAP Y FUTURAS MEJORAS**

### **✅ Funcionalidades Completadas**

#### **Sistema Base:**
- [x] Autenticación JWT con roles
- [x] Gestión de usuarios completa
- [x] Sistema de configuración dinámico
- [x] Diseño responsive con glassmorphism
- [x] PWA con funcionalidad offline

#### **Sistema de Tareas:**
- [x] CRUD completo de tareas
- [x] Vista Kanban con drag & drop
- [x] Sistema de asignaciones múltiples
- [x] Comentarios y historial
- [x] Barra de progreso profesional
- [x] Adjuntos de archivos
- [x] Proyectos y templates

#### **Sistema de Eventos:**
- [x] CRUD completo de eventos
- [x] Asignación múltiple de usuarios
- [x] Recordatorios automáticos
- [x] Integración con calendario

#### **Notificaciones:**
- [x] Push notifications con VAPID
- [x] Email notifications con Nodemailer
- [x] Notificaciones del sistema
- [x] Limpieza automática de duplicados

#### **Dashboard y Reportes:**
- [x] Estadísticas en tiempo real
- [x] Widgets interactivos
- [x] Tareas recientes
- [x] Eventos próximos

### **🚧 En Desarrollo**

#### **Mejoras de Rendimiento:**
- [ ] Cache Redis para consultas frecuentes
- [ ] Optimización de queries de base de datos
- [ ] Compresión de imágenes automática
- [ ] CDN para archivos estáticos

#### **Funcionalidades Avanzadas:**
- [ ] Sistema de roles granular
- [ ] Permisos por módulo
- [ ] Auditoría completa de acciones
- [ ] Exportación a PDF/Excel

### **📋 Planeado**

#### **Integraciones:**
- [ ] Google Calendar sync
- [ ] Slack notifications
- [ ] Microsoft Teams integration
- [ ] Webhooks para sistemas externos

#### **Móvil:**
- [ ] App nativa React Native
- [ ] Notificaciones push nativas
- [ ] Sincronización offline mejorada
- [ ] Geolocalización para eventos

#### **Analytics:**
- [ ] Dashboard de métricas avanzadas
- [ ] Reportes de productividad
- [ ] Gráficos de rendimiento
- [ ] Exportación de datos

---

## 📚 **RECURSOS Y DOCUMENTACIÓN**

### **🔗 Enlaces Útiles**

#### **Documentación Oficial:**
- [React Documentation](https://reactjs.org/docs/)
- [Node.js Documentation](https://nodejs.org/docs/)
- [PostgreSQL Documentation](https://www.postgresql.org/docs/)
- [Express.js Documentation](https://expressjs.com/)
- [PWA Documentation](https://web.dev/progressive-web-apps/)

#### **Herramientas de Desarrollo:**
- [Vite Documentation](https://vitejs.dev/)
- [SweetAlert2 Documentation](https://sweetalert2.github.io/)
- [Axios Documentation](https://axios-http.com/)
- [PM2 Documentation](https://pm2.keymetrics.io/)

### **📖 Guías de Usuario**

#### **Para Administradores:**
1. **Configuración del Sistema:** Configurar nombre, colores, logo
2. **Gestión de Usuarios:** Crear, editar, eliminar usuarios
3. **Configuración de Email:** Configurar SMTP para notificaciones
4. **Configuración de Push:** Configurar VAPID keys
5. **Backup y Restauración:** Realizar backups regulares

#### **Para Usuarios:**
1. **Instalación PWA:** Instalar aplicación en móvil/escritorio
2. **Gestión de Tareas:** Crear, asignar, completar tareas
3. **Gestión de Eventos:** Crear eventos y recordatorios
4. **Notificaciones:** Configurar notificaciones push y email
5. **Archivos Adjuntos:** Subir y descargar archivos

---

## 🎉 **CONCLUSIÓN**

**Vanguard Calendar** es un sistema completo y moderno de gestión de calendario y tareas que combina las mejores prácticas de desarrollo web con funcionalidades avanzadas como PWA, push notifications, y diseño responsive. El sistema está diseñado para ser escalable, mantenible y fácil de usar, proporcionando una experiencia de usuario excepcional en todos los dispositivos.

### **🌟 Características Destacadas:**

- **✅ Sistema 100% funcional** con todas las características implementadas
- **✅ PWA completa** con instalación nativa y funcionalidad offline
- **✅ Notificaciones push** en tiempo real
- **✅ Diseño moderno** con glassmorphism y responsive design
- **✅ Sistema de archivos** con control de versiones
- **✅ Dashboard interactivo** con estadísticas en tiempo real
- **✅ Seguridad robusta** con JWT y bcrypt
- **✅ Desplegado en producción** en VPS de Hostinger

### **🚀 Próximos Pasos:**

1. **Monitoreo continuo** del sistema en producción
2. **Backups regulares** de base de datos y archivos
3. **Actualizaciones de seguridad** y dependencias
4. **Mejoras basadas en feedback** de usuarios
5. **Expansión de funcionalidades** según necesidades

---

**Desarrollado con ❤️ para educación y productividad**

**Última actualización:** Octubre 2024  
**Versión:** v2.3.1  
**Estado:** ✅ Producción

---

*Esta documentación proporciona una guía completa del sistema Vanguard Calendar, incluyendo arquitectura, implementación, deployment y mantenimiento. Para soporte técnico o consultas adicionales, contactar al equipo de desarrollo.*
