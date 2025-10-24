-- ================================================
-- SOLO INSERTAR DATOS - SISTEMA AGENDA CALENDARIO
-- ================================================

SET timezone = 'America/Lima';

-- Limpiar datos existentes (opcional)
TRUNCATE TABLE usuarios, projects, tareas, eventos, notificaciones, tarea_asignaciones, evento_asignaciones, push_subscriptions, configuracion_sistema RESTART IDENTITY CASCADE;

-- ================================================
-- INSERTAR USUARIOS
-- ================================================
INSERT INTO usuarios (id, nombres, apellidos, email, telefono, clave, rol, activo, avatar, ultimo_acceso, configuracion, created_at, updated_at, dni) VALUES
(1, 'Walter', 'Lozano Alcalde', 'walterlozanoalcalde@gmail.com', '970877642', '$2b$10$xGq5H4tsSJk6JfyyeFu9GO/fqlj.nIRnYaYw7qaFDm0952mzmoiZq', 'administrador', TRUE, '/uploads/avatar-1760117236036-818529358.jpg', '2025-10-16T21:33:13.459Z', '{}', '2025-10-10T22:09:20.686Z', '2025-10-10T22:27:16.038Z', '11111111'),
(2, 'Rosario', 'Maravi Lagos', 'rosario.maravi@vanguardschools.edu.pe', '946592100', '$2b$10$8h8nbxONn5pFnMpu9.Sjwuc4Y2IF6c50CPrwvyZiGy2cMD36z6fHO', 'docente', TRUE, '/uploads/avatar-1760117680392-456794581.png', '2025-10-13T19:02:01.168Z', '{}', '2025-10-10T22:17:28.657Z', '2025-10-13T19:01:13.543Z', '09582711'),
(3, 'Perla', 'Lagos Santos', 'perla.lagos@vanguardschools.edu.pe', '940292084', '$2b$10$uj6Ga/wpSDlXMBYkE3UqCOSHynxCvDf2ig4ONE7HFqsqZIeBNxbUe', 'docente', TRUE, '/uploads/avatar-1760117753016-55031708.png', NULL, '{}', '2025-10-10T22:35:53.177Z', '2025-10-10T22:35:53.177Z', '10389412'),
(4, 'Diana', 'Velasquez Gil', 'dianavi54@gmail.com', '+14079631784', '$2b$10$aGbEXaYTJdPmJohIkkap9uT1zzninAj562ZEy/c1tbU.gfd9eR/Ia', 'docente', TRUE, '/uploads/avatar-1760117931613-295309209.png', NULL, '{}', '2025-10-10T22:38:51.778Z', '2025-10-10T22:38:51.778Z', '41912331'),
(5, 'Mario Roberto', 'Gomes', 'mariorgomes@gmail.com', '+514079632055', '$2b$10$q3T/HOe10Rc57mU7e0yc4e8c2hSFNQf1HHfRQPpebQ2eD7uQr4osq', 'docente', TRUE, '/uploads/avatar-1760118041457-367684139.png', NULL, '{}', '2025-10-10T22:40:41.609Z', '2025-10-14T19:58:23.305Z', '00048781');

-- ================================================
-- INSERTAR PROJECTS
-- ================================================
INSERT INTO projects (id, name, description, color, created_by, created_at, updated_at) VALUES
(1, 'General', 'Tareas generales del sistema', '#6b7280', NULL, '2025-10-11T01:24:45.810Z', '2025-10-11T01:24:45.810Z'),
(2, 'Desarrollo', 'Tareas de desarrollo y programación', '#3b82f6', NULL, '2025-10-11T01:24:45.810Z', '2025-10-11T01:24:45.810Z'),
(3, 'Diseño', 'Tareas de diseño y UX/UI', '#8b5cf6', NULL, '2025-10-11T01:24:45.810Z', '2025-10-11T01:24:45.810Z'),
(4, 'Marketing', 'Tareas de marketing y promoción', '#f59e0b', NULL, '2025-10-11T01:24:45.810Z', '2025-10-11T01:24:45.810Z'),
(5, 'Soporte', 'Tareas de soporte y mantenimiento', '#10b981', NULL, '2025-10-11T01:24:45.810Z', '2025-10-11T01:24:45.810Z');

-- ================================================
-- INSERTAR TAREAS
-- ================================================
INSERT INTO tareas (id, titulo, descripcion, fecha_vencimiento, prioridad, estado, categoria, color, creado_por, completado_por, fecha_completado, activo, created_at, updated_at, project_id, estimacion_horas, progreso, tags, fecha_inicio, recordatorios, metadata) VALUES
(2, 'Desarrollo Vangard Calendar', 'Desarrollo de aplicativo Vanguard Calendar, tanto para web como para celular, autogestionado, eventos, calendario, tareas, etc', '2025-10-23T06:42:00.000Z', 'media', 'en_progreso', 'general', '#ff9800', 1, NULL, NULL, TRUE, '2025-10-10T21:43:33.451Z', '2025-10-11T17:17:56.024Z', 2, '52.00', 10, ARRAY['eventos','calendario','tareas'], NULL, NULL, NULL),
(3, 'Evento Dia del Colegio Vanguard', 'Preparativos para el evento central del día del colegio', '2025-11-15T10:01:00.000Z', 'urgente', 'pendiente', 'general', '#ff9800', 1, NULL, NULL, TRUE, '2025-10-10T22:02:31.570Z', '2025-10-10T22:02:31.570Z', 4, '70.00', 2, ARRAY['fiestavanguard'], NULL, NULL, NULL),
(4, 'Festidanza Vanguard Schools', 'Preparacion para el evento de Festidanza del colegio', '2025-10-31T03:14:00.000Z', 'media', 'pendiente', 'general', '#ff9800', 1, NULL, NULL, TRUE, '2025-10-10T22:14:50.950Z', '2025-10-11T15:59:02.651Z', 1, '50.00', 4, ARRAY['festidanza'], NULL, NULL, NULL),
(7, 'Tarea Prueba', 'Tarea Prueba', '2025-10-11T11:44:00.000Z', 'media', 'completada', 'general', '#ff9800', 1, NULL, NULL, TRUE, '2025-10-11T16:45:01.024Z', '2025-10-16T21:15:40.541Z', 2, '20.00', 100, ARRAY[]::text[], NULL, NULL, NULL),
(10, 'Tarea de Prueba - 4to Bimestre', 'Empezamos el 4to bimestre con fuerza y muchas ganas', '2025-10-14T23:16:00.000Z', 'alta', 'pendiente', 'general', '#ff9800', 1, NULL, NULL, TRUE, '2025-10-11T19:16:32.580Z', '2025-10-11T19:16:32.580Z', 1, '8.00', 0, ARRAY['4toBimestre'], NULL, NULL, NULL),
(11, 'Mejoremos El Contrato de Servicios 2026', 'Mejoremos El Contrato de Servicios 2026', '2025-10-11T21:58:00.000Z', 'alta', 'pendiente', 'general', '#ff9800', 1, NULL, NULL, TRUE, '2025-10-11T20:59:23.322Z', '2025-10-11T20:59:23.322Z', 2, '2.00', 0, ARRAY['contrato2026'], NULL, NULL, NULL),
(13, 'Prueba Borraryaaaa', 'Borrame ya', '2025-10-18T02:16:00.000Z', 'media', 'cancelada', 'general', '#ff9800', 1, NULL, NULL, TRUE, '2025-10-16T21:16:41.764Z', '2025-10-16T21:24:55.168Z', 5, '20.00', 5, ARRAY[]::text[], NULL, NULL, NULL);

-- ================================================
-- INSERTAR EVENTOS
-- ================================================
INSERT INTO eventos (id, titulo, descripcion, fecha_inicio, fecha_fin, ubicacion, tipo_evento, color, todo_el_dia, recordatorio_minutos, creado_por, activo, created_at, updated_at) VALUES
(2, 'Evento Prueba 1', ' Evento Prueba 1 ok', '2025-10-12T12:00:00.000Z', '2025-10-12T14:00:00.000Z', 'Vanguard Schools', 'general', '#b5a245', FALSE, 15, 1, TRUE, '2025-10-11T16:46:27.542Z', '2025-10-11T16:46:27.542Z'),
(3, 'Evento Prueba 2', 'Evento Prueba 2', '2025-10-11T10:00:00.000Z', '2025-10-11T10:00:00.000Z', 'Cancha Vanguard', 'general', '#f3311b', TRUE, 15, 1, TRUE, '2025-10-11T16:48:10.407Z', '2025-10-11T16:48:10.407Z'),
(4, 'Evento Prueba 3', 'Evento Prueba 3 si', '2025-10-25T10:00:00.000Z', '2025-10-25T10:00:00.000Z', 'Piscina Vanguard', 'general', '#22c55e', TRUE, 15, 1, TRUE, '2025-10-11T16:49:59.074Z', '2025-10-11T16:49:59.074Z'),
(5, 'Evento Nuevo 4', 'Evento Nuevo 4', '2025-10-18T10:00:00.000Z', '2025-10-18T10:00:00.000Z', 'Biblioteca Vanguard', 'general', '#583894', FALSE, 15, 1, TRUE, '2025-10-11T16:51:54.735Z', '2025-10-11T16:51:54.735Z'),
(7, 'Evento de Prueba - Fiesta Romana', 'Inciamos una fiesta romana', '2025-10-15T22:00:00.000Z', '2025-10-16T04:00:00.000Z', 'Vanguard Schools', 'general', '#09953c', FALSE, 15, 1, TRUE, '2025-10-11T19:24:07.236Z', '2025-10-11T19:24:07.236Z'),
(13, 'Evento 5', 'Ecento de Prueba', '2025-10-21T03:50:00.000Z', '2025-10-21T03:50:00.000Z', 'Vanguard', 'general', '#22c55e', FALSE, 15, 1, TRUE, '2025-10-16T22:50:56.838Z', '2025-10-16T22:50:56.838Z');

-- ================================================
-- INSERTAR NOTIFICACIONES
-- ================================================
INSERT INTO notificaciones (id, usuario_id, titulo, mensaje, tipo, relacionado_tipo, relacionado_id, leida, enviada_push, enviada_email, created_at) VALUES
(1, 1, '📋 Nueva tarea asignada', 'Has sido asignado a la tarea: "Tarea de Prueba"', 'info', 'tarea', 5, TRUE, FALSE, FALSE, '2025-10-11T15:08:37.756Z'),
(2, 2, '📋 Nueva tarea asignada', 'Has sido asignado a la tarea: "Tarea de Prueba"', 'info', 'tarea', 5, TRUE, FALSE, FALSE, '2025-10-11T15:08:37.757Z'),
(3, 3, '📋 Nueva tarea asignada', 'Has sido asignado a la tarea: "Tarea de Prueba"', 'info', 'tarea', 5, FALSE, FALSE, FALSE, '2025-10-11T15:08:37.758Z');

-- ================================================
-- INSERTAR TAREA_ASIGNACIONES
-- ================================================
INSERT INTO tarea_asignaciones (id, tarea_id, usuario_id, rol, notificado, created_at) VALUES
(6, 2, 4, 'asignado', FALSE, '2025-10-10T22:02:31.578Z'),
(7, 2, 3, 'asignado', FALSE, '2025-10-10T22:02:31.582Z'),
(8, 2, 2, 'asignado', FALSE, '2025-10-10T22:02:31.583Z'),
(9, 2, 1, 'asignado', FALSE, '2025-10-10T22:02:31.584Z');

-- ================================================
-- INSERTAR EVENTO_ASIGNACIONES
-- ================================================
INSERT INTO evento_asignaciones (id, evento_id, usuario_id, rol, notificado, confirmado, created_at) VALUES
(6, 2, 2, 'participante', FALSE, FALSE, '2025-10-11T16:46:27.546Z'),
(7, 2, 1, 'participante', FALSE, FALSE, '2025-10-11T16:46:27.552Z'),
(8, 3, 2, 'participante', FALSE, FALSE, '2025-10-11T16:48:10.414Z'),
(9, 3, 1, 'participante', FALSE, FALSE, '2025-10-11T16:48:10.420Z');

-- ================================================
-- INSERTAR CONFIGURACION_SISTEMA
-- ================================================
INSERT INTO configuracion_sistema (id, nombre_proyecto, logo, logo_favicon, color_primario, color_secundario, email_sistema, telefono_sistema, direccion_sistema, descripcion_proyecto, activo, created_at, updated_at) VALUES
(1, 'Vanguard Calendar', '/uploads/avatar-1760641465099-582260177.png', '/uploads/avatar-1760122286963-446875693.png', '#1976d2', '#764ba2', 'walterlozanoalcalde@gmail.com', '+51 970 877 642', 'Lima, Perú', 'Sistema moderno de agenda y calendario con notificaciones. Gestiona eventos, tareas y mantén tu equipo organizado.', TRUE, '2025-10-10T19:55:02.381Z', '2025-10-16T20:48:24.357Z');

-- ================================================
-- FIN DEL INSERT
-- ================================================
