import { BadRequestException, Injectable } from '@nestjs/common';
import { createHash, randomUUID } from 'crypto';
import * as fs from 'fs/promises';
import * as path from 'path';
import { PrismaService } from '../prisma/prisma.service';

const ZIP_MAGIC_BYTES = Buffer.from([0x50, 0x4b, 0x03, 0x04]);

@Injectable()
export class IpaService {
  private readonly uploadDir = path.resolve(process.env.UPLOAD_DIR ?? './uploads');

  constructor(private readonly prisma: PrismaService) {}

  async handleUpload(userId: string, file: Express.Multer.File) {
    if (!file) {
      throw new BadRequestException('No IPA file provided');
    }

    if (!file.originalname.toLowerCase().endsWith('.ipa')) {
      throw new BadRequestException('Only .ipa files are allowed');
    }

    if (file.buffer.length < 4 || !file.buffer.subarray(0, 4).equals(ZIP_MAGIC_BYTES)) {
      throw new BadRequestException('Invalid IPA archive: missing ZIP header');
    }

    const sha256 = createHash('sha256').update(file.buffer).digest('hex');

    const duplicate = await this.prisma.iPAFile.findFirst({
      where: { userId, sha256, status: { not: 'DELETED' } },
      select: {
        id: true,
        originalFilename: true,
        sha256: true,
        sizeBytes: true,
        status: true,
        createdAt: true,
      },
    });

    if (duplicate) {
      return {
        duplicate: true,
        ipaFile: {
          ...duplicate,
          sizeBytes: duplicate.sizeBytes.toString(),
        },
      };
    }

    await fs.mkdir(this.uploadDir, { recursive: true });
    const storageKey = `${userId}/${randomUUID()}.ipa`;
    const targetPath = path.join(this.uploadDir, storageKey);
    await fs.mkdir(path.dirname(targetPath), { recursive: true });
    await fs.writeFile(targetPath, file.buffer);

    const ipaFile = await this.prisma.iPAFile.create({
      data: {
        userId,
        originalFilename: file.originalname,
        storageKey,
        sizeBytes: BigInt(file.size),
        sha256,
        status: 'UPLOADED',
      },
      select: {
        id: true,
        originalFilename: true,
        sha256: true,
        sizeBytes: true,
        status: true,
        createdAt: true,
      },
    });

    await this.prisma.auditLog.create({
      data: {
        userId,
        action: 'IPA_UPLOADED',
        resourceType: 'IPAFile',
        resourceId: ipaFile.id,
        metadata: {
          filename: file.originalname,
          sizeBytes: file.size,
          sha256,
        },
      },
    });

    return {
      duplicate: false,
      ipaFile: {
        ...ipaFile,
        sizeBytes: ipaFile.sizeBytes.toString(),
      },
    };
  }

  async listUserIpas(userId: string) {
    const items = await this.prisma.iPAFile.findMany({
      where: { userId, status: { not: 'DELETED' } },
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        originalFilename: true,
        sizeBytes: true,
        sha256: true,
        status: true,
        appName: true,
        bundleId: true,
        version: true,
        createdAt: true,
      },
    });

    return items.map((item) => ({
      ...item,
      sizeBytes: item.sizeBytes.toString(),
    }));
  }
}
