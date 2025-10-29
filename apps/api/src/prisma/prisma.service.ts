import { Injectable, OnModuleDestroy, OnModuleInit, type INestApplication } from "@nestjs/common";
import { Prisma, PrismaClient } from "@prisma/client";
import { serverConfig } from "@acme/config";

function resolveDatabaseUrl(): string {
  if (process.env.DATABASE_URL && process.env.DATABASE_URL.length > 0) {
    return process.env.DATABASE_URL;
  }

  const config = serverConfig();
  return config.databaseUrl;
}

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit, OnModuleDestroy {
  constructor() {
    const log: Prisma.LogLevel[] = process.env.NODE_ENV === "development" ? ["query", "warn", "error"] : ["warn", "error"];

    super({
      datasources: {
        db: {
          url: resolveDatabaseUrl()
        }
      },
      log
    });
  }

  async onModuleInit(): Promise<void> {
    await this.$connect();
  }

  async onModuleDestroy(): Promise<void> {
    await this.$disconnect();
  }

  async enableShutdownHooks(app: INestApplication): Promise<void> {
    this.$on("beforeExit", async () => {
      await app.close();
    });
  }
}
