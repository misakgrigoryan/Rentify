import "dotenv/config";
import prisma from "../src/lib/prisma.js";

// Keyword in the English title -> photo file
const PHOTOS = { drill: "drill.jpg", washer: "washer.jpg", drone: "drone.jpg", projector: "projector.jpg", bike: "bike.jpg", tent: "tent.jpg" };

const listings = await prisma.listing.findMany({ select: { id: true, title: true, imageUrls: true } });
let updated = 0;
for (const l of listings) {
  if (l.imageUrls.length) continue;
  const key = Object.keys(PHOTOS).find((k) => l.title.toLowerCase().includes(k));
  if (!key) continue;
  await prisma.listing.update({ where: { id: l.id }, data: { imageUrls: [`/images/listings/${PHOTOS[key]}`] } });
  updated++;
}
console.log(`Photos attached to ${updated} listing(s)`);
await prisma.$disconnect();
