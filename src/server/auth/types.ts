export type UserRole = "ADMIN" | "BUSINESS_PERSON";

export interface SessionUser {
  userId: string;
  email: string;
  name: string;
  role: UserRole;
}
