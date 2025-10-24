-- ==========================================
-- SCRIPT PARA LIMPIAR SUSCRIPCIONES DUPLICADAS
-- ==========================================
-- Este script elimina las suscripciones duplicadas de push notifications
-- manteniendo solo la más reciente por endpoint para cada usuario

-- Ver suscripciones actuales
SELECT 
    ps.id,
    ps.usuario_id,
    u.nombres || ' ' || u.apellidos as usuario,
    ps.endpoint,
    ps.created_at,
    ps.updated_at
FROM push_subscriptions ps
JOIN usuarios u ON ps.usuario_id = u.id
ORDER BY ps.usuario_id, ps.created_at DESC;

-- Contar suscripciones por usuario
SELECT 
    usuario_id,
    u.nombres || ' ' || u.apellidos as usuario,
    COUNT(*) as total_suscripciones
FROM push_subscriptions ps
JOIN usuarios u ON ps.usuario_id = u.id
GROUP BY usuario_id, u.nombres, u.apellidos
HAVING COUNT(*) > 1
ORDER BY total_suscripciones DESC;

-- Eliminar suscripciones duplicadas (mantener solo la más reciente por endpoint)
DELETE FROM push_subscriptions 
WHERE id NOT IN (
    SELECT DISTINCT ON (usuario_id, endpoint) id
    FROM push_subscriptions 
    ORDER BY usuario_id, endpoint, updated_at DESC
);

-- Verificar resultado después de la limpieza
SELECT 
    ps.usuario_id,
    u.nombres || ' ' || u.apellidos as usuario,
    COUNT(*) as suscripciones_restantes
FROM push_subscriptions ps
JOIN usuarios u ON ps.usuario_id = u.id
GROUP BY ps.usuario_id, u.nombres, u.apellidos
ORDER BY ps.usuario_id;

-- Ver suscripciones finales
SELECT 
    ps.id,
    ps.usuario_id,
    u.nombres || ' ' || u.apellidos as usuario,
    ps.endpoint,
    ps.created_at,
    ps.updated_at
FROM push_subscriptions ps
JOIN usuarios u ON ps.usuario_id = u.id
ORDER BY ps.usuario_id, ps.created_at DESC;

