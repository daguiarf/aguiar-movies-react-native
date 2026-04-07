export type User = {
  id: number;
  username: string;
  email: string;
};

export type LoginResponse = {
  access: string;
  refresh: string;
  user: User;
};

export type RegisterPayload = {
  email: string;
  username: string;
  password: string;
};

export type LoginPayload = {
  email: string;
  password: string;
};

export type RefreshResponse = {
  access: string;
};