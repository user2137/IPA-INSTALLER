import { ConflictException, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs';
import { AuthService } from './auth.service';

describe('AuthService', () => {
  const mockPrisma = {
    user: {
      findUnique: jest.fn(),
      create: jest.fn(),
    },
    auditLog: {
      create: jest.fn(),
    },
  };
  const mockJwt = {
    signAsync: jest.fn().mockResolvedValue('signed-jwt-token'),
  } as unknown as JwtService;

  let service: AuthService;

  beforeEach(() => {
    jest.clearAllMocks();
    service = new AuthService(mockPrisma as never, mockJwt);
  });

  it('registers a new user and returns an access token', async () => {
    mockPrisma.user.findUnique.mockResolvedValue(null);
    mockPrisma.user.create.mockResolvedValue({
      id: 'user-1',
      email: 'dev@example.com',
      name: 'Dev',
      role: 'USER',
      createdAt: new Date(),
    });

    const result = await service.register({
      email: 'Dev@Example.com',
      password: 'Password123!',
      name: 'Dev',
    });

    expect(result.accessToken).toBe('signed-jwt-token');
    expect(result.user.email).toBe('dev@example.com');
    expect(mockPrisma.auditLog.create).toHaveBeenCalledTimes(1);
  });

  it('throws ConflictException when email already exists', async () => {
    mockPrisma.user.findUnique.mockResolvedValue({ id: 'existing' });

    await expect(
      service.register({ email: 'dev@example.com', password: 'Password123!' }),
    ).rejects.toThrow(ConflictException);
  });

  it('rejects invalid password on login', async () => {
    const hash = await bcrypt.hash('CorrectPass123!', 4);
    mockPrisma.user.findUnique.mockResolvedValue({
      id: 'user-1',
      email: 'dev@example.com',
      passwordHash: hash,
      isActive: true,
      role: 'USER',
    });

    await expect(
      service.login({ email: 'dev@example.com', password: 'WrongPassword' }),
    ).rejects.toThrow(UnauthorizedException);
  });
});
