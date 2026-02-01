# Gaat het goed (MVP)

## Lokaal draaien (Expo)
1. 
pm install
2. 
pm run start
3. Scan de QR in Expo Go

## Env vars
Maak .env met:
- EXPO_PUBLIC_SUPABASE_URL
- EXPO_PUBLIC_SUPABASE_ANON_KEY

## Supabase schema (MVP)

### profiles
- id (uuid, pk)
- email (text)
- due_at (timestamptz)
- paused (bool)
- emergency_contact_name (text)
- emergency_contact_email (text)
- emergency_contact_verified (bool)
- push_token (text)

### checkins
- id (bigint of uuid)
- user_id (uuid -> profiles.id)
- created_at (timestamptz)
