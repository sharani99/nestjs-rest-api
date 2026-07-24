import { ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsNumber,
  IsString,
  IsOptional,
  IsNotEmpty,
  Min,
  Length,
  MinLength,
} from 'class-validator';


export class UpdateProductDto {
  @IsString()
  @IsNotEmpty()
  @IsOptional()
  @Length(2, 150)
  @ApiPropertyOptional()
  title?: string;

  @IsString()
  @MinLength(5)
  @IsOptional() // Eğer description zorunlu değilse bunu ekleyebilirsin
  @ApiPropertyOptional()
  description?: string;

  @IsNumber()
  @IsNotEmpty()
  @IsOptional()
  @Min(0, { message: 'sıfırdan büyük sayı giriniz' })
  @ApiPropertyOptional()
  price?: number;
}
