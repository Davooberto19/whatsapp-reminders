import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Switch,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { format, isPast } from 'date-fns';
import { es } from 'date-fns/locale';
import { Reminder } from '../types';

interface Props {
  reminder: Reminder;
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
  onSendNow: (reminder: Reminder) => void;
  onEdit: (reminder: Reminder) => void;
}

export default function ReminderCard({
  reminder,
  onToggle,
  onDelete,
  onSendNow,
  onEdit,
}: Props) {
  const dateTime = new Date(reminder.dateTime);
  const expired = isPast(dateTime);

  const recurrenceLabels: Record<string, string> = {
    daily: 'Diario',
    weekly: 'Semanal',
    monthly: 'Mensual',
  };

  return (
    <TouchableOpacity
      style={[styles.card, expired && !reminder.isRecurring && styles.cardExpired]}
      onPress={() => onEdit(reminder)}
      activeOpacity={0.7}
    >
      <View style={styles.header}>
        <View style={styles.titleRow}>
          <Ionicons
            name="notifications"
            size={20}
            color={reminder.isActive ? '#25D366' : '#999'}
          />
          <Text style={[styles.title, !reminder.isActive && styles.inactive]}>
            {reminder.title}
          </Text>
        </View>
        <Switch
          value={reminder.isActive}
          onValueChange={() => onToggle(reminder.id)}
          trackColor={{ false: '#ddd', true: '#25D36680' }}
          thumbColor={reminder.isActive ? '#25D366' : '#ccc'}
        />
      </View>

      <Text style={styles.message} numberOfLines={2}>
        {reminder.message}
      </Text>

      <View style={styles.infoRow}>
        <View style={styles.infoItem}>
          <Ionicons name="calendar-outline" size={14} color="#666" />
          <Text style={styles.infoText}>
            {format(dateTime, "dd MMM yyyy, HH:mm", { locale: es })}
          </Text>
        </View>
        <View style={styles.infoItem}>
          <Ionicons name="call-outline" size={14} color="#666" />
          <Text style={styles.infoText}>{reminder.phoneNumber}</Text>
        </View>
      </View>

      {reminder.isRecurring && reminder.recurrenceType && (
        <View style={styles.badge}>
          <Ionicons name="repeat" size={12} color="#25D366" />
          <Text style={styles.badgeText}>
            {recurrenceLabels[reminder.recurrenceType]}
          </Text>
        </View>
      )}

      <View style={styles.actions}>
        <TouchableOpacity
          style={styles.actionBtn}
          onPress={() => onSendNow(reminder)}
        >
          <Ionicons name="logo-whatsapp" size={20} color="#25D366" />
          <Text style={styles.actionText}>Enviar ahora</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.actionBtn, styles.deleteBtn]}
          onPress={() => onDelete(reminder.id)}
        >
          <Ionicons name="trash-outline" size={20} color="#FF3B30" />
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    marginHorizontal: 16,
    marginVertical: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  cardExpired: {
    opacity: 0.6,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    gap: 8,
  },
  title: {
    fontSize: 17,
    fontWeight: '700',
    color: '#1a1a1a',
    flex: 1,
  },
  inactive: {
    color: '#999',
  },
  message: {
    fontSize: 14,
    color: '#555',
    marginBottom: 10,
    lineHeight: 20,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  infoItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  infoText: {
    fontSize: 12,
    color: '#666',
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#E8FFF0',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    alignSelf: 'flex-start',
    marginBottom: 10,
  },
  badgeText: {
    fontSize: 12,
    color: '#25D366',
    fontWeight: '600',
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
    paddingTop: 10,
  },
  actionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 8,
    backgroundColor: '#f5f5f5',
  },
  actionText: {
    fontSize: 13,
    color: '#25D366',
    fontWeight: '600',
  },
  deleteBtn: {
    backgroundColor: '#FFF0EF',
  },
});
