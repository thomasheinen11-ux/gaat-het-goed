export type Profile = {
  id: string;
  email: string | null;
  due_at: string | null;
  paused: boolean;
  emergency_contact_name: string | null;
  emergency_contact_email: string | null;
  emergency_contact_verified: boolean;
  push_token: string | null;
};
