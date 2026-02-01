import { useEffect, useState } from 'react';
import { Alert, Button, StyleSheet, Text, TextInput, View } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { supabase } from '../lib/supabase';
import type { Profile } from '../types';

const PROFILE_ID_KEY = 'profile_id';

export default function EmergencyContactScreen() {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    void loadProfile();
  }, []);

  const loadProfile = async () => {
    const storedId = await AsyncStorage.getItem(PROFILE_ID_KEY);
    if (!storedId) return;

    const { data } = await supabase.from('profiles').select('*').eq('id', storedId).maybeSingle();
    if (data) {
      setProfile(data as Profile);
      setName(data.emergency_contact_name ?? '');
      setEmail(data.emergency_contact_email ?? '');
    }
  };

  const handleSave = async () => {
    if (!profile) return;

    setSaving(true);
    try {
      const { data, error } = await supabase
        .from('profiles')
        .update({
          emergency_contact_name: name,
          emergency_contact_email: email,
          emergency_contact_verified: false,
        })
        .eq('id', profile.id)
        .select()
        .single();

      if (error) throw error;

      setProfile(data as Profile);
      Alert.alert('Opgeslagen', 'Noodcontact bijgewerkt.');
    } catch {
      Alert.alert('Fout', 'Kon noodcontact niet opslaan.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Noodcontact</Text>

      <Text style={styles.label}>Naam</Text>
      <TextInput style={styles.input} value={name} onChangeText={setName} placeholder="Naam" />

      <Text style={styles.label}>E-mail</Text>
      <TextInput
        style={styles.input}
        value={email}
        onChangeText={setEmail}
        keyboardType="email-address"
        autoCapitalize="none"
        placeholder="naam@example.com"
      />

      <Button title={saving ? 'Opslaan...' : 'Opslaan'} onPress={handleSave} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 24, backgroundColor: '#fff' },
  title: { fontSize: 24, fontWeight: '600', marginBottom: 16 },
  label: { marginTop: 12, marginBottom: 4, fontSize: 14, color: '#444' },
  input: { borderWidth: 1, borderColor: '#ddd', borderRadius: 8, paddingHorizontal: 12, paddingVertical: 10 },
});
