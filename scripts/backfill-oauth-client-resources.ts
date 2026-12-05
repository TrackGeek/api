import "dotenv/config";

import { randomUUID } from "node:crypto";
import { PrismaPg } from "@prisma/adapter-pg";
import { Pool } from "pg";
import { getOAuthUrls } from "@/modules/auth/config/oauth.config";
import { PrismaClient } from "../prisma/generated/client";

const pool = new Pool({ connectionString: `${process.env.DATABASE_URL}` });
const prisma = new PrismaClient({ adapter: new PrismaPg(pool) });

async function main() {
  const urls = getOAuthUrls({ get: (key: string) => process.env[key] } as any);
  const identifiers = [urls.api, urls.mcp];
  const now = new Date();

  for (const identifier of identifiers) {
    await prisma.oAuthResource.upsert({
      where: { identifier },
      update: {},
      create: { id: randomUUID(), identifier, name: identifier, createdAt: now, updatedAt: now },
    });
  }

  const clients = await prisma.oAuthClient.findMany({ select: { clientId: true } });
  const links = clients.flatMap(({ clientId }) =>
    identifiers.map((resourceId) => ({ id: randomUUID(), clientId, resourceId, createdAt: now })),
  );
  const result = await prisma.oAuthClientResource.createMany({ data: links, skipDuplicates: true });

  console.log(`clients=${clients.length} resources=${identifiers.length} linksCreated=${result.count}`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
    await pool.end();
  });
