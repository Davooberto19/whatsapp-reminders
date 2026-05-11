import AsyncStorage from '@react-native-async-storage/async-storage';
import { Reminder } from '../types';

const REMINDERS_KEY = '@whatsapp_reminders';

export async function getReminders(): Promise<Reminder[]> {
  const data = await AsyncStorage.getItem(REMINDERS_KEY);
  return data ? JSON.parse(data) : [];
}

export async function saveReminder(reminder: Reminder): Promise<void> {
  const reminders = await getReminders();
  const index = reminders.findIndex((r) => r.id === reminder.id);
  if (index >= 0) {
    reminders[index] = reminder;
  } else {
    reminders.push(reminder);
  }
  await AsyncStorage.setItem(REMINDERS_KEY, JSON.stringify(reminders));
}

export async function deleteReminder(id: string): Promise<void> {
  const reminders = await getReminders();
  const filtered = reminders.filter((r) => r.id !== id);
  await AsyncStorage.setItem(REMINDERS_KEY, JSON.stringify(filtered));
}

export async function toggleReminder(id: string): Promise<Reminder | null> {
  const reminders = await getReminders();
  const reminder = reminders.find((r) => r.id === id);
  if (!reminder) return null;
  reminder.isActive = !reminder.isActive;
  await AsyncStorage.setItem(REMINDERS_KEY, JSON.stringify(reminders));
  return reminder;
}
