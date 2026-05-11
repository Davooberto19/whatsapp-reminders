export interface Reminder {
  id: string;
  title: string;
  message: string;
  dateTime: string; // ISO string
  phoneNumber: string; // with country code, e.g. "+521234567890"
  isRecurring: boolean;
  recurrenceType?: 'daily' | 'weekly' | 'monthly';
  isActive: boolean;
  createdAt: string;
  notificationId?: string;
}

export type ReminderFormData = Omit<Reminder, 'id' | 'createdAt' | 'notificationId'>;
