import { Linking, Alert } from 'react-native';

export function formatPhoneNumber(phone: string): string {
  return phone.replace(/[^\d+]/g, '');
}

export async function sendWhatsAppMessage(
  phoneNumber: string,
  message: string
): Promise<void> {
  const cleanNumber = formatPhoneNumber(phoneNumber).replace('+', '');
  const encodedMessage = encodeURIComponent(message);
  const url = `whatsapp://send?phone=${cleanNumber}&text=${encodedMessage}`;

  const canOpen = await Linking.canOpenURL(url);
  if (canOpen) {
    await Linking.openURL(url);
  } else {
    const webUrl = `https://wa.me/${cleanNumber}?text=${encodedMessage}`;
    const canOpenWeb = await Linking.canOpenURL(webUrl);
    if (canOpenWeb) {
      await Linking.openURL(webUrl);
    } else {
      Alert.alert(
        'WhatsApp no disponible',
        'No se pudo abrir WhatsApp. Asegúrate de tenerlo instalado.'
      );
    }
  }
}

export async function openWhatsAppChat(phoneNumber: string): Promise<void> {
  const cleanNumber = formatPhoneNumber(phoneNumber).replace('+', '');
  const url = `whatsapp://send?phone=${cleanNumber}`;

  const canOpen = await Linking.canOpenURL(url);
  if (canOpen) {
    await Linking.openURL(url);
  } else {
    await Linking.openURL(`https://wa.me/${cleanNumber}`);
  }
}
