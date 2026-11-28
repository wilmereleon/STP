# Changelog - Teleprompter Pro v3.1.0

## Novedades en v3.1.0 (28 de Noviembre de 2026)

### ✨ Nuevas Características

#### 🔄 Funcionalidad de Reversa
- **Reproducción en reversa**: Ahora puedes invertir la dirección de desplazamiento del texto
- **Atajo de teclado**: Presiona **R** para activar/desactivar la reversa
- **Botón en la barra de herramientas**: Icono de reversa (rebobinar) junto a los controles de transporte
- **Estados visuales**: El botón se ilumina cuando la reversa está activa
- **Integración completa**: Funciona con todas las velocidades y comandos de navegación

#### 📱 Soporte para Mandos Bluetooth y Inalámbricos
- **Presentadores Bluetooth**: Empareja presentadores inalámbricos de diapositivas
  - Botón de avance: Historia siguiente
  - Botón de retroceso: Historia anterior
  - Puntero láser: Compatible
  
- **Gamepads USB/Bluetooth**: Mapeo automático de botones
  - A: Reproducir/Pausar
  - B: Detener
  - X: Reversa
  - Y: Blanking
  - LB: Historia anterior
  - RB: Historia siguiente
  - Joysticks: Control de velocidad y posición

- **Nueva pestaña de Ajustes**: "Dispositivos"
  - Buscar y emparejar dispositivos Bluetooth
  - Listar dispositivos conectados
  - Desconectar dispositivos
  - Información sobre botones soportados

#### 🎮 Mapeo de Controles
Los siguientes dispositivos son automáticamente soportados:
- Presentadores Bluetooth estándar (HID)
- Gamepads Xbox, PlayStation, Nintendo
- Mandos genéricos USB HID
- Entrada de teclado tradicional
- Rueda del ratón

### 🔧 Cambios Técnicos
- Nuevo módulo `bluetooth.ts`: Gestión de dispositivos Bluetooth y gamepads
- Integración con Gamepad API estándar del navegador
- Soporte para Web Bluetooth API cuando está disponible
- Polling automático de gamepads cada 100ms
- Mapeo configurable de botones

### 📝 Cambios en la Interfaz
- Botón de Reversa agregado en la barra de transporte
- Nueva pestaña "Dispositivos" en Ajustes
- Indicador visual cuando reversa está activa
- Mensajes informativos en la barra de estado

### 🐛 Correcciones
- Mejora en el cálculo de posición con dirección invertida
- Validación de dispositivos conectados

## Versión Anterior: v3.0.0
Para ver cambios de versiones anteriores, consulta el historial de Git.

## Instalación
Descarga y ejecuta: `Teleprompter Pro-Setup-3.1.0.exe`

## Notas Importantes
- **Compatibilidad de Bluetooth**: Requiere navegador moderno con soporte para Gamepad API
- **USB vs Bluetooth**: Los gamepads USB funcionan automáticamente; los Bluetooth pueden requerir emparejamiento previo en el SO
- **Preservación de ajustes**: Tu configuración anterior se conserva automáticamente

## Próximas mejoras planeadas
- Grabación de macros de comandos
- Perfiles de control personalizados
- Exportación de estadísticas de uso
- Integración con sistemas de estudio (NDI, RTMP)
