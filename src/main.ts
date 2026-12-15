import { createExpressCrawlerMiddleware, createExpressRequestMiddleware } from "@dataxamas/tracker-js";
import { HttpStatus, Logger, ValidationPipe } from "@nestjs/common";
import { NestFactory } from "@nestjs/core";
import type { NestExpressApplication } from "@nestjs/platform-express";
import bodyParser from "body-parser";
import cookieParser from "cookie-parser";
import helmet from "helmet";
import { AppModule } from "./app.module";
import { RedisIoAdapter } from "./modules/chat/gateway/redis-io.adapter";
import { HttpExceptionFilter } from "./shared/filters/http-exception.filter";
import { DataxamasLogger } from "./shared/infra/dataxamas/dataxamas.logger";
import { DataxamasService } from "./shared/infra/dataxamas/dataxamas.service";
import { setupDocs } from "./shared/infra/docs/setup";

function resolveTrustProxy(): number | string | boolean {
  const value = process.env.TRUST_PROXY;

  if (!value) return 1;

  if (value === "true" || value === "false") return value === "true";

  const hops = Number(value);

  return Number.isNaN(hops) ? value : hops;
}

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule, {
    bodyParser: false,
    bufferLogs: true,
  });

  app.useLogger(app.get(DataxamasLogger));

  const dataxamas = app.get(DataxamasService);
  const processLogger = new Logger("Process");

  for (const event of ["uncaughtException", "unhandledRejection"] as const) {
    process.on(event, (reason: unknown) => {
      const error = reason instanceof Error ? reason : new Error(String(reason));

      processLogger.fatal(`${event}: ${error.message}`, error.stack);

      void dataxamas.flush().finally(() => process.exit(1));
    });
  }

  const redisIoAdapter = new RedisIoAdapter(app);

  await redisIoAdapter.connectToRedis(process.env.REDIS_URL!);

  app.useWebSocketAdapter(redisIoAdapter);

  app.set("trust proxy", resolveTrustProxy());

  if (dataxamas.requests) {
    app.use(createExpressRequestMiddleware(dataxamas.requests, { ignore: ["/health", "/mcp"] }));
  }

  if (dataxamas.crawlers) {
    app.use(createExpressCrawlerMiddleware(dataxamas.crawlers));
  }

  app.enableCors((request, callback) => {
    const path = request.url.split("?")[0];
    const oauthResource =
      path.startsWith("/.well-known/") ||
      path === "/mcp" ||
      path.startsWith("/integrations/v1/") ||
      /^\/auth\/(jwks|oauth2\/(token|register|revoke|introspect))$/.test(path);
    callback(null, {
      origin: oauthResource ? true : process.env.WEB_URL,
      credentials: !oauthResource || request.headers.origin === process.env.WEB_URL,
      exposedHeaders: ["WWW-Authenticate", "Mcp-Session-Id", "MCP-Protocol-Version"],
    });
  });

  app.use(
    bodyParser.json({
      verify: (req: any, _res: any, buffer: any) => {
        if (req?.originalUrl?.startsWith("/stripe/webhook")) {
          req.rawBody = buffer;
        }
      },
    }),
  );

  app.use(helmet());

  app.use(cookieParser());

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      errorHttpStatusCode: HttpStatus.UNPROCESSABLE_ENTITY,
    }),
  );

  app.useGlobalFilters(new HttpExceptionFilter());

  if (process.env.NODE_ENV === "development") {
    await setupDocs(app);

    const httpLogger = new Logger("HTTP");

    app.use((req: any, res: any, next: any) => {
      const { method, originalUrl } = req;

      const startTime = Date.now();

      httpLogger.debug(`[Start] ${method} ${originalUrl} --- --- ---`);

      res.on("finish", () => {
        const ms = Date.now() - startTime;
        const minutes = String(Math.floor(ms / 60000)).padStart(2, "0");
        const seconds = String(Math.floor((ms % 60000) / 1000)).padStart(2, "0");
        const millis = String(ms % 1000).padStart(3, "0");

        httpLogger.debug(
          `[Finish] ${method} ${originalUrl} ${res.statusCode} +${millis}ms (${minutes}:${seconds}.${millis})`,
        );
      });

      next();
    });
  }

  await app.listen(process.env.PORT!, () => {
    const bootstrapLogger = new Logger("Bootstrap");

    const url = `http://localhost:${process.env.PORT}`;

    bootstrapLogger.log(`Server is running on ${url}`);
    bootstrapLogger.log(`API documentation available at ${url}/docs`);
  });
}

bootstrap();
