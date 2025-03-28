export interface User {
    uid: string;
    username: string;
    email: string;
    phone: string;
    role: string;
    business?: string;
    address?: string;
    workType?: string;
    experience?: string;
    country?: string;
    profileImage?: string | null;
    createdAt?: string;
    updatedAt?: string;
  }
  