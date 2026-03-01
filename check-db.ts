import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
    const users = await prisma.user.findMany({
        include: {
            accounts: true
        }
    })

    console.log("Users in DB:", users.length);
    for (const user of users) {
        console.log(`User: ${user.email}`);
        console.log(`  Accounts: ${user.accounts.map(a => a.provider).join(', ')}`);
    }
}

main()
    .catch(e => console.error(e))
    .finally(async () => await prisma.$disconnect())
