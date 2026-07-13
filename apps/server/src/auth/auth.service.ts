import { Injectable } from '@nestjs/common';
import { UsersService } from '../users/users.service';
import { AuthUser } from './interfaces/auth-user.interface';

@Injectable()
export class AuthService {
  constructor(private readonly usersService: UsersService) {}

  async getMe(user: AuthUser): Promise<AuthUser> {
    return user;
  }

  async sync(firebaseUid: string, email: string): Promise<AuthUser> {
    return this.usersService.syncFromFirebase(firebaseUid, email);
  }
}
