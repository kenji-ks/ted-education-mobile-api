import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiCreatedResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import type { Request } from 'express';
import { JwtAuthGuard } from '../auth/jwt/jwt-auth.guard';
import { ApiErrorResponseDto } from '../common/dto/api-error-response.dto';
import { CreateAssessmentResultDto } from './dto/create-assessment-result.dto';
import { TrackService } from './track.service';

type AuthenticatedRequest = Request & { user: { id: string } };

@ApiTags('Track')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('track/assessments')
export class TrackController {
  constructor(private readonly trackService: TrackService) {}

  @Post()
  @ApiOperation({
    summary: 'Save a completed assessment',
    description:
      'Save CAS or symptom assessment answers and score to the signed-in account.',
  })
  @ApiCreatedResponse({ description: 'Assessment result saved.' })
  @ApiUnauthorizedResponse({
    description: 'Authentication is required.',
    type: ApiErrorResponseDto,
  })
  create(
    @Req() request: AuthenticatedRequest,
    @Body() dto: CreateAssessmentResultDto,
  ) {
    return this.trackService.saveResult(request.user.id, dto);
  }

  @Get()
  @HttpCode(200)
  @ApiOperation({
    summary: 'List assessment results',
    description:
      'Return assessment results for the signed-in account, newest first.',
  })
  @ApiOkResponse({ description: 'Account assessment history.' })
  list(@Req() request: AuthenticatedRequest) {
    return this.trackService.listResults(request.user.id);
  }

  @Delete()
  @HttpCode(200)
  @ApiOperation({
    summary: 'Clear assessment results',
    description:
      'Delete assessment results belonging to the signed-in account only.',
  })
  @ApiOkResponse({
    description: 'Assessment history cleared.',
    schema: {
      type: 'object',
      properties: { deletedCount: { type: 'integer' } },
    },
  })
  clear(@Req() request: AuthenticatedRequest) {
    return this.trackService.clearResults(request.user.id);
  }
}
