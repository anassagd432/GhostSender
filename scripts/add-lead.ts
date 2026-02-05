import { prisma } from '../src/services/prisma.service';

async function main() {
  const phone = '614773992';
  const lead = await prisma.lead.create({
    data: {
      phone,
      status: 'NEW',
      company: 'Manual Lead',
      name: 'Owner',
      score: 0,
    },
  });
  console.log(JSON.stringify(lead, null, 2));
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
