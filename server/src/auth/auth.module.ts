import { Module } from '@nestjs/common';
import { UsersModule } from '../users/users.module';
import { AuthController, RegisterController } from './auth.controller';
import { AuthMeController } from './auth-me.controller';

@Module({
  imports: [UsersModule],
  controllers: [AuthController, RegisterController, AuthMeController],
})
export class AuthModule {}
