import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AuthModule } from './auth/auth.module';
import { AdminModule } from './admin/admin.module';
import { MedicamentModule } from './medicament/medicament.module';
import { MedicamentController } from './medicament/medicament.controller';
import { PrismaModule } from './prisma/prisma.module';
import { TasksModule } from './tasks/tasks.module';
import { ChatModule } from './chat/chat.module';
import { ReplacementsModule } from './replacements/replacements.module';
import { MemberModule } from './member/member.module';
import { NotificationsModule } from './notifications/notifications.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    PrismaModule,
    AuthModule,
    AdminModule,
    MedicamentModule,
    TasksModule,
    ChatModule,
    ReplacementsModule,
    MemberModule,
    NotificationsModule,
  ],
  controllers: [AppController, MedicamentController],
  providers: [AppService],
})
export class AppModule {}
