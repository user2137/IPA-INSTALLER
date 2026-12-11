import { BadRequestException } from '@nestjs/common';
import { IpaService } from './ipa.service';

describe('IpaService', () => {
  const mockPrisma = {
    iPAFile: {
      findFirst: jest.fn(),
      create: jest.fn(),
      findMany: jest.fn(),
    },
    auditLog: {
      create: jest.fn(),
    },
  };

  let service: IpaService;

  beforeEach(() => {
    jest.clearAllMocks();
    service = new IpaService(mockPrisma as never);
  });

  it('rejects non-.ipa file extensions', async () => {
    const file = {
      originalname: 'malware.exe',
      buffer: Buffer.from([0x50, 0x4b, 0x03, 0x04]),
      size: 4,
    } as Express.Multer.File;

    await expect(service.handleUpload('user-1', file)).rejects.toThrow(BadRequestException);
  });

  it('rejects .ipa files without ZIP magic bytes', async () => {
    const file = {
      originalname: 'fake.ipa',
      buffer: Buffer.from('not-a-zip-file'),
      size: 14,
    } as Express.Multer.File;

    await expect(service.handleUpload('user-1', file)).rejects.toThrow(BadRequestException);
  });

  it('returns existing record on duplicate SHA-256 upload', async () => {
    mockPrisma.iPAFile.findFirst.mockResolvedValue({
      id: 'ipa-1',
      originalFilename: 'MyApp.ipa',
      sha256: 'abc',
      sizeBytes: BigInt(1024),
      status: 'UPLOADED',
      createdAt: new Date(),
    });

    const file = {
      originalname: 'MyApp.ipa',
      buffer: Buffer.from([0x50, 0x4b, 0x03, 0x04, 0x00]),
      size: 5,
    } as Express.Multer.File;

    const result = await service.handleUpload('user-1', file);
    expect(result.duplicate).toBe(true);
    expect(result.ipaFile.id).toBe('ipa-1');
  });
});
