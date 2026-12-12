export const LOCAL_USER = {
  id: "local",
  email: "utilisateur@local",
  name: "Utilisateur local",
  firstName: "Utilisateur",
  lastName: "Local",
  role: "admin",
  isActive: true,
  avatar: undefined,
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
} as const;

export type LocalUser = typeof LOCAL_USER;