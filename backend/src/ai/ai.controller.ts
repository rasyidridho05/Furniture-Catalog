import { Body, Controller, HttpCode, HttpStatus, Post, UseGuards } from '@nestjs/common';
import { Throttle } from '../common/rate-limit.guard.js';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { AiService } from './ai.service.js';
import { GenerateDraftDto } from './dto/generate-draft.dto.js';

@Controller('ai')
@UseGuards(JwtAuthGuard)
export class AiController {
  constructor(private readonly aiService: AiService) {}

  /**
   * Mengubah teks bebas menjadi DRAF data furniture.
   * Endpoint ini TIDAK menyimpan apa pun ke database.
   */
  @Post('furniture-draft')
  @HttpCode(HttpStatus.OK)
  @Throttle({ default: { limit: 10, ttl: 60000 } })
  generateFurnitureDraft(@Body() dto: GenerateDraftDto) {
    return this.aiService.generateFurnitureDraft(dto.text);
  }
}
