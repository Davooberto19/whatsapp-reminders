import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Switch,
  Platform,
  KeyboardAvoidingView,
  Alert,
} from 'react-native';
import DateTimePicker, {
  DateTimePickerEvent,
} from '@react-native-community/datetimepicker';
import { Ionicons } from '@expo/vector-icons';
import { Reminder, ReminderFormData } from '../types';

interface Props {
  onSubmit: (data: ReminderFormData) => void;
  onCancel: () => void;
  initialData?: Reminder;
}

export default function ReminderForm({
  onSubmit,
  onCancel,
  initialData,
}: Props) {
  const [title, setTitle] = useState(initialData?.title ?? '');
  const [message, setMessage] = useState(initialData?.message ?? '');
  const [phoneNumber, setPhoneNumber] = useState(
    initialData?.phoneNumber ?? '+52'
  );
  const [dateTime, setDateTime] = useState(
    initialData ? new Date(initialData.dateTime) : new Date(Date.now() + 3600000)
  );
  const [isRecurring, setIsRecurring] = useState(
    initialData?.isRecurring ?? false
  );
  const [recurrenceType, setRecurrenceType] = useState<
    'daily' | 'weekly' | 'monthly'
  >(initialData?.recurrenceType ?? 'daily');

  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showTimePicker, setShowTimePicker] = useState(false);
  const [pickerMode, setPickerMode] = useState<'date' | 'time'>('date');

  const handleDateChange = (
    _event: DateTimePickerEvent,
    selectedDate?: Date
  ) => {
    if (Platform.OS === 'android') {
      setShowDatePicker(false);
      setShowTimePicker(false);
    }
    if (selectedDate) {
      if (pickerMode === 'date') {
        const newDate = new Date(dateTime);
        newDate.setFullYear(selectedDate.getFullYear());
        newDate.setMonth(selectedDate.getMonth());
        newDate.setDate(selectedDate.getDate());
        setDateTime(newDate);
        if (Platform.OS === 'android') {
          setPickerMode('time');
          setShowTimePicker(true);
        }
      } else {
        const newDate = new Date(dateTime);
        newDate.setHours(selectedDate.getHours());
        newDate.setMinutes(selectedDate.getMinutes());
        setDateTime(newDate);
      }
    }
  };

  const handleSubmit = () => {
    if (!title.trim()) {
      Alert.alert('Error', 'El título es obligatorio');
      return;
    }
    if (!message.trim()) {
      Alert.alert('Error', 'El mensaje es obligatorio');
      return;
    }
    if (!phoneNumber.trim() || phoneNumber.length < 10) {
      Alert.alert('Error', 'Ingresa un número de teléfono válido');
      return;
    }
    if (dateTime <= new Date()) {
      Alert.alert('Error', 'La fecha debe ser en el futuro');
      return;
    }

    onSubmit({
      title: title.trim(),
      message: message.trim(),
      phoneNumber: phoneNumber.trim(),
      dateTime: dateTime.toISOString(),
      isRecurring,
      recurrenceType: isRecurring ? recurrenceType : undefined,
      isActive: initialData?.isActive ?? true,
    });
  };

  const recurrenceOptions: { key: 'daily' | 'weekly' | 'monthly'; label: string }[] = [
    { key: 'daily', label: 'Diario' },
    { key: 'weekly', label: 'Semanal' },
    { key: 'monthly', label: 'Mensual' },
  ];

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.header}>
          <TouchableOpacity onPress={onCancel} style={styles.backBtn}>
            <Ionicons name="arrow-back" size={24} color="#1a1a1a" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>
            {initialData ? 'Editar Recordatorio' : 'Nuevo Recordatorio'}
          </Text>
          <View style={{ width: 40 }} />
        </View>

        <View style={styles.formGroup}>
          <Text style={styles.label}>Título</Text>
          <TextInput
            style={styles.input}
            value={title}
            onChangeText={setTitle}
            placeholder="Ej: Llamar a mamá"
            placeholderTextColor="#aaa"
          />
        </View>

        <View style={styles.formGroup}>
          <Text style={styles.label}>Mensaje para WhatsApp</Text>
          <TextInput
            style={[styles.input, styles.textArea]}
            value={message}
            onChangeText={setMessage}
            placeholder="Ej: Hola! Te recuerdo que..."
            placeholderTextColor="#aaa"
            multiline
            numberOfLines={4}
            textAlignVertical="top"
          />
        </View>

        <View style={styles.formGroup}>
          <Text style={styles.label}>Número de WhatsApp</Text>
          <View style={styles.phoneRow}>
            <Ionicons name="logo-whatsapp" size={22} color="#25D366" />
            <TextInput
              style={[styles.input, styles.phoneInput]}
              value={phoneNumber}
              onChangeText={setPhoneNumber}
              placeholder="+521234567890"
              placeholderTextColor="#aaa"
              keyboardType="phone-pad"
            />
          </View>
          <Text style={styles.hint}>
            Incluye código de país (ej: +52 para México)
          </Text>
        </View>

        <View style={styles.formGroup}>
          <Text style={styles.label}>Fecha y hora</Text>
          <View style={styles.dateRow}>
            <TouchableOpacity
              style={styles.dateBtn}
              onPress={() => {
                setPickerMode('date');
                setShowDatePicker(true);
              }}
            >
              <Ionicons name="calendar-outline" size={18} color="#25D366" />
              <Text style={styles.dateBtnText}>
                {dateTime.toLocaleDateString('es-MX', {
                  day: 'numeric',
                  month: 'short',
                  year: 'numeric',
                })}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.dateBtn}
              onPress={() => {
                setPickerMode('time');
                setShowTimePicker(true);
              }}
            >
              <Ionicons name="time-outline" size={18} color="#25D366" />
              <Text style={styles.dateBtnText}>
                {dateTime.toLocaleTimeString('es-MX', {
                  hour: '2-digit',
                  minute: '2-digit',
                })}
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {(showDatePicker || showTimePicker) && (
          <DateTimePicker
            value={dateTime}
            mode={pickerMode}
            is24Hour
            display={Platform.OS === 'ios' ? 'spinner' : 'default'}
            onChange={handleDateChange}
            minimumDate={new Date()}
          />
        )}

        <View style={styles.formGroup}>
          <View style={styles.switchRow}>
            <Text style={styles.label}>Recordatorio recurrente</Text>
            <Switch
              value={isRecurring}
              onValueChange={setIsRecurring}
              trackColor={{ false: '#ddd', true: '#25D36680' }}
              thumbColor={isRecurring ? '#25D366' : '#ccc'}
            />
          </View>

          {isRecurring && (
            <View style={styles.recurrenceRow}>
              {recurrenceOptions.map((opt) => (
                <TouchableOpacity
                  key={opt.key}
                  style={[
                    styles.recurrenceBtn,
                    recurrenceType === opt.key && styles.recurrenceBtnActive,
                  ]}
                  onPress={() => setRecurrenceType(opt.key)}
                >
                  <Text
                    style={[
                      styles.recurrenceText,
                      recurrenceType === opt.key &&
                        styles.recurrenceTextActive,
                    ]}
                  >
                    {opt.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          )}
        </View>

        <TouchableOpacity style={styles.submitBtn} onPress={handleSubmit}>
          <Ionicons name="checkmark-circle" size={22} color="#fff" />
          <Text style={styles.submitText}>
            {initialData ? 'Guardar cambios' : 'Crear recordatorio'}
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F6F8',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 40,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 24,
    paddingTop: 8,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1a1a1a',
  },
  formGroup: {
    marginBottom: 20,
  },
  label: {
    fontSize: 15,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  input: {
    backgroundColor: '#fff',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 16,
    color: '#1a1a1a',
    borderWidth: 1,
    borderColor: '#E8E8E8',
  },
  textArea: {
    minHeight: 100,
    paddingTop: 14,
  },
  phoneRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  phoneInput: {
    flex: 1,
  },
  hint: {
    fontSize: 12,
    color: '#999',
    marginTop: 4,
    marginLeft: 32,
  },
  dateRow: {
    flexDirection: 'row',
    gap: 12,
  },
  dateBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#fff',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E8E8E8',
  },
  dateBtnText: {
    fontSize: 15,
    color: '#1a1a1a',
  },
  switchRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  recurrenceRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 12,
  },
  recurrenceBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 10,
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#E8E8E8',
    alignItems: 'center',
  },
  recurrenceBtnActive: {
    backgroundColor: '#25D366',
    borderColor: '#25D366',
  },
  recurrenceText: {
    fontSize: 14,
    color: '#666',
    fontWeight: '500',
  },
  recurrenceTextActive: {
    color: '#fff',
  },
  submitBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#25D366',
    paddingVertical: 16,
    borderRadius: 14,
    marginTop: 10,
    shadowColor: '#25D366',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  submitText: {
    fontSize: 17,
    fontWeight: '700',
    color: '#fff',
  },
});
