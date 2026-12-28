import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const config = app.get(ConfigService);
  const webOrigin = config.getOrThrow<string>('WEB_ORIGIN');

  // credentials: lets the web app send the session cookie.
  app.enableCors({ origin: webOrigin, credentials: true });
  // Refuses changes requested by other websites.
  app.enableCsrfProtection({ trustedOrigins: [webOrigin] });

  await app.listen(process.env.PORT ?? 3000);
}
await bootstrap();
