import { IsEmail, IsOptional, IsString, Matches, MaxLength, MinLength } from 'class-validator';
import { Transform } from 'class-transformer';

const lower = ({ value }: { value: unknown }) =>
  typeof value === 'string' ? value.trim().toLowerCase() : value;

export class RegisterDto {
  @Transform(lower)
  @IsEmail({}, { message: 'Adresse e-mail invalide.' })
  @MaxLength(254)
  email: string;

  @IsString()
  @MinLength(8, { message: 'Le mot de passe doit contenir au moins 8 caractères.' })
  @MaxLength(72)
  password: string;

  @IsString()
  @MinLength(2, { message: 'Indiquez votre nom complet.' })
  @MaxLength(80)
  fullName: string;

  @IsOptional()
  @Matches(/^\+?[0-9 ]{8,18}$/, { message: 'Numéro de téléphone invalide.' })
  phone?: string;
}

export class LoginDto {
  @Transform(lower)
  @IsEmail()
  email: string;

  @IsString()
  @MaxLength(72)
  password: string;
}
