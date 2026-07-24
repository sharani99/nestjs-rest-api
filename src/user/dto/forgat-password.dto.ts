import { IsEmail, IsNotEmpty, MaxLength } from 'class-validator';

export class ForgatPasswordDto {
  @IsEmail()
  @MaxLength(250)
  @IsNotEmpty()
  email!: string;
}
