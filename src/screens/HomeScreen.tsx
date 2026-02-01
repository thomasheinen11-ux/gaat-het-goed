import { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Alert, Button, StyleSheet, Text, View } from 'react-native';
import * as Notifications from 'expo-notifications';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { supabase } from '../lib/supabase';
import { clearReminders, scheduleReminder } from '../lib/notifications';
import type { Profile } from '../types';

const PROFILE_ID_KEY = 'profile_id';
const FORTY_EIGHT_HOURS_MS = 48 * 60 * 60 * 1000;

const emptyProfile: Profile = {
  id: '',
  email: null,
  due_at: null,
  paused: false,
  emergency_contact_name: null,
  emergency_contact_email: null,
  emergency_contact_verified: false,
  push_token: null,
};

export default function HomeScreen({ navigation }: { navigation: { navigate: (name: string) => void } }) {
  const [profile, setProfile] = useState<Profile>(emptyProfile);
  const [loading, setLoading] = useState(true);

  const dueLabel = useMemo(() => {
    if (!profile.due_at) return 'Nog niet ingesteld';
    return new Date(profile.due_at).toLocaleString('nl-NL');
  }, [profile.due_at]);

  useEffect(() => {
    void loadProfile();
  }, []);

  const loadProfile = async () => {
    try {
      const storedId = await AsyncStorage.getItem(PROFILE_ID_KEY);
      if (storedId) {
        const { data } = await supabase.from('profiles').select('*').eq('id', storedId).maybeSingle();
        if (data) {
          setProfile(data as Profile);
          return;
        }
      }
      const created = await createProfile();
      setProfile(created);
    } catch {
      Alert.alert('Fout', 'Kan profiel niet laden.');
    } finally {
      setLoading(false);
    }
  };

  const createProfile = async () => {
    const dueAt = new Date(Date.now() + FORTY_EIGHT_HOURS_MS).toISOString();
    const { data, error } = await supabase
      .from('profiles')
      .insert({
        email: '',
        due_at: dueAt,
        paused: false,
        emergency_contact_name: '',
        emergency_contact_email: '',
        emergency_contact_verified: false,
        push_token: null,
      })
      .select()
      .single();

    if (error || !data) throw error;
    await AsyncStorage.setItem(PROFILE_ID_KEY, data.id);
    return data as Profile;
  };

  const ensurePushToken = async (currentProfile: Profile) => {
    const { status } = await Notifications.requestPermissionsAsync();
    if (status !== 'granted') return;

    const token = (await Notifications.getExpoPushTokenAsync()).data;
    if (token && token !== currentProfile.push_token) {
      const { data } = await supabase
        .from('profiles')
        .update({ push_token: token })
        .eq('id', currentProfile.id)
        .select()
        .single();

      if (data) setProfile(data as Profile);
    }
  };

  useEffect(() => {
    if (!profile.id) return;

    void ensurePushToken(profile);

    if (!profile.paused && profile.due_at) {
      void scheduleReminder(profile.due_at);
    }
  }, [profile.id, profile.paused, profile.due_at]);

  const handleCheckIn = async () => {
    if (!profile.id) return;

    const dueAt = new Date(Date.now() + FORTY_EIGHT_HOURS_MS).toISOString();

    try {
      await supabase.from('checkins').insert({ user_id: profile.id });
      const { data } = await supabase
        .from('profiles')
        .update({ due_at: dueAt, paused: false })
        .eq('id', profile.id)
        .select()
        .single();

      const nextDueAt = data?.due_at ?? dueAt;
      setProfile((cur) => ({ ...cur, due_at: nextDueAt, paused: false }));
      await scheduleReminder(nextDueAt);
      Alert.alert('Dank je', 'We hebben je bevestiging ontvangen.');
    } catch {
      Alert.alert('Fout', 'Kon check-in niet opslaan.');
    }
  };

  const handlePauseToggle = async () => {
    if (!profile.id) return;

    const nextPaused = !profile.paused;
    const updatePayload: Partial<Profile> = { paused: nextPaused };

    if (!nextPaused) {
      updatePayload.due_at = new Date(Date.now() + FORTY_EIGHT_HOURS_MS).toISOString();
    }

    try {
      const { data } = await supabase
        .from('profiles')
        .update(updatePayload)
        .eq('id', profile.id)
        .select()
        .single();

      const nextDueAt = data?.due_at ?? profile.due_at;
      setProfile((cur) => ({ ...cur, paused: nextPaused, due_at: nextDueAt }));

      if (nextPaused) await clearReminders();
      else if (nextDueAt) await scheduleReminder(nextDueAt);
    } catch {
      Alert.alert('Fout', 'Kon status niet bijwerken.');
    }
  };

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Gaat het goed?</Text>

      <Text style={styles.label}>Volgende check-in vÃ³Ã³r:</Text>
      <Text style={styles.value}>{dueLabel}</Text>

      <Text style={styles.label}>Status:</Text>
      <Text style={styles.value}>{profile.paused ? 'Gepauzeerd' : 'Actief'}</Text>

      <View style={styles.buttonGroup}>
        <Button title="Het gaat goed" onPress={handleCheckIn} />
      </View>

      <View style={styles.buttonGroup}>
        <Button
          title={profile.paused ? 'Herstart reminders' : 'Pauzeer reminders'}
          onPress={handlePauseToggle}
        />
      </View>

      <View style={styles.buttonGroup}>
        <Button title="Noodcontact" onPress={() => navigation.navigate('Noodcontact')} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 24, justifyContent: 'center', backgroundColor: '#fff' },
  centered: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  title: { fontSize: 28, fontWeight: '600', marginBottom: 24 },
  label: { fontSize: 16, color: '#666' },
  value: { fontSize: 18, marginBottom: 16 },
  buttonGroup: { marginTop: 12 },
});
