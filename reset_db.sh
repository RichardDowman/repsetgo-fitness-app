#!/bin/bash
echo "🔄 Resetting RepSetGo Database..."
cd /home/ubuntu/repspt_app/nodejs_space
npx prisma migrate reset --force --skip-generate
echo "✅ Database reset complete!"
echo "🌱 Seeding database with sample data..."
npx ts-node prisma/seed.ts
echo "✅ All done! Database is fresh and ready to test."
