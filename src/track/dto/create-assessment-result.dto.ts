import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import type { Prisma } from '@prisma/client';
import { Type } from 'class-transformer';
import {
  ArrayMinSize,
  IsArray,
  IsDateString,
  IsIn,
  IsNumber,
  IsOptional,
  ValidateNested,
} from 'class-validator';
import { AssessmentAnswerDto } from './assessment-answer.dto';

export class CreateAssessmentResultDto {
  @ApiProperty({ enum: ['cas', 'symptom'], example: 'cas' })
  @IsIn(['cas', 'symptom'])
  type!: 'cas' | 'symptom';

  @ApiPropertyOptional({ example: 7 })
  @IsOptional()
  @IsNumber({ allowNaN: false, allowInfinity: false })
  score?: number;

  @ApiProperty({
    type: AssessmentAnswerDto,
    isArray: true,
    minItems: 1,
  })
  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => AssessmentAnswerDto)
  answers!: Prisma.InputJsonArray;

  @ApiProperty({
    type: String,
    format: 'date-time',
    example: '2026-12-01T12:00:00.000Z',
  })
  @IsDateString()
  date!: string;
}
