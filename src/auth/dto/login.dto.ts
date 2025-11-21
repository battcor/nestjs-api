import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNotEmpty } from 'class-validator';

export class LoginDto {
  @ApiProperty({
    example: 'admin',
    description: 'The username for authentication.',
  })
  @IsString()
  @IsNotEmpty()
  username: string;

  @ApiProperty({
    example: '12345',
    description: 'The password for authentication.',
  })
  @IsString()
  @IsNotEmpty()
  password: string;
}
