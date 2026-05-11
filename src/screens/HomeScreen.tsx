import React, { useState, useCallback, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Alert,
  RefreshControl,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Reminder, ReminderFormData } from '../types';
import {
  getReminders,
  saveReminder,
  deleteReminder,
  toggleReminder,
} from '../utils/storage';
import {
  scheduleNotification,
  cancelNotification,
  requestNotificationPermissions,
} from '../utils/notifications';
import { sendWhatsAppMessage } from '../utils/whatsapp';
import ReminderCard from '../components/ReminderCard';
import ReminderForm from '../components/ReminderForm';

type ViewMode = 'list' | 'create' | 'edit';

export default function HomeScreen() {
  const [reminders, setReminders] = useState<Reminder[]>([]);
  const [viewMode, setViewMode] = useState<ViewMode>('list');
  const [editingReminder, setEditingReminder] = useState<Reminder | null>(
    null
  );
  const [refreshing, setRefreshing] = useState(false);

  const loadReminders = useCallback(async () => {
    const data = await getReminders();
    data.sort(
      (a, b) =>
        new Date(a.dateTime).getTime() - new Date(b.dateTime).getTime()
    );
    setReminders(data);
  }, []);

  useEffect(() => {
    requestNotificationPermissions();
    loadReminders();
  }, [loadReminders]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await loadReminders();
    setRefreshing(false);
  }, [loadReminders]);

  const handleCreateReminder = async (data: ReminderFormData) => {
    const newReminder: Reminder = {
      ...data,
      id: Date.now().toString(),
      createdAt: new Date().toISOString(),
    };

    try {
      if (data.isActive) {
        const notificationId = await scheduleNotification(newReminder);
        newReminder.notificationId = notificationId;
      }
    } catch (error) {
      console.warn('Could not schedule notification:', error);
    }

    await saveReminder(newReminder);
    await loadReminders();
    setViewMode('list');
    Alert.alert('¡Listo!', 'Recordatorio creado exitosamente');
  };

  const handleEditReminder = async (data: ReminderFormData) => {
    if (!editingReminder) return;

    const updatedReminder: Reminder = {
      ...editingReminder,
      ...data,
    };

    if (editingReminder.notificationId) {
      await cancelNotification(editingReminder.notificationId);
    }

    try {
      if (data.isActive) {
        const notificationId = await scheduleNotification(updatedReminder);
        updatedReminder.notificationId = notificationId;
      }
    } catch (error) {
      console.warn('Could not schedule notification:', error);
    }

    await saveReminder(updatedReminder);
    await loadReminders();
    setViewMode('list');
    setEditingReminder(null);
  };

  const handleToggle = async (id: string) => {
    const reminder = await toggleReminder(id);
    if (!reminder) return;

    if (reminder.notificationId) {
      await cancelNotification(reminder.notificationId);
    }

    if (reminder.isActive) {
      try {
        const notificationId = await scheduleNotification(reminder);
        reminder.notificationId = notificationId;
        await saveReminder(reminder);
      } catch (error) {
        console.warn('Could not schedule notification:', error);
      }
    }

    await loadReminders();
  };

  const handleDelete = (id: string) => {
    Alert.alert(
      'Eliminar recordatorio',
      '¿Estás seguro de que quieres eliminar este recordatorio?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Eliminar',
          style: 'destructive',
          onPress: async () => {
            const reminder = reminders.find((r) => r.id === id);
            if (reminder?.notificationId) {
              await cancelNotification(reminder.notificationId);
            }
            await deleteReminder(id);
            await loadReminders();
          },
        },
      ]
    );
  };

  const handleSendNow = (reminder: Reminder) => {
    sendWhatsAppMessage(reminder.phoneNumber, reminder.message);
  };

  const handleEdit = (reminder: Reminder) => {
    setEditingReminder(reminder);
    setViewMode('edit');
  };

  if (viewMode === 'create') {
    return (
      <ReminderForm
        onSubmit={handleCreateReminder}
        onCancel={() => setViewMode('list')}
      />
    );
  }

  if (viewMode === 'edit' && editingReminder) {
    return (
      <ReminderForm
        onSubmit={handleEditReminder}
        onCancel={() => {
          setViewMode('list');
          setEditingReminder(null);
        }}
        initialData={editingReminder}
      />
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>WhatsApp Reminders</Text>
        <Text style={styles.headerSubtitle}>
          {reminders.length} recordatorio{reminders.length !== 1 ? 's' : ''}
        </Text>
      </View>

      {reminders.length === 0 ? (
        <View style={styles.emptyState}>
          <Ionicons name="notifications-off-outline" size={64} color="#ccc" />
          <Text style={styles.emptyTitle}>Sin recordatorios</Text>
          <Text style={styles.emptyText}>
            Crea tu primer recordatorio para enviar mensajes por WhatsApp
            automáticamente
          </Text>
        </View>
      ) : (
        <FlatList
          data={reminders}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <ReminderCard
              reminder={item}
              onToggle={handleToggle}
              onDelete={handleDelete}
              onSendNow={handleSendNow}
              onEdit={handleEdit}
            />
          )}
          contentContainerStyle={styles.list}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              colors={['#25D366']}
              tintColor="#25D366"
            />
          }
        />
      )}

      <TouchableOpacity
        style={styles.fab}
        onPress={() => setViewMode('create')}
        activeOpacity={0.8}
      >
        <Ionicons name="add" size={28} color="#fff" />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F6F8',
  },
  header: {
    backgroundColor: '#128C7E',
    paddingTop: 60,
    paddingBottom: 20,
    paddingHorizontal: 20,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: '800',
    color: '#fff',
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#ffffffcc',
    marginTop: 4,
  },
  list: {
    paddingVertical: 12,
    paddingBottom: 100,
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#999',
    marginTop: 16,
  },
  emptyText: {
    fontSize: 15,
    color: '#aaa',
    textAlign: 'center',
    marginTop: 8,
    lineHeight: 22,
  },
  fab: {
    position: 'absolute',
    right: 20,
    bottom: 30,
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#25D366',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#25D366',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
    elevation: 6,
  },
});
