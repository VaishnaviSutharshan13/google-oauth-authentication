import { Injectable } from '@nestjs/common';
import { randomUUID } from 'node:crypto';

export interface User {
  id: string;
  googleId: string;
  email: string;
  name: string;
  picture: string;
}

export interface CreateGoogleUserInput {
  googleId: string;
  email: string;
  name: string;
  picture: string;
}

@Injectable()
export class UsersService {
  private readonly users: User[] = [];

  findByGoogleId(googleId: string): User | undefined {
    return this.users.find((user) => user.googleId === googleId);
  }

  findById(id: string): User | undefined {
    return this.users.find((user) => user.id === id);
  }

  createGoogleUser(input: CreateGoogleUserInput): User {
    const existingUser = this.findByGoogleId(input.googleId);

    if (existingUser) {
      return existingUser;
    }

    const user: User = {
      id: randomUUID(),
      googleId: input.googleId,
      email: input.email,
      name: input.name,
      picture: input.picture
    };

    this.users.push(user);
    return user;
  }
}
