import { loadSecretsFromVault } from "@/vault/load-secrets";
import { ValidationPipe, VersioningType } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { NestFactory } from "@nestjs/core";
import cookieParser from "cookie-parser";

// Load Vault secrets before importing AppModule so providers see runtime config.
async function bootstrap() {
  await loadSecretsFromVault();
  const { AppModule } = await import("./app.module.js");
  const app = await NestFactory.create(AppModule);
  const configService = app.get(ConfigService);
  app.enableVersioning({
    type: VersioningType.URI,
  });
  app.enableCors({
    origin:
      configService.get<string>("FRONTEND_URL") ?? "http://localhost:5173",
    credentials: true,
    exposedHeaders: ["Content-Disposition"],
  });
  app.setGlobalPrefix("/api");
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      disableErrorMessages:
        configService.get<string>("NODE_ENV") === "production",
      transform: true,
      transformOptions: {
        enableImplicitConversion: true,
      },
    })
  );
  app.use(cookieParser());
  await app.listen(configService.get("PORT")!);
}
bootstrap();
