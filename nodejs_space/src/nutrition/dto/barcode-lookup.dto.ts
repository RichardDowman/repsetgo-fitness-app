import { IsString } from 'class-validator';

export class BarcodeLookupDto {
  @IsString()
  barcode: string;
}
