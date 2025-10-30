import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('Start seeding...');

  // Create sample users
  const user1 = await prisma.user.create({
    data: {
      email: 'john@example.com',
      name: 'John Doe',
    },
  });

  const user2 = await prisma.user.create({
    data: {
      email: 'jane@example.com',
      name: 'Jane Smith',
    },
  });

  // Create sample posts
  await prisma.post.create({
    data: {
      title: 'Getting Started with Fullstack Development',
      content: 'This is a comprehensive guide to building modern fullstack applications...',
      published: true,
      authorId: user1.id,
    },
  });

  await prisma.post.create({
    data: {
      title: 'Docker Best Practices',
      content: 'Docker has revolutionized how we build and deploy applications...',
      published: true,
      authorId: user2.id,
    },
  });

  await prisma.post.create({
    data: {
      title: 'Draft Post - Coming Soon',
      content: 'This is a draft post that is not yet published...',
      published: false,
      authorId: user1.id,
    },
  });

  console.log('Seeding finished.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });