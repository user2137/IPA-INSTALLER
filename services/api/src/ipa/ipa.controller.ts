import {
  Controller,
  Get,
  Post,
  Req,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiBearerAuth, ApiBody, ApiConsumes, ApiOperation, ApiTags } from '@nestjs/swagger';
import { IpaService } from './ipa.service';

const MAX_IPA_SIZE_BYTES = Number(process.env.MAX_IPA_SIZE_BYTES ?? 524_288_000);

@ApiTags('IPA Files')
@ApiBearerAuth()
@UseGuards(AuthGuard('jwt'))
@Controller('ipas')
export class IpaController {
  constructor(private readonly ipaService: IpaService) {}

  @Post('upload')
  @ApiOperation({ summary: 'Upload an IPA file for validation and storage' })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        file: { type: 'string', format: 'binary' },
      },
    },
  })
  @UseInterceptors(
    FileInterceptor('file', {
      limits: { fileSize: MAX_IPA_SIZE_BYTES },
    }),
  )
  upload(
    @Req() req: { user: { id: string } },
    @UploadedFile() file: Express.Multer.File,
  ) {
    return this.ipaService.handleUpload(req.user.id, file);
  }

  @Get()
  @ApiOperation({ summary: 'List uploaded IPA files for the current user' })
  list(@Req() req: { user: { id: string } }) {
    return this.ipaService.listUserIpas(req.user.id);
  }
}
