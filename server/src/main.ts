import { ValidationPipe } from '@nestjs/common';
import { config } from 'dotenv';
import { NestFactory } from '@nestjs/core';
import { NestExpressApplication } from '@nestjs/platform-express';
import cookieParser from 'cookie-parser';
import session from 'express-session';
import { join } from 'path';
import { AppModule } from './app.module';

config({ path: join(__dirname, '..', '..', '.env') });

// CommonJS-модуль passport корректнее подключать через require
// eslint-disable-next-line @typescript-eslint/no-require-imports
const passport = require('passport');

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      forbidNonWhitelisted: true,
    }),
  );

  app.use(cookieParser());
  app.use(
    session({
      secret: process.env.SESSION_SECRET || 'library-secret-key',
      resave: false,
      saveUninitialized: false,
      cookie: {
        maxAge: 24 * 60 * 60 * 1000,
        httpOnly: true,
        sameSite: 'lax',
      },
    }),
  );

  app.use(passport.initialize());
  app.use(passport.session());

  passport.serializeUser((user: Express.User, done) => {
    done(null, user);
  });

  passport.deserializeUser((user: Express.User, done) => {
    done(null, user);
  });

  app.enableCors({
    origin: process.env.CLIENT_URL || true,
    credentials: true,
  });

  const uploadsPath = join(process.cwd(), 'uploads');
  app.useStaticAssets(uploadsPath, { prefix: '/uploads' });

  const host = process.env.HTTP_HOST || '0.0.0.0';
  const port = Number(process.env.HTTP_PORT || 3000);
  await app.listen(port, host);
  console.log(`Server running on http://${host}:${port}`);
}

bootstrap();
