import { Module } from '@nestjs/common';
import { MedicamentService } from './medicament.service';

@Module({
  providers: [MedicamentService]
})
export class MedicamentModule {}
