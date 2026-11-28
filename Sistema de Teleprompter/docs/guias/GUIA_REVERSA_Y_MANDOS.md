# Guía: Reversa y Mandos Bluetooth - Teleprompter Pro v3.1.0

> **Guía histórica, no vigente para 3.2.2.** Algunas afirmaciones de las secciones siguientes no reflejan el comportamiento implementado. En particular, la reversa no intercambia Anterior y Siguiente; el selector Bluetooth no garantiza lectura HID ni compatibilidad con presentadores; la lista de dispositivos no confirma la detección de gamepads y no se ha verificado la latencia indicada. Consulte el [manual actualizado de la versión 3.2.2](MANUAL_TELEPROMPTER_PRO_3.2.2.md), secciones 6, 11 y 12.

## Tabla de contenidos
1. [Funcionalidad de Reversa](#funcionalidad-de-reversa)
2. [Mandos Bluetooth](#mandos-bluetooth)
3. [Gamepads USB](#gamepads-usb)
4. [Mapeo de Botones](#mapeo-de-botones)
5. [Solución de Problemas](#solución-de-problemas)

---

## Funcionalidad de Reversa

### ¿Qué es la Reversa?
La reversa invierte la dirección del desplazamiento de texto. En lugar de que el texto baje (avance normal), subirá hacia el operador. Es útil para:
- Grabar videos en reversa
- Corregir posiciones de lectura
- Presentaciones especiales donde el presentador se mueve hacia atrás

### Cómo activar la Reversa

**Opción 1: Teclado**
- Presiona **R** para alternar (activar/desactivar)

**Opción 2: Interfaz gráfica**
- Busca el botón de reversa (icono de rebobinar ⏪) en la barra de transporte
- Haz clic para activar/desactivar
- El botón se ilumina cuando está activo

### Comportamiento

| Estado | Desplazamiento | Velocidad |
|--------|----------------|-----------|
| Reversa OFF | Hacia abajo ↓ | 0.5 - 60 (adelante) |
| Reversa ON | Hacia arriba ↑ | 0.5 - 60 (atrás) |

### Combinaciones útiles
- **Reversa + Pausar**: Posiciona el texto manualmente hacia arriba/abajo
- **Reversa + Siguiente Historia**: Salta a la historia anterior
- **Reversa + Anterior Historia**: Salta a la historia siguiente (invertido)

---

## Mandos Bluetooth

### Presentadores Inalámbricos

Los presentadores Bluetooth estándar (como los mostrados en las imágenes) se conectan automáticamente:

**Tipos soportados:**
- ✅ Puntero Láser USB + Botones Avance/Retroceso (Puntero Power Point)
- ✅ Presentador con Control Recargable 
- ✅ Mandos de diapositivas genéricos

**Pasos para conectar:**

1. Ir a **Ajustes → Dispositivos**
2. Hacer clic en **"Emparejar dispositivo Bluetooth"**
3. Seleccionar el dispositivo en el cuadro de diálogo del navegador
4. Confirmar la conexión en el navegador/SO

**Botones disponibles en presentadores:**
- 🔵 **Botón Avance** (→): Historia siguiente
- 🔵 **Botón Retroceso** (←): Historia anterior
- 🔴 **Puntero Láser**: Compatible (visualización)

### Gamepads Inalámbricos

También se soportan controles de juego estándar:

**Xbox Controller:**
```
       Y (Blank)
    X (Reversa)
LB              RB (Siguiente)
(Anterior)
      A (Play)
       B (Stop)
```

**PlayStation Controller:**
- Triángulo = Blanking
- Cuadrado = Reversa
- Círculo = Detener
- X = Reproducir

### Configuración de Gamepad

Los gamepads se **detectan automáticamente**:
1. Conecta el gamepad por USB o empareja via Bluetooth en el SO
2. Presiona cualquier botón para activar
3. Los botones funcionan inmediatamente
4. Ver lista en **Ajustes → Dispositivos**

---

## Gamepads USB

### Conexión
1. Conecta el gamepad al puerto USB
2. El dispositivo se detectará automáticamente
3. Presiona un botón para confirmar detección

### No requiere:
- ❌ Instalación de drivers (en Windows 10+)
- ❌ Software adicional
- ❌ Emparejamiento previo

### Latencia
- Típicamente < 50ms desde botón presionado hasta acción

---

## Mapeo de Botones

### Gamepad Estándar

| Botón | Acción |
|-------|--------|
| **A / Círculo** | Reproducir/Pausar (Espacio) |
| **B / Cruz** | Detener (F8) |
| **X / Cuadrado** | Reversa (R) |
| **Y / Triángulo** | Blanking (Shift+F9) |
| **LB / L1** | Historia Anterior (PageUp) |
| **RB / R1** | Historia Siguiente (PageDown) |
| **Left Stick X** | Control de velocidad |
| **Right Stick Y** | Nudge/Desplazamiento manual |

### Presentador Inalámbrico

| Botón | Acción |
|-------|--------|
| **◀ Retroceso** | Historia Anterior |
| **▶ Avance** | Historia Siguiente |
| **Puntero Láser** | Visualización (sin función) |

### Atajo de teclado tradicional

| Tecla | Acción |
|-------|--------|
| **Espacio / F10** | Reproducir/Pausar |
| **F8** | Detener |
| **R** | Reversa |
| **Shift+F9 / B** | Blanking |
| **PageUp / F11** | Historia Anterior |
| **PageDown / F12** | Historia Siguiente |
| **↑ / ↓** | Aumentar/Reducir velocidad |
| **+ / -** | Aumentar/Reducir fuente |

---

## Solución de Problemas

### El dispositivo Bluetooth no aparece

**Problema**: "Emparejar dispositivo Bluetooth" no funciona

**Soluciones:**
1. ✅ Verifica que tu navegador soporta Bluetooth (Chrome, Edge, Opera)
2. ✅ Asegúrate que Bluetooth esté activado en tu SO
3. ✅ Reinicia el dispositivo Bluetooth
4. ✅ Cierra otras aplicaciones que usen Bluetooth
5. ✅ Prueba con Firefox o manualmente empareja el dispositivo en el SO

**Fallback**: Los gamepads USB funcionan sin Bluetooth API

---

### El gamepad no funciona

**Problema**: Presiono botones pero no pasa nada

**Soluciones:**
1. ✅ Presiona un botón para activar la detección
2. ✅ Ve a **Ajustes → Dispositivos** para verificar conexión
3. ✅ En Windows, ejecuta **Control Panelio** → **Dispositivos** → **Configurar controlador de juego**
4. ✅ Prueba en otro puerto USB
5. ✅ Reinicia la aplicación

---

### La reversa se activa sola

**Problema**: El text desaparece hacia arriba inesperadamente

**Soluciones:**
1. ✅ Presiona **R** para desactivar reversa
2. ✅ Haz clic en el botón reversa en la barra de transporte (⏪)
3. ✅ Reinicia si persiste

---

### Latencia alta en gamepad

**Problema**: Los botones responden lentamente

**Soluciones:**
1. ✅ Desconecta otros dispositivos Bluetooth
2. ✅ Aleja el gamepad de fuentes de interferencia (microondas, WiFi)
3. ✅ Usa una conexión USB en lugar de Bluetooth si es posible
4. ✅ Cierra otras pestañas del navegador

---

## Consejos Pro

### Presentaciones en Vivo
1. Usa **reversa** para ajustar rápidamente si el presentador se movió
2. Atajo **R** es más rápido que el ratón bajo presión
3. Ten el gamepad mano como respaldo si falla el presentador

### Grabación de Video
1. Reversa es útil para "regrabar" secciones
2. Mantén la velocidad constante para mejor resultado
3. Haz pruebas antes de la transmisión en vivo

### Comodidad del Operador
- 📱 Mantén el mando a mano, no cerca de la pantalla del prompter
- 🎮 Los gamepads son más cómodos para sesiones largas
- 🔌 Usa USB si necesitas estabilidad; Bluetooth para libertad de movimiento

---

## Más Información

- Para atajos personalizados: **Ajustes → Atajos**
- Para cambiar velocidad predeterminada: **Ajustes → Texto → Velocidad inicial**
- Contacto: Consulta la documentación completa en `/docs`
