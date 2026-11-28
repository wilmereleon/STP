/**
 * Gestión de mandos Bluetooth y controladores inalámbricos.
 * Soporta:
 * - Presentadores Bluetooth (puntero láser, botones de avance/retroceso)
 * - Mandos genéricos HID
 * - Entrada estándar de teclado y gamepad
 */

export interface BluetoothDevice {
  id: string;
  name: string;
  type: 'presenter' | 'gamepad' | 'generic';
  connected: boolean;
  lastSeen: number;
}

export interface BluetoothManager {
  devices: Map<string, BluetoothDevice>;
  isSupported: boolean;
  isRequesting: boolean;
  requestDevice: () => Promise<BluetoothDevice | null>;
  connectDevice: (device: BluetoothDevice) => Promise<void>;
  disconnectDevice: (deviceId: string) => Promise<void>;
  listDevices: () => BluetoothDevice[];
  onButtonPress: (callback: (button: string, deviceId: string) => void) => void;
  cleanup: () => void;
}

/** Mapeo de botones de presentador Bluetooth a comandos */
export const PRESENTER_BUTTON_MAP: Record<string, string> = {
  'arrow-next': 'nextStory',
  'arrow-prev': 'prevStory',
  'arrow-forward': 'faster',
  'arrow-backward': 'slower',
  'play-pause': 'togglePlay',
  'button-1': 'toggleBlank',
  'button-2': 'toggleReverse',
};

/** Mapeo de botones de gamepad a comandos */
export const GAMEPAD_BUTTON_MAP: Record<number, string> = {
  0: 'togglePlay', // A
  1: 'stop', // B
  2: 'toggleReverse', // X
  3: 'toggleBlank', // Y
  4: 'prevStory', // LB
  5: 'nextStory', // RB
};

export const GAMEPAD_AXIS_MAP: Record<number, { cmd: string; threshold: number }> = {
  0: { cmd: 'setSpeed', threshold: 0.5 }, // Left stick X
  3: { cmd: 'nudge', threshold: 0.3 }, // Right stick Y
};

/** Inicializa el gestor de Bluetooth */
export function createBluetoothManager(): BluetoothManager {
  const devices = new Map<string, BluetoothDevice>();
  const listeners: ((button: string, deviceId: string) => void)[] = [];
  let isRequesting = false;

  const isSupported =
    typeof navigator !== 'undefined' && 
    'bluetooth' in navigator &&
    'gamepadconnected' in window;

  if (!isSupported) {
    console.warn('Bluetooth or Gamepad API not supported on this platform');
  }

  // Monitorear cambios de gamepad
  if (isSupported && typeof window !== 'undefined') {
    window.addEventListener('gamepadconnected', (e) => {
      const gamepad = (e as GamepadEvent).gamepad;
      const device: BluetoothDevice = {
        id: `gamepad-${gamepad.index}`,
        name: gamepad.id || `Gamepad ${gamepad.index}`,
        type: 'gamepad',
        connected: true,
        lastSeen: Date.now(),
      };
      devices.set(device.id, device);
      console.log(`Gamepad conectado: ${device.name}`);
    });

    window.addEventListener('gamepaddisconnected', (e) => {
      const gamepad = (e as GamepadEvent).gamepad;
      const deviceId = `gamepad-${gamepad.index}`;
      devices.delete(deviceId);
      console.log(`Gamepad desconectado: ${gamepad.id}`);
    });
  }

  return {
    devices,
    isSupported,
    isRequesting,

    async requestDevice() {
      if (!isSupported || isRequesting) return null;
      isRequesting = true;

      try {
        // Solicitar un dispositivo Bluetooth genérico
        const device = await (navigator as any).bluetooth.requestDevice({
          filters: [{ services: ['human_interface_device'] }],
          optionalServices: ['human_interface_device'],
        });

        if (!device) return null;

        const btDevice: BluetoothDevice = {
          id: device.id,
          name: device.name || 'Dispositivo Bluetooth',
          type: 'presenter',
          connected: true,
          lastSeen: Date.now(),
        };

        devices.set(btDevice.id, btDevice);
        return btDevice;
      } catch (error) {
        console.error('Error solicitando dispositivo Bluetooth:', error);
        return null;
      } finally {
        isRequesting = false;
      }
    },

    async connectDevice(device) {
      if (!isSupported) return;
      // La conexión real ocurre en requestDevice
      // Aquí solo actualizamos el estado
      const existing = devices.get(device.id);
      if (existing) {
        existing.connected = true;
        existing.lastSeen = Date.now();
        console.log(`Dispositivo conectado: ${device.name}`);
      }
    },

    async disconnectDevice(deviceId) {
      const device = devices.get(deviceId);
      if (device) {
        device.connected = false;
        console.log(`Dispositivo desconectado: ${device.name}`);
      }
    },

    listDevices() {
      return Array.from(devices.values());
    },

    onButtonPress(callback) {
      listeners.push(callback);
    },

    cleanup() {
      listeners.length = 0;
      devices.clear();
    },
  };
}

/** Monitorea gamepads activos y emite eventos de botones */
export function setupGamepadPolling(
  manager: BluetoothManager,
  onCommand: (cmd: string, deviceId: string, arg?: number) => void,
  interval = 100
) {
  let lastButtonStates: Map<string, boolean[]> = new Map();
  let lastAxisValues: Map<string, number[]> = new Map();

  const poll = () => {
    const gamepads = navigator.getGamepads?.() || [];

    for (let i = 0; i < gamepads.length; i++) {
      const gamepad = gamepads[i];
      if (!gamepad) continue;

      const deviceId = `gamepad-${i}`;
      const lastButtons = lastButtonStates.get(deviceId) || new Array(gamepad.buttons.length).fill(false);
      const lastAxes = lastAxisValues.get(deviceId) || new Array(gamepad.axes.length).fill(0);

      // Detectar cambios de botones
      for (let j = 0; j < gamepad.buttons.length; j++) {
        const pressed = gamepad.buttons[j].pressed;
        if (pressed && !lastButtons[j]) {
          const cmd = GAMEPAD_BUTTON_MAP[j];
          if (cmd) onCommand(cmd, deviceId);
        }
        lastButtons[j] = pressed;
      }

      // Detectar cambios de ejes
      for (let j = 0; j < gamepad.axes.length; j++) {
        const value = gamepad.axes[j];
        const mapping = GAMEPAD_AXIS_MAP[j];
        if (mapping && Math.abs(value) > mapping.threshold) {
          if (mapping.cmd === 'setSpeed') {
            const speed = 4 + (value * 8); // Rango 4-12 en la escala del operador
            onCommand(mapping.cmd, deviceId, speed);
          } else if (mapping.cmd === 'nudge') {
            const delta = Math.round(value * 50); // Rango -50 a 50 px
            onCommand(mapping.cmd, deviceId, delta);
          }
        }
        lastAxes[j] = value;
      }

      lastButtonStates.set(deviceId, lastButtons);
      lastAxisValues.set(deviceId, lastAxes);
    }
  };

  const id = window.setInterval(poll, interval);
  return () => clearInterval(id);
}
