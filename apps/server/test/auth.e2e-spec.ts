import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { HealthController } from '../src/health/health.controller';
import { FirebaseService } from '../src/firebase/firebase.service';
import { FirebaseAuthGuard } from '../src/auth/guards/firebase-auth.guard';
import { AuthController } from '../src/auth/auth.controller';
import { AuthService } from '../src/auth/auth.service';
import { UsersService } from '../src/users/users.service';
import { Rank, UserRole, UserStatus } from '@ting/shared';

const mockUser = {
  id: 'user-1',
  firebaseUid: 'fb-1',
  email: 'test@example.com',
  username: 'testuser',
  displayName: 'Test User',
  role: UserRole.USER,
  status: UserStatus.ACTIVE,
  rank: Rank.C,
  onboardingRequired: false,
};

describe('Auth (e2e)', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      controllers: [AuthController],
      providers: [
        AuthService,
        {
          provide: UsersService,
          useValue: {
            findByFirebaseUid: jest.fn().mockResolvedValue(mockUser),
            syncFromFirebase: jest.fn().mockResolvedValue(mockUser),
          },
        },
        {
          provide: FirebaseService,
          useValue: {
            verifyIdToken: jest
              .fn()
              .mockResolvedValue({ uid: 'fb-1', email: 'test@example.com' }),
          },
        },
        {
          provide: FirebaseAuthGuard,
          useValue: {
            canActivate: (context: {
              switchToHttp: () => {
                getRequest: () => {
                  user?: unknown;
                  headers: Record<string, string>;
                };
              };
            }) => {
              const req = context.switchToHttp().getRequest();
              if (req.headers.authorization?.startsWith('Bearer ')) {
                req.user = mockUser;
                return true;
              }
              return false;
            },
          },
        },
      ],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('/auth/me (GET) returns user when authorized', async () => {
    const res = await request(app.getHttpServer())
      .get('/auth/me')
      .set('Authorization', 'Bearer test-token')
      .expect(200);

    expect(res.body.id).toBe('user-1');
  });
});
