# 📱 WhatsApp Reminders

Aplicación móvil para crear y gestionar recordatorios que se envían automáticamente por WhatsApp.

## Características

- **Crear recordatorios** con título, mensaje, fecha/hora y número de WhatsApp
- **Notificaciones locales** programadas que te alertan cuando es hora de enviar
- **Integración con WhatsApp** — al tocar la notificación o el botón "Enviar ahora", se abre WhatsApp con el mensaje pre-llenado
- **Recordatorios recurrentes** — diarios, semanales o mensuales
- **Activar/desactivar** recordatorios individuales
- **Persistencia local** con AsyncStorage

## Tech Stack

- **React Native** con **Expo** (SDK 54)
- **TypeScript**
- **expo-notifications** para notificaciones locales
- **AsyncStorage** para persistencia de datos
- **Deep links** de WhatsApp (`whatsapp://send` y `wa.me`)

## Instalación

```bash
# Clonar el repo
git clone <repo-url>
cd whatsapp-reminders

# Instalar dependencias
npm install

# Iniciar en modo desarrollo
npx expo start
```

## Uso

1. **Crear un recordatorio**: Toca el botón `+` verde
2. **Llenar el formulario**: Título, mensaje, número de WhatsApp (con código de país), fecha y hora
3. **Opciones de recurrencia**: Activa "Recordatorio recurrente" y elige la frecuencia
4. **Enviar ahora**: Toca "Enviar ahora" en cualquier recordatorio para abrir WhatsApp inmediatamente
5. **Notificación automática**: Cuando llegue la hora, recibirás una notificación. Al tocarla, se abrirá WhatsApp con el mensaje listo

## Ejecución en dispositivo

```bash
# Android
npx expo start --android

# iOS
npx expo start --ios

# Web (para pruebas)
npx expo start --web
```

## Estructura del proyecto

```
whatsapp-reminders/
├── App.tsx                          # Componente principal
├── src/
│   ├── types.ts                     # Tipos TypeScript
│   ├── components/
│   │   ├── ReminderCard.tsx          # Tarjeta de recordatorio
│   │   └── ReminderForm.tsx          # Formulario de creación/edición
│   ├── screens/
│   │   └── HomeScreen.tsx            # Pantalla principal
│   └── utils/
│       ├── storage.ts                # Funciones de persistencia
│       ├── notifications.ts          # Notificaciones locales
│       └── whatsapp.ts              # Integración con WhatsApp
├── app.json                         # Configuración de Expo
├── package.json
└── tsconfig.json
```

## Notas

- Las notificaciones solo funcionan en **dispositivos físicos** (no en emuladores)
- WhatsApp debe estar instalado en el dispositivo para la integración directa
- Si WhatsApp no está instalado, se abrirá `wa.me` en el navegador como fallback
- El número de teléfono debe incluir el código de país (ej: `+52` para México)

## Licencia

MIT
