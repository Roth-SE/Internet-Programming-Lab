import { INestApplication, ValidationPipe } from '@nestjs/common';
import helmet from 'helmet';

// Shared by main.ts and the e2e tests, so tests run the app exactly as it runs for real
export function configureApp(app: INestApplication) {
  // Validate every request body and query against its DTO class
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true, // strip properties that are not in the DTO...
      forbidNonWhitelisted: true, // ...or rather, refuse the request with 400
      transform: true, // turn the plain JSON into an instance of the DTO
    }),
  );
  // Any front end can call the API, so nobody gets CORS errors any more
  app.enableCors({
  origin: process.env.CORS_ORIGIN ?? 'http://localhost:5173',
  credentials: true,
});
  // Adding helment to help prevent the clickjacking, MMIE-sniffing and XSS attacks
  app.use(helmet());
}
