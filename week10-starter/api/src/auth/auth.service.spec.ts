import { Test } from '@nestjs/testing';
import { ConflictException, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import argon2 from 'argon2';
import { PrismaService } from '../prisma/prisma.service.js';
import { AuthService } from './auth.service.js';
import { createPrismaMock, type PrismaMock } from '../testing/prisma-mock.js';
import { aUser } from '../testing/fixtures.js';

describe('AuthService', () => {
  let service: AuthService;
  let prisma: PrismaMock;
  // A fake JwtService: we test our code, not the jsonwebtoken library
  const jwt = { signAsync: vi.fn().mockResolvedValue('signed.token.here') };

  beforeEach(async () => {
    prisma = createPrismaMock();
    jwt.signAsync.mockClear();
    const moduleRef = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: PrismaService, useValue: prisma },
        { provide: JwtService, useValue: jwt },
      ],
    }).compile();
    service = moduleRef.get(AuthService);
  });

  it('can be created', () => {
    expect(service).toBeDefined();
  });

  let passwordHash: string;
  beforeAll(async () => {
    passwordHash = await argon2.hash('student-pass');
  });

  describe('register', () => {
    it('stores a lower-case email and an argon2 hash, never the password', async () => {
      prisma.user.findUnique.mockResolvedValue(null);
      prisma.user.create.mockImplementation(
        async ({ data }: { data: Record<string, unknown> }) =>
          aUser({ ...(data as Record<string, never>) }),
      );

      const user = await service.register({
        email: 'Lina@Example.EDU',
        name: 'Lina',
        password: 'student-pass',
      });

      const createArg = prisma.user.create.mock.calls[0][0] as {
        data: { email: string; name: string; passwordHash: string };
      };
      expect(createArg.data.email).toBe('lina@example.edu');
      expect(createArg.data.passwordHash).toMatch(/^\$argon2/);
      expect(createArg.data.passwordHash).not.toBe('student-pass');
      expect(user).not.toHaveProperty('passwordHash');
    });

    it('409 if the email is taken, in any letter case', async () => {
      prisma.user.findUnique.mockResolvedValue(
        aUser({ email: 'dara@example.edu' }),
      );

      await expect(
        service.register({
          email: 'DARA@Example.edu',
          name: 'Dara',
          password: 'student-pass',
        }),
      ).rejects.toThrow(ConflictException);
      expect(prisma.user.findUnique).toHaveBeenCalledWith({
        where: { email: 'dara@example.edu' },
      });
      expect(prisma.user.create).not.toHaveBeenCalled();
    });
  });

  describe('login', () => {
    it('signs a token with the user id as `sub`, and returns the user without the hash', async () => {
      prisma.user.findUnique.mockResolvedValue(
        aUser({
          id: 3,
          email: 'dara@example.edu',
          role: 'STUDENT',
          passwordHash,
        }),
      );

      const res = await service.login({
        email: 'Dara@Example.edu',
        password: 'student-pass',
      });

      expect(jwt.signAsync).toHaveBeenCalledWith({
        sub: 3,
        email: 'dara@example.edu',
        role: 'STUDENT',
      });
      expect(res.accessToken).toBe('signed.token.here');
      expect(res.user).not.toHaveProperty('passwordHash');
    });

    it('the same 401 for a wrong password and for an unknown email', async () => {
      prisma.user.findUnique.mockResolvedValue(aUser({ passwordHash }));
      const wrongPassErr = await service
        .login({ email: 'dara@example.edu', password: 'wrong' })
        .catch((e: unknown) => e);

      prisma.user.findUnique.mockResolvedValue(null);
      const unknownEmailErr = await service
        .login({ email: 'who@example.edu', password: 'wrong' })
        .catch((e: unknown) => e);

      expect(wrongPassErr).toBeInstanceOf(UnauthorizedException);
      expect(unknownEmailErr).toBeInstanceOf(UnauthorizedException);
      expect((wrongPassErr as UnauthorizedException).message).toBe(
        (unknownEmailErr as UnauthorizedException).message,
      );
    });
  });

  describe('me', () => {
    it('returns the user without the hash', async () => {
      prisma.user.findUnique.mockResolvedValue(aUser({ passwordHash }));

      const user = await service.me(3);

      expect(user).not.toHaveProperty('passwordHash');
      expect(user.email).toBe('dara@example.edu');
    });

    it('401 if the account was deleted after the token was issued', async () => {
      prisma.user.findUnique.mockResolvedValue(null);

      await expect(service.me(99)).rejects.toThrow(UnauthorizedException);
    });
  });
});
