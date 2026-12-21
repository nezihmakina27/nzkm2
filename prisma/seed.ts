import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const email = process.env.ADMIN_EMAIL || "admin@nezihmakina.com";
  const password = process.env.ADMIN_PASSWORD || "";
  if (password.length < 12) throw new Error("Güçlü ADMIN_PASSWORD gerekli (en az 12 karakter).");
  const passwordHash = await bcrypt.hash(password, 10);

  await prisma.admin.upsert({
    where: { email },
    update: { passwordHash, name: "Nezih Makina" },
    create: { email, name: "Nezih Makina", passwordHash },
  });

  const categories = [
    { name: "Rulmanlar", slug: "rulman", description: "Bilyalı, makaralı ve konik rulman çeşitleri.", icon: "cog", order: 1 },
    { name: "Kayış ve Aktarma", slug: "kayis", description: "V kayış, kasnak, zincir ve aktarma elemanları.", icon: "disc", order: 2 },
    { name: "Hidrolik Parçalar", slug: "hidrolik", description: "Hortum, rekor, valf ve hidrolik bağlantı elemanları.", icon: "droplets", order: 3 },
    { name: "Elektrik ve Sensör", slug: "elektrik", description: "Sensör, röle, kontaktör ve kontrol ekipmanları.", icon: "zap", order: 4 },
  ];

  for (const c of categories) {
    await prisma.category.upsert({
      where: { slug: c.slug },
      update: c,
      create: c,
    });
  }

  const rulman = await prisma.category.findUnique({ where: { slug: "rulman" } });
  const kayis = await prisma.category.findUnique({ where: { slug: "kayis" } });
  const hidrolik = await prisma.category.findUnique({ where: { slug: "hidrolik" } });
  const elektrik = await prisma.category.findUnique({ where: { slug: "elektrik" } });

  const products = [
    { name: "Konik Makaralı Rulman 30208", slug: "konik-makarali-rulman-30208", sku: "NM-RLM-30208", description: "Yüksek radyal ve eksenel yük kapasitesi sunan konik makaralı rulman. Şanzıman, diferansiyel ve ağır makina göbeklerinde güvenilir performans sağlar.", price: 1450, costPrice: 980, stock: 24, brand: "SKF uyumlu", featured: true, active: true, categoryId: rulman!.id, imageUrl: "/uploads/rulman.jpg", originalUrl: "/uploads/originals/rulman.jpg" },
    { name: "Sabitleme Yataklı Rulman UCP 208", slug: "sabitleme-yatakli-rulman-ucp-208", sku: "NM-RLM-UCP208", description: "Döküm gövdeli sabitleme yataklı rulman. Konveyör, fan ve aktarım hatlarında kolay montaj ve uzun servis ömrü için tasarlanmıştır.", price: 890, costPrice: 560, stock: 18, brand: "UCP serisi", featured: true, active: true, categoryId: rulman!.id, imageUrl: "/uploads/rulman2.jpg", originalUrl: "/uploads/originals/rulman2.jpg" },
    { name: "V Kayış B-65", slug: "v-kayis-b-65", sku: "NM-KYS-B65", description: "Endüstriyel güç aktarımı için klasik V kayış. Isı ve aşınma direnci yüksek kauçuk bileşim, stabil güç iletimi.", price: 320, costPrice: 180, stock: 60, brand: "B kesit", featured: true, active: true, categoryId: kayis!.id, imageUrl: "/uploads/kayis.jpg", originalUrl: "/uploads/originals/kayis.jpg" },
    { name: "Poliüretan Kaplin Lastiği", slug: "poliuretan-kaplin-lastigi", sku: "NM-KPL-28", description: "Titreşim sönümleyen poliüretan kaplin lastiği. Pompalar ve redüktör bağlantılarında darbe yüklerini azaltır.", price: 260, costPrice: 140, stock: 45, brand: "28 mm", featured: false, active: true, categoryId: kayis!.id, imageUrl: "/uploads/kaplin.jpg", originalUrl: "/uploads/originals/kaplin.jpg" },
    { name: "Hidrolik Hortum Rekoru 1/2", slug: "hidrolik-hortum-rekoru-1-2", sku: "NM-HDR-RK12", description: "Yüksek basınç dayanımlı çelik hidrolik rekor. Sızdırmaz bağlantı ve kolay montaj için hassas diş ölçüsü.", price: 185, costPrice: 95, stock: 120, brand: "BSP 1/2", featured: true, active: true, categoryId: hidrolik!.id, imageUrl: "/uploads/hidrolik.jpg", originalUrl: "/uploads/originals/hidrolik.jpg" },
    { name: "Endüktif Yaklaşım Sensörü M18", slug: "induktif-yaklasim-sensoru-m18", sku: "NM-ELK-SNS18", description: "M18 gövde endüktif yaklaşım sensörü. Otomasyon hatlarında metal algılama için IP67 koruma sınıfı.", price: 740, costPrice: 460, stock: 32, brand: "NPN NO", featured: true, active: true, categoryId: elektrik!.id, imageUrl: "/uploads/elektrik.jpg", originalUrl: "/uploads/originals/elektrik.jpg" },
  ];

  for (const p of products) {
    await prisma.product.upsert({
      where: { slug: p.slug },
      update: p,
      create: p,
    });
  }

  const product = await prisma.product.findUnique({ where: { slug: "konik-makarali-rulman-30208" } });
  if (product) {
    const existing = await prisma.review.findFirst({ where: { productId: product.id, name: "Örnek Müşteri" } });
    if (!existing) {
      await prisma.review.create({
        data: {
          productId: product.id,
          name: "Örnek Müşteri",
          rating: 5,
          comment: "Ürün açıklaması netti, SKU ile doğru parçayı bulduk. (Bu yorum örnek amaçlıdır, panelden düzenlenebilir.)",
          approved: true,
        },
      });
    }
  }

  console.log("Seed tamamlandı.");
}

main().catch((e) => { console.error(e); process.exit(1); }).finally(async () => { await prisma.$disconnect(); });
