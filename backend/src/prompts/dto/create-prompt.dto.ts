import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNotEmpty, MaxLength, IsInt } from 'class-validator';

export class CreatePromptDto {
  @ApiProperty({ example: 'Write a haiku about the sea', maxLength: 200 })
  @IsString()
  @IsNotEmpty()
  @MaxLength(200)
  title: string;

  @ApiProperty({
    example:
      'The sea whispers softly\nWaves dance under the moonlight\nEternal embrace',
    maxLength: 1000,
  })
  @IsString()
  @IsNotEmpty()
  @MaxLength(1000)
  content: string;

  @ApiProperty({ example: 1 })
  @IsInt()
  categoryId: number;
}
