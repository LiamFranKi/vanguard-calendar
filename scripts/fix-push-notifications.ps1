# ==========================================
# SCRIPT PARA SOLUCIONAR PUSH NOTIFICATIONS
# ==========================================
# Este script te ayuda a solucionar los conflictos de push notifications
# cuando usas múltiples perfiles de Chrome

Write-Host "🔧 SOLUCIONADOR DE PUSH NOTIFICATIONS" -ForegroundColor Cyan
Write-Host "=====================================" -ForegroundColor Cyan
Write-Host ""

# Verificar si tienes Putty instalado
$puttyPath = Get-Command plink -ErrorAction SilentlyContinue
if (-not $puttyPath) {
    Write-Host "❌ Putty no está instalado o no está en el PATH" -ForegroundColor Red
    Write-Host "   Descarga Putty desde: https://www.putty.org/" -ForegroundColor Yellow
    Write-Host "   O usa WinSCP para conectarte al servidor" -ForegroundColor Yellow
    exit 1
}

Write-Host "✅ Putty encontrado" -ForegroundColor Green
Write-Host ""

# Solicitar información del servidor
$serverIP = Read-Host "Ingresa la IP del servidor VPS"
$username = Read-Host "Ingresa tu usuario del servidor"
$password = Read-Host "Ingresa tu contraseña del servidor" -AsSecureString
$passwordPlain = [Runtime.InteropServices.Marshal]::PtrToStringAuto([Runtime.InteropServices.Marshal]::SecureStringToBSTR($password))

Write-Host ""
Write-Host "🔍 Conectando al servidor..." -ForegroundColor Yellow

# Función para ejecutar comandos en el servidor
function Execute-ServerCommand {
    param($command)
    $fullCommand = "echo '$passwordPlain' | sudo -S $command"
    $result = plink -ssh $username@$serverIP -pw $passwordPlain $fullCommand 2>$null
    return $result
}

# Función para ejecutar comandos de base de datos
function Execute-DatabaseCommand {
    param($command)
    $fullCommand = "echo '$passwordPlain' | sudo -u postgres psql -d agenda_calendario -c `"$command`""
    $result = plink -ssh $username@$serverIP -pw $passwordPlain $fullCommand 2>$null
    return $result
}

try {
    # Verificar conexión
    Write-Host "🔍 Verificando conexión..." -ForegroundColor Yellow
    $testResult = plink -ssh $username@$serverIP -pw $passwordPlain "echo 'Conexión exitosa'" 2>$null
    
    if (-not $testResult) {
        throw "No se pudo conectar al servidor"
    }
    
    Write-Host "✅ Conexión exitosa al servidor" -ForegroundColor Green
    Write-Host ""
    
    # PASO 1: Ver suscripciones actuales
    Write-Host "📊 PASO 1: Verificando suscripciones actuales..." -ForegroundColor Cyan
    $currentSubs = Execute-DatabaseCommand "SELECT usuario_id, COUNT(*) as suscripciones FROM push_subscriptions GROUP BY usuario_id ORDER BY usuario_id;"
    Write-Host $currentSubs -ForegroundColor White
    Write-Host ""
    
    # PASO 2: Limpiar suscripciones duplicadas
    Write-Host "🧹 PASO 2: Limpiando suscripciones duplicadas..." -ForegroundColor Cyan
    $cleanupResult = Execute-DatabaseCommand "DELETE FROM push_subscriptions WHERE id NOT IN (SELECT DISTINCT ON (usuario_id, endpoint) id FROM push_subscriptions ORDER BY usuario_id, endpoint, updated_at DESC);"
    Write-Host "✅ Suscripciones duplicadas eliminadas" -ForegroundColor Green
    Write-Host ""
    
    # PASO 3: Verificar resultado
    Write-Host "📊 PASO 3: Verificando resultado..." -ForegroundColor Cyan
    $finalSubs = Execute-DatabaseCommand "SELECT usuario_id, COUNT(*) as suscripciones FROM push_subscriptions GROUP BY usuario_id ORDER BY usuario_id;"
    Write-Host $finalSubs -ForegroundColor White
    Write-Host ""
    
    # PASO 4: Reiniciar backend
    Write-Host "🔄 PASO 4: Reiniciando backend..." -ForegroundColor Cyan
    $restartResult = Execute-ServerCommand "pm2 restart backend-calendario"
    Write-Host "✅ Backend reiniciado" -ForegroundColor Green
    Write-Host ""
    
    # PASO 5: Verificar estado del backend
    Write-Host "📊 PASO 5: Verificando estado del backend..." -ForegroundColor Cyan
    $backendStatus = Execute-ServerCommand "pm2 status"
    Write-Host $backendStatus -ForegroundColor White
    Write-Host ""
    
    Write-Host "🎉 ¡PROCESO COMPLETADO EXITOSAMENTE!" -ForegroundColor Green
    Write-Host ""
    Write-Host "📋 PRÓXIMOS PASOS:" -ForegroundColor Yellow
    Write-Host "1. Abre Chrome y ve a https://calendar.vanguardschools.com" -ForegroundColor White
    Write-Host "2. Ve a Configuración → Push Notifications" -ForegroundColor White
    Write-Host "3. Verifica que muestra '1 suscripción activa'" -ForegroundColor White
    Write-Host "4. Prueba una notificación de prueba" -ForegroundColor White
    Write-Host "5. Si hay problemas, usa el botón 'Limpiar Duplicados'" -ForegroundColor White
    Write-Host ""
    Write-Host "⚠️  IMPORTANTE:" -ForegroundColor Red
    Write-Host "- Usa UN SOLO perfil de Chrome por sesión" -ForegroundColor White
    Write-Host "- No grabes pantalla mientras usas notificaciones" -ForegroundColor White
    Write-Host "- Cierra otras ventanas del sistema antes de abrir nueva" -ForegroundColor White
    
} catch {
    Write-Host "❌ ERROR: $($_.Exception.Message)" -ForegroundColor Red
    Write-Host ""
    Write-Host "🔧 SOLUCIONES ALTERNATIVAS:" -ForegroundColor Yellow
    Write-Host "1. Usa WinSCP para conectarte al servidor" -ForegroundColor White
    Write-Host "2. Ejecuta los comandos manualmente en Putty" -ForegroundColor White
    Write-Host "3. Usa el botón 'Limpiar Duplicados' en la interfaz web" -ForegroundColor White
}

Write-Host ""
Write-Host "Presiona cualquier tecla para salir..." -ForegroundColor Gray
$null = $Host.UI.RawUI.ReadKey("NoEcho,IncludeKeyDown")

