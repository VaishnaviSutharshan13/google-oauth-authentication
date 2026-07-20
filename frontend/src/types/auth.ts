export interface AuthUser {
  id: string;
  googleId: string;
  email: string;
  name: string;
  picture: string;
}

export interface GoogleAuthResponse {
  accessToken: string;
  user: AuthUser;
}
