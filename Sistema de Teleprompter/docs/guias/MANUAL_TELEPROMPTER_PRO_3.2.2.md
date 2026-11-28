# Manual de Teleprompter Pro 3.2.2

## 1. Propósito y alcance

Este manual describe la aplicación de operador de la versión **3.2.2**: preparación de guiones, operación de la lectura, ventanas de salida, ajustes, archivos y solución de problemas. También incluye un mapa técnico de sus componentes.

El operador permite leer una secuencia continua de historias en una vista previa y en una o varias ventanas de salida. Puede funcionar como aplicación de escritorio o en el navegador. El operador y sus salidas se sincronizan en el **mismo equipo y origen**; esta función no constituye por sí sola una conexión entre computadoras.

**Importante:** haga una prueba completa con sus monitores y mandos antes de una transmisión. Algunas funciones de dispositivos y la distribución para macOS requieren verificación en el equipo de destino; consulte las secciones 12 y 17.

## 2. Conceptos básicos

| Término | Significado |
|---|---|
| Run Order | Lista ordenada de historias que componen una sesión. |
| Historia | Unidad con número, título o slugline, texto y estado de flotación. |
| Slugline | Título breve que identifica una historia. |
| Operador | Ventana principal desde la que se preparan y controlan los guiones. |
| Vista previa | Representación de la lectura en la ventana del operador. |
| Salida | Ventana independiente que muestra el texto al presentador. |
| Espejo | Salida invertida horizontalmente para un cristal de teleprompter. |
| Marcador o cue | Referencia que indica el punto de lectura. |
| Blanking | Ocultación del texto de salida, con fondo o mensaje configurado. |
| Flotar, FLT | Excluir temporalmente una historia de la salida sin eliminarla. |

## 3. Instalación, actualización y apertura

### 3.1 Windows

1. Cierre Teleprompter Pro si está abierto y exporte una copia de sus guiones importantes.
2. Ejecute `Teleprompter Pro-Setup-3.2.2.exe` y siga el asistente. El instalador no está firmado digitalmente; Windows puede mostrar una advertencia.
3. Para actualizar una versión anterior instalada y registrada con la misma identidad, utilice el mismo usuario y ámbito de instalación. El instalador está configurado para conservar los datos de usuario al reemplazarla.
4. Abra Teleprompter Pro desde el acceso directo. Verifique la versión distribuida y pruebe sus guiones antes de operar.

La actualización se inicia manualmente: la aplicación no busca ni descarga versiones nuevas por sí sola. Las instalaciones portátiles o con otra identidad pueden requerir una migración manual. La actualización entre versiones debe verificarse en el equipo de destino.

### 3.2 macOS

El proyecto está configurado para generar archivos DMG para Intel y Apple Silicon mediante `npm run electron:build:mac` **en una Mac**. En el entorno de desarrollo Windows utilizado para este manual no se generó ni probó el instalador de macOS.

Cuando se disponga de un DMG válido para su arquitectura, cierre la aplicación, abra el DMG y arrastre la aplicación a **Aplicaciones**. Para una actualización, confirme el reemplazo si macOS lo solicita. Para distribución sin advertencias de Gatekeeper se necesita firma y notarización de Apple.

### 3.3 Navegador y desarrollo

En la carpeta del proyecto `Sistema de Teleprompter`, instale las dependencias conforme a las instrucciones del proyecto, ejecute `npm run dev` y abra la dirección indicada por Vite con `#/operator`. Las ventanas emergentes deben estar permitidas. Las asociaciones `.stp` y la selección de monitores del escritorio corresponden a la aplicación instalada, no a una pestaña web.

## 4. Recorrido de la interfaz

La pantalla del operador contiene:

1. **Barra superior:** archivo, transporte, velocidad, fuente, salidas, ajustes y estado.
2. **Active Run Order:** lista y organización de historias.
3. **Story Editor:** edición y formato de la historia seleccionada.
4. **Prompter Preview:** vista previa y controles rápidos de presentación.
5. **Barra inferior:** mensajes, historia al aire, progreso, tiempo restante y salidas.

Seleccionar una historia para editarla no implica necesariamente que sea la historia al aire. Para mover la lectura use doble clic en la fila, **Intro**, **F6** o el botón de salto correspondiente.

## 5. Preparar una sesión

1. Conecte y configure los monitores que utilizará.
2. Pulse **Nuevo** para iniciar un Run Order o **Abrir** para importar uno existente.
3. Revise el orden, los títulos y los textos en la lista y el editor.
4. Marque como **FLT** las historias que no deban aparecer en la lectura.
5. Ajuste fuente, márgenes, marcador y velocidad en la vista previa.
6. Abra **Salida** o **Espejo**, compruebe el monitor y ajuste la pantalla completa.
7. Guarde una copia `.stp`; haga una lectura de prueba antes de ponerla al aire.

Si hay cambios pendientes, la aplicación solicita confirmación antes de crear otro Run Order o abrir un archivo mediante la interfaz. Al abrir un `.stp` desde el sistema operativo también solicita confirmación antes de sustituir el contenido no guardado.

## 6. Barra superior: archivo y transporte

### 6.1 Archivo

| Control | Función |
|---|---|
| Nuevo | Crea un Run Order con una historia nueva y detiene la reproducción. |
| Abrir | Selecciona un archivo `.stp`, `.json`, `.txt`, `.xlsx` o `.xls`. |
| Guardar | Descarga el Run Order como archivo `.stp` con contenido JSON. |
| TXT | Descarga una representación de texto estructurado. |

La ubicación de la descarga depende del navegador o de la configuración de Electron. Guardar no equivale a disponer de una copia externa: compruebe el archivo y respáldelo. La exportación TXT incluye las historias del Run Order, incluso las flotadas, pero no conserva el estado FLT como propiedad.

### 6.2 Transporte

| Control | Función |
|---|---|
| Anterior | Vuelve al inicio de la historia actual si la lectura avanzó más de una línea; de lo contrario, va a la anterior disponible. |
| Play / Pausa | Inicia o pausa el desplazamiento sin perder la posición. |
| Stop | Pausa y vuelve al comienzo del Run Order. |
| Siguiente | Salta a la siguiente historia disponible. |
| Reversa | Invierte la dirección de desplazamiento; el botón muestra su estado activo. |

Las historias flotadas no forman parte de la secuencia mostrada. La reversa cambia la **dirección del desplazamiento**, no el orden de los botones Anterior y Siguiente. En esta versión, al llegar al inicio en reversa la posición queda limitada al inicio; no se debe asumir una pausa automática allí.

### 6.3 Velocidad y fuente

La velocidad se ajusta entre **0,5 y 60,0** mediante el deslizador, los botones o los atajos. Los botones cambian la escala en pasos de 0,5. El movimiento real depende también del tamaño de la fuente y el interlineado; 60 produce tres veces el desplazamiento por segundo que 20 con los mismos ajustes.

La fuente de la salida admite **24 a 500 px lógicos**. Los botones cambian el valor en pasos de 8 px; el deslizador permite pasos de 1 px y el menú ofrece tamaños predefinidos. Este ajuste es distinto del tamaño visual del editor.

### 6.4 Salidas y estado

**Blank** oculta el texto en la salida. **Salida** abre una ventana normal y **Espejo** otra horizontalmente invertida. Los iconos de engranaje y teclado abren los ajustes y la ayuda de atajos. **PROMPTING** indica reproducción; **STANDBY**, que no está reproduciendo. El reloj superior muestra la hora local.

## 7. Active Run Order

Cada fila muestra número, estado, slugline y duración estimada. Haga clic para seleccionar y editar; haga doble clic para situar la lectura en esa historia. Arrastre una fila para cambiar su posición.

| Estado | Interpretación |
|---|---|
| AIR | Historia situada en el marcador mientras el transporte está reproduciendo. |
| CUE | Historia situada en el marcador mientras el transporte está detenido o pausado. |
| FLT | Historia excluida temporalmente de la salida. |

La barra de la lista permite **añadir**, **eliminar**, **flotar o restaurar**, **enviar al final**, **subir**, **bajar**, **renumerar**, **saltar a la selección** y activar **seguir la historia al aire**. Al seguirla, la selección y el editor acompañan la historia en lectura. Para cambiar el nombre del Run Order haga doble clic en su encabezado.

Con el foco en la lista, las flechas seleccionan filas, **Intro** salta a la selección y **Supr** solicita la eliminación. Una historia con texto requiere confirmación. El pie muestra el número de historias y el tiempo total estimado sin contar las flotadas.

## 8. Story Editor

El editor muestra la historia seleccionada, con campos **Nº**, **Slugline** y área de texto. Los cambios se reflejan en la vista previa y se transmiten a las salidas conectadas. El distintivo **AL AIRE** señala que la selección coincide con la historia que pasa por el marcador; **FLT** indica que está flotada.

### 8.1 Formato e instrucciones

Seleccione texto antes de aplicar formato desde la barra. El editor utiliza marcado ligero:

| Resultado | Escriba |
|---|---|
| Negrita | `**texto**` |
| Cursiva | `*texto*` |
| Subrayado | `__texto__` |
| Instrucción para el presentador | `((texto))` |

Las instrucciones pueden mostrarse en un color diferente y excluirse de la salida desde Ajustes. No cuentan como palabras en la estimación de duración. El botón de mayúsculas transforma la selección; la opción global de mayúsculas solo cambia la presentación.

### 8.2 Buscar, reemplazar y bloquear

**Buscar** abre los campos de búsqueda y reemplazo. **Siguiente** busca en la historia seleccionada; **Reemplazar** actúa sobre la coincidencia seleccionada; **Todo** sustituye coincidencias en todas las historias del Run Order. Revise el resultado antes de guardar. La búsqueda no distingue mayúsculas de minúsculas.

El selector de tamaño del editor modifica solo la visualización local del editor. El candado bloquea o desbloquea la edición. El pie muestra palabras, caracteres y duración estimada según las palabras por minuto configuradas.

## 9. Vista previa y ventana de salida

La vista previa muestra las historias no flotadas, el marcador y el formato que se envía a las salidas. Sus controles rápidos permiten cambiar la posición del marcador, el interlineado, la visibilidad de sluglines e instrucciones, las mayúsculas y el reloj.

| Acción sobre vista previa o salida | Efecto |
|---|---|
| Rueda | Desplazamiento manual del texto. |
| Shift + rueda | Cambia la velocidad. |
| Ctrl + rueda | Cambia el tamaño de fuente de salida. |
| Alt + rueda | Desplazamiento manual más fino. |
| Doble clic o F en la salida | Alterna pantalla completa. |

En macOS, las combinaciones con Ctrl de los atajos de teclado pueden utilizar la tecla Command; la rueda con modificador se maneja mediante Ctrl. El comportamiento de teclas puede depender de la distribución del teclado y del sistema.

En escritorio, la salida normal intenta abrirse en el segundo monitor; la salida espejo usa un tercero si existe o, en su defecto, el segundo. Sin monitor externo se abre una ventana centrada. En navegador la ubicación depende del navegador y del sistema.

La salida espera al operador si todavía no ha recibido el documento. Si pierde la comunicación, muestra un aviso y detiene la lectura localmente. La vista previa muestra una indicación de blanking en lugar de ocultar completamente el texto.

## 10. Ajustes del prompter

Los cambios se aplican al operador y se transmiten a las salidas. Los valores se conservan localmente.

### 10.1 Texto

Seleccione familia de fuente, tamaño, interlineado, márgenes izquierdo y derecho, color del texto, fondo y color de instrucciones. Puede activar mayúsculas de presentación y mostrar u ocultar sluglines e instrucciones. El interlineado va de 1 a 2,5; los márgenes de los controles van de 2 a 30 % a la izquierda y de 0 a 30 % a la derecha.

### 10.2 Marcador

Active o desactive el marcador, elija **flecha**, **bloque** o **línea horizontal**, seleccione color y posición vertical entre 5 y 80 %. La opción de posicionamiento coloca el comienzo de la historia junto al marcador al saltar; desactivada, usa la línea superior.

### 10.3 Salida

Elija relación **16:9**, **16:10** o **4:3**; active el reloj y el formato de 24 horas. El mensaje de blanking admite hasta tres líneas; vacío, deja la salida negra. Las palabras por minuto, entre 60 y 400, sirven para estimar la duración del texto, no para fijar la velocidad de desplazamiento.

### 10.4 Atajos

Pulse **Asignar** junto a una función y presione la combinación deseada; **Esc** cancela la captura. Si la combinación estaba asignada a otra función, se retira de la anterior. **Por defecto** restaura las teclas de esa función. Los atajos configurados pueden diferir de la tabla de este manual.

### 10.5 Dispositivos

La pestaña ofrece un selector Bluetooth cuando la API está disponible y muestra los dispositivos conocidos por ese gestor. **Desconectar** cambia el estado que muestra ese gestor; no debe interpretarse como una garantía de desemparejamiento del sistema operativo. Las limitaciones prácticas se describen en la sección 12.

### 10.6 Datos

**Exportar ajustes** descarga un JSON de configuración. **Importar ajustes** lee un JSON válido de ajustes. **Restablecer valores por defecto** pide confirmación y restaura la configuración; no sustituye la necesidad de guardar el Run Order por separado.

## 11. Atajos predeterminados

| Acción | Teclas predeterminadas |
|---|---|
| Abrir / guardar | Ctrl+O / Ctrl+S |
| Play / pausa | Espacio / F10 |
| Detener y volver al inicio | F8 |
| Aumentar / reducir velocidad | Flecha arriba / F1; flecha abajo / F2 |
| Aumentar / reducir fuente | F3 / `+` / Num+; F4 / `-` / Num- |
| Historia siguiente / anterior | AvPág / F12; RePág / F11 |
| Inicio de la historia al aire | Inicio / Home |
| Ir a historia seleccionada | F6; también Intro con el foco en la lista |
| Blanking | B / Shift+F9 |
| Reversa | R, con el foco en el operador |
| Buscar / reemplazar | Ctrl+F o Ctrl+H dentro del editor |
| Negrita / cursiva / subrayado | Ctrl+B / Ctrl+I / Ctrl+U dentro del editor |
| Pantalla completa | F o doble clic en la salida |

En campos de escritura se filtran las teclas normales para evitar mover el prompter al escribir. **Limitación de 3.2.2:** el puente de la salida no acepta el comando remoto de reversa; active R desde el operador. Los demás controles de salida deben probarse antes de la sesión.

## 12. Mandos y dispositivos

### 12.1 Gamepad

La aplicación consulta los gamepads que el sistema expone al navegador mediante Gamepad API. Conecte el mando por USB o empareje Bluetooth desde el sistema operativo, vuelva al operador y pruebe sus controles. El sondeo se realiza aproximadamente cada 100 ms; esto no es una medición de latencia de extremo a extremo.

| Índice estándar | Mapeo previsto |
|---|---|
| Botón 0 | Play / pausa |
| Botón 1 | Stop |
| Botón 2 | Reversa |
| Botón 3 | Blank |
| Botón 4 | Anterior |
| Botón 5 | Siguiente |
| Eje 0 | Ajuste de velocidad al superar el umbral |
| Eje 3 | Desplazamiento manual al superar el umbral |

Los índices y etiquetas físicas pueden variar según el mando, el sistema y el navegador. Al mover el eje 0 se calcula un valor absoluto de velocidad y se limita al rango permitido, no se modifica gradualmente. Compruebe cada botón y eje con su dispositivo; no se garantiza compatibilidad universal.

### 12.2 Bluetooth y presentadores

El botón **Emparejar dispositivo Bluetooth** intenta mostrar el selector de Web Bluetooth para dispositivos con el servicio HID. La disponibilidad depende del entorno y de los permisos. En la implementación actual, esa selección no establece por sí sola una lectura de eventos HID ni garantiza que los botones del presentador controlen el prompter; la lista de esa pestaña tampoco es un inventario completo del sistema.

Un presentador que el sistema reconozca como teclado puede funcionar si sus teclas coinciden con los atajos configurados. Empareje el dispositivo en el sistema operativo cuando corresponda y compruebe cada acción; el puntero láser es una función física del mando, no una función de la aplicación.

## 13. Archivos y formatos

### 13.1 Formato propio `.stp`

**Guardar** genera un archivo `.stp` con estructura JSON: identificador de formato, versión, nombre e historias con número, slugline, texto y estado flotado. La aplicación también importa guiones anteriores `.stp.json` y archivos `.json` compatibles. El límite de importación es **20 MB**.

En la aplicación de escritorio, el instalador registra la asociación de `.stp` y un icono de documento. El sistema puede solicitar que elija Teleprompter Pro como aplicación. Abrir un `.stp` desde el sistema entrega el documento a la ventana del operador; esta asociación no cambia los iconos ni la aplicación predeterminada de todos los archivos JSON. La asociación debe comprobarse después de la instalación en el equipo de destino.

### 13.2 Texto `.txt`

Un archivo con encabezados estructurados crea una historia por encabezado:

```text
[1] {APERTURA}
Buenas tardes. Bienvenidos.

[2] {TITULARES}
Estos son los titulares de hoy.
```

Si no hay encabezados reconocibles, el archivo se importa como una sola historia. También puede colocarse texto después del encabezado en la misma línea. La exportación TXT sirve para intercambio legible, pero no sustituye una copia `.stp` cuando se necesita conservar la propiedad FLT.

### 13.3 Excel `.xlsx` y `.xls`

Se lee la **primera hoja**. La primera fila debe contener encabezados; se requiere una columna de texto, por ejemplo `Texto`, `Contenido`, `Script` o `Guion`. Las columnas de número y título son opcionales; se reconocen nombres como `Número`, `Nº`, `Título`, `Slug` o `Nombre`. Cada fila con texto o título produce una historia. Verifique la importación antes de operar.

### 13.4 Ajustes `.json`

El JSON exportado desde **Ajustes → Datos** contiene configuración, no un Run Order. Impórtelo desde esa misma pestaña. Mantenga copias separadas de guiones y ajustes.

## 14. Guardado y recuperación

El operador guarda automáticamente en el almacenamiento local de la aplicación o del navegador el Run Order, el indicador de cambios pendientes, los ajustes, la opción de seguimiento y la velocidad. El transporte se inicia pausado al volver a abrir la aplicación; no confunda el autoguardado local con un archivo exportado.

Cambiar de navegador, perfil de usuario, equipo u origen, borrar datos del navegador o desinstalar con herramientas externas puede impedir recuperar ese almacenamiento. Guarde y compruebe copias `.stp` en un lugar independiente y exporte los ajustes cuando corresponda.

## 15. Barra de estado y diagnóstico

| Indicador | Uso |
|---|---|
| Mensaje / Listo | Muestra avisos breves y errores de operaciones recientes. |
| Al aire | Número y slugline de la historia que pasa por el marcador. |
| Progreso | Posición aproximada dentro del contenido. |
| Restante | Estimación calculada con la posición y velocidad actuales en sentido de avance; no predice el tiempo en reversa. |
| Salidas | Cantidad de ventanas conectadas y, cuando aplica, número de espejos. |
| Autoguardado | Recordatorio fijo de persistencia local, no una confirmación de escritura ni una copia externa. |

## 16. Lista de comprobación antes de salir al aire

1. Abra el `.stp` correcto y verifique las historias, la numeración y los estados FLT.
2. Compruebe que dispone de una copia reciente del guion y, si es necesario, de los ajustes.
3. Confirme fuente, contraste, márgenes, marcador y relación de aspecto con el presentador.
4. Abra las salidas necesarias y verifique en la barra inferior que están conectadas.
5. Revise la orientación del espejo en el cristal y la pantalla completa.
6. Pruebe Play, pausa, Stop, saltos, velocidad, blanking y reversa desde el operador.
7. Si utilizará un mando, pruebe físicamente cada control con suficiente anticipación.
8. Vuelva al punto de inicio deseado y mantenga un plan de respaldo.

## 17. Problemas frecuentes

| Situación | Comprobación o solución |
|---|---|
| La salida no aparece | Permita ventanas emergentes, compruebe monitores y pruebe Salida nuevamente. |
| La salida espera o indica desconexión | Mantenga abierta la ventana del operador y abra la salida desde ella, en el mismo origen. |
| Falta una historia | Compruebe si está marcada FLT o si las sluglines están ocultas. |
| El texto no se mueve | Compruebe Play, los límites del Run Order, la velocidad y la dirección de reversa. |
| La salida está vacía | Revise Blank, el color del texto y el fondo. |
| El mando no responde | Compruebe su conexión en el sistema, pulse un botón y verifique qué índices reconoce el dispositivo; use teclado o ratón como respaldo. |
| El selector Bluetooth está deshabilitado o falla | Verifique la disponibilidad de Web Bluetooth y permisos; pruebe el emparejamiento del sistema. Esto no garantiza control HID. |
| No se abre un `.stp` al hacer doble clic | Abra el archivo desde **Abrir** y revise la asociación de archivos del sistema. |
| Error al importar Excel | Compruebe la primera hoja, los encabezados y que exista la columna de texto. |
| No aparecen cambios al reabrir | Revise el usuario, perfil y origen usados; recupere la copia `.stp` exportada. |

## 18. Componentes técnicos y diagramas

| Componente | Responsabilidad |
|---|---|
| `OperatorApp` | Coordina interfaz, importación, guardado y comandos del operador. |
| `useOperatorStore` | Mantiene Run Order, ajustes, transporte, selección y persistencia local. |
| `Toolbar`, `RunOrderPane`, `StoryEditorPane` | Controles superiores, lista de historias y editor. |
| `PreviewPane`, `PrompterStage` | Vista previa, medición del contenido y presentación compartida. |
| `OutputApp` | Recibe documento y transporte; presenta la salida y envía comandos permitidos. |
| `bridge` | Intercambia mensajes entre ventanas mediante BroadcastChannel del mismo origen. |
| `transport` | Calcula posición, límites, velocidad y reanclaje temporal. |
| `importers`, `markup` | Interpretan formatos de archivo, marcado y estimación de duración. |
| `bluetooth` | Intenta selección Web Bluetooth y consulta gamepads; consulte sus limitaciones. |
| `electron/main.js` y `preload.js` | Ventanas, protocolo local y entrega controlada de archivos `.stp`. |

El lienzo lógico tiene 1920 px de ancho. Cada ventana calcula su posición a partir del mismo estado de transporte y la hora; el operador comunica cambios y latidos, no un mensaje por cada fotograma. La solución de escritorio para operar no requiere el backend de Docker.

### 18.1 Componentes de la aplicación

![Componentes del operador y las salidas](../../Diagramas%20para%20la%20refactorizaci%C3%B3n/v3-componentes.png)

[Fuente PlantUML de componentes](../../Diagramas%20para%20la%20refactorizaci%C3%B3n/06-v3-componentes.puml).

### 18.2 Modelo de dominio

![Modelo de dominio y estado](../../Diagramas%20para%20la%20refactorizaci%C3%B3n/v3-clases.png)

[Fuente PlantUML del modelo](../../Diagramas%20para%20la%20refactorizaci%C3%B3n/07-v3-clases.puml).

### 18.3 Secuencia de lectura

![Secuencia de transporte y sincronización](../../Diagramas%20para%20la%20refactorizaci%C3%B3n/v3-secuencia-play.png)

[Fuente PlantUML de la secuencia](../../Diagramas%20para%20la%20refactorizaci%C3%B3n/08-v3-secuencia-play-sync.puml).

Los diagramas anteriores a la refactorización y los diagramas de propuestas 01 a 05 de la carpeta de refactorización describen etapas históricas, no la implementación actual. Los diagramas de Docker en `docs/` describen la configuración declarada y distinguen la operación local del backend opcional.
