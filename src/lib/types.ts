import type { Timestamp } from 'firebase/firestore';

export type UserRole = 'admin' | 'receptionist';

export interface UserData {
  uid: string;
  name: string;
  email: string;
  role: UserRole;
  photoURL?: string;
  createdBy?: string; // UID of admin who created the receptionist
}

export type AppointmentStatus = 'pending' | 'confirmed' | 'canceled';

export interface Appointment {
  id: string;
  name: string;
  email: string;
  phone: string;
  service: string;
  preferredDate: string | Timestamp;
  preferredTime: string;
  message?: string;
  status: AppointmentStatus;
}
