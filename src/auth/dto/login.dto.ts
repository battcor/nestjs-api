import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNotEmpty } from 'class-validator';

export class LoginDto {
  @ApiProperty({
    example: 'basic_user',
    description: 'The username for authentication.',
  })
  @IsString()
  @IsNotEmpty()
  username: string;

  @ApiProperty({
    example: 'abcde',
    description: 'The password for authentication.',
  })
  @IsString()
  @IsNotEmpty()
  password: string;
}
