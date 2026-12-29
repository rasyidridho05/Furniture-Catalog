import { Transform } from 'class-transformer';
import { IsNotEmpty, IsString, MaxLength, MinLength } from 'class-validator';

/**
 * Validasi input SEBELUM teks dikirim ke model AI.
 * - wajib string, 10–1000 karakter (membatasi biaya token & permukaan serangan)
 * - spasi di awal/akhir dibuang dulu agar "          " tidak lolos
 */
export class GenerateDraftDto {
  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim() : value,
  )
  @IsString({ message: 'Teks harus berupa string' })
  @IsNotEmpty({ message: 'Teks deskripsi wajib diisi' })
  @MinLength(10, { message: 'Teks deskripsi minimal 10 karakter' })
  @MaxLength(1000, { message: 'Teks deskripsi maksimal 1000 karakter' })
  text: string;
}
