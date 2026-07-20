import { PrismaClient, MemorizationType, MemorizationStatus } from "@prisma/client";
import * as bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("Starting database seeding...");

  // 1. Clean existing data (in reverse order of dependencies)
  await prisma.passwordReset.deleteMany({});
  await prisma.session.deleteMany({});
  await prisma.activityLog.deleteMany({});
  await prisma.notification.deleteMany({});
  await prisma.announcement.deleteMany({});
  await prisma.memorizationDetail.deleteMany({});
  await prisma.memorization.deleteMany({});
  await prisma.student.deleteMany({});
  await prisma.class.deleteMany({});
  await prisma.room.deleteMany({});
  await prisma.parent.deleteMany({});
  await prisma.teacher.deleteMany({});
  await prisma.user.deleteMany({});
  await prisma.role.deleteMany({});

  console.log("Cleaned existing data.");

  // 2. Create Roles
  const adminRole = await prisma.role.create({
    data: { id: 1, name: "ADMIN", description: "Administrator dengan akses penuh ke sistem" },
  });
  const ustadzRole = await prisma.role.create({
    data: { id: 2, name: "USTADZ", description: "Guru Tahfidz pembimbing setoran hafalan siswa" },
  });
  const parentRole = await prisma.role.create({
    data: { id: 3, name: "PARENT", description: "Orang tua / Wali murid pemantau perkembangan" },
  });

  console.log("Created roles.");

  // Hash password
  const hashedPassword = await bcrypt.hash("password123", 10);

  // 3. Create Admin User
  const adminUser = await prisma.user.create({
    data: {
      email: "admin@subulussalam.ac.id",
      password: hashedPassword,
      name: "Super Admin",
      roleId: adminRole.id,
      isActive: true,
    },
  });

  console.log("Created admin user.");

  // 4. Create Teachers (Ustadz)
  const ustadz1User = await prisma.user.create({
    data: {
      email: "ahmad.fauzi@subulussalam.ac.id",
      password: hashedPassword,
      name: "Ustadz Ahmad Fauzi, S.Pd.I",
      roleId: ustadzRole.id,
      isActive: true,
    },
  });

  const teacher1 = await prisma.teacher.create({
    data: {
      userId: ustadz1User.id,
      nip: "198501012010121001",
      fullName: "Ustadz Ahmad Fauzi, S.Pd.I",
      gender: "Laki-laki",
      phone: "081234567891",
      address: "Jl. Kyai Mojo No. 45, Kartasura, Sukoharjo",
    },
  });

  const ustadz2User = await prisma.user.create({
    data: {
      email: "yusuf.mansur@subulussalam.ac.id",
      password: hashedPassword,
      name: "Ustadz Muhammad Yusuf, Lc",
      roleId: ustadzRole.id,
      isActive: true,
    },
  });

  const teacher2 = await prisma.teacher.create({
    data: {
      userId: ustadz2User.id,
      nip: "198803152015041002",
      fullName: "Ustadz Muhammad Yusuf, Lc",
      gender: "Laki-laki",
      phone: "081298765433",
      address: "Kompleks Pondok Subulussalam, Gatak, Sukoharjo",
    },
  });

  console.log("Created teachers.");

  // 5. Create Parents
  const parent1User = await prisma.user.create({
    data: {
      email: "slamet.riyadi@gmail.com",
      password: hashedPassword,
      name: "H. Slamet Riyadi",
      roleId: parentRole.id,
      isActive: true,
    },
  });

  const parent1 = await prisma.parent.create({
    data: {
      userId: parent1User.id,
      fatherName: "H. Slamet Riyadi",
      motherName: "Hj. Aminah",
      phone: "081234567890",
      address: "Solo Baru, Sektor II, Sukoharjo",
    },
  });

  const parent2User = await prisma.user.create({
    data: {
      email: "bambang.h@gmail.com",
      password: hashedPassword,
      name: "Ir. Bambang Hermawan",
      roleId: parentRole.id,
      isActive: true,
    },
  });

  const parent2 = await prisma.parent.create({
    data: {
      userId: parent2User.id,
      fatherName: "Ir. Bambang Hermawan",
      motherName: "dr. Fatimah",
      phone: "081298765432",
      address: "Jl. Slamet Riyadi No. 120, Surakarta",
    },
  });

  console.log("Created parents.");

  // 6. Create Rooms
  const room1 = await prisma.room.create({
    data: { name: "Halaqah Abu Bakar A-1", description: "Lantai 1 Masjid Subulussalam Sayap Kanan" },
  });
  const room2 = await prisma.room.create({
    data: { name: "Halaqah Abu Bakar A-2", description: "Lantai 1 Masjid Subulussalam Sayap Kiri" },
  });
  const room3 = await prisma.room.create({
    data: { name: "Halaqah Umar B-1", description: "Lantai 2 Masjid Subulussalam Sayap Kanan" },
  });

  console.log("Created rooms.");

  // 7. Create Classes
  const class1 = await prisma.class.create({
    data: {
      name: "Kelas VII-A (Ula)",
      roomId: room1.id,
      teacherId: teacher1.id,
      capacity: 25,
    },
  });

  const class2 = await prisma.class.create({
    data: {
      name: "Kelas VII-B (Ula)",
      roomId: room2.id,
      teacherId: teacher2.id,
      capacity: 25,
    },
  });

  console.log("Created classes.");

  // 8. Create Students
  const student1 = await prisma.student.create({
    data: {
      nis: "10001",
      fullName: "Farhan Al-Fatih",
      gender: "Laki-laki",
      birthPlace: "Surakarta",
      birthDate: new Date("2012-05-12"),
      address: "Solo Baru, Sektor II, Sukoharjo",
      status: "active",
      teacherId: teacher1.id,
      classId: class1.id,
      parentId: parent1.id,
    },
  });

  const student2 = await prisma.student.create({
    data: {
      nis: "10002",
      fullName: "Zahra Salsabila",
      gender: "Perempuan",
      birthPlace: "Karanganyar",
      birthDate: new Date("2012-08-20"),
      address: "Solo Baru, Sektor II, Sukoharjo",
      status: "active",
      teacherId: teacher1.id,
      classId: class1.id,
      parentId: parent1.id, // linked to parent1 as sibling
    },
  });

  const student3 = await prisma.student.create({
    data: {
      nis: "10003",
      fullName: "Muhammad Zaki",
      gender: "Laki-laki",
      birthPlace: "Yogyakarta",
      birthDate: new Date("2012-02-14"),
      address: "Jl. Adisucipto No. 56, Surakarta",
      status: "active",
      teacherId: teacher2.id,
      classId: class2.id,
      parentId: parent2.id,
    },
  });

  console.log("Created students.");

  // 9. Create Memorizations & Details (Ziyadah, Murajaah, Qira'ah)
  const today = new Date();
  const yesterday = new Date(today.getTime() - 24 * 60 * 60 * 1000);
  const twoDaysAgo = new Date(today.getTime() - 2 * 24 * 60 * 60 * 1000);

  // Student 1 (Farhan) memorizations
  const m1 = await prisma.memorization.create({
    data: {
      studentId: student1.id,
      teacherId: teacher1.id,
      type: MemorizationType.ZIYADAH,
      date: twoDaysAgo,
      status: MemorizationStatus.PASSED,
      notes: "Sangat lancar, makhraj dan tajwid terjaga.",
    },
  });
  await prisma.memorizationDetail.create({
    data: {
      memorizationId: m1.id,
      surah: "An-Naba'",
      surahNumber: 78,
      startVerse: 1,
      endVerse: 15,
    },
  });

  const m2 = await prisma.memorization.create({
    data: {
      studentId: student1.id,
      teacherId: teacher1.id,
      type: MemorizationType.MURAJAAH,
      date: yesterday,
      status: MemorizationStatus.PASSED,
      notes: "Meningkatkan kelancaran.",
    },
  });
  await prisma.memorizationDetail.create({
    data: {
      memorizationId: m2.id,
      surah: "An-Naba'",
      surahNumber: 78,
      startVerse: 1,
      endVerse: 15,
    },
  });

  const m3 = await prisma.memorization.create({
    data: {
      studentId: student1.id,
      teacherId: teacher1.id,
      type: MemorizationType.QIRAAH,
      date: today,
      status: MemorizationStatus.PASSED,
      notes: "Kelancaran sangat baik, perlu hati-hati di ayat 8.",
    },
  });
  await prisma.memorizationDetail.create({
    data: {
      memorizationId: m3.id,
      surah: "An-Nazi'at",
      surahNumber: 79,
      startVerse: 1,
      endVerse: 10,
      score: 88,
      grade: "Jayyid Jiddan",
    },
  });

  // Student 2 (Zahra) memorizations
  const m4 = await prisma.memorization.create({
    data: {
      studentId: student2.id,
      teacherId: teacher1.id,
      type: MemorizationType.ZIYADAH,
      date: yesterday,
      status: MemorizationStatus.PASSED,
      notes: "Mumtaz! Lancar sekali.",
    },
  });
  await prisma.memorizationDetail.create({
    data: {
      memorizationId: m4.id,
      surah: "An-Naba'",
      surahNumber: 78,
      startVerse: 1,
      endVerse: 20,
    },
  });

  const m5 = await prisma.memorization.create({
    data: {
      studentId: student2.id,
      teacherId: teacher1.id,
      type: MemorizationType.QIRAAH,
      date: today,
      status: MemorizationStatus.PASSED,
      notes: "Tajwid sempurna, makhraj mantap.",
    },
  });
  await prisma.memorizationDetail.create({
    data: {
      memorizationId: m5.id,
      surah: "An-Naba'",
      surahNumber: 78,
      startVerse: 1,
      endVerse: 20,
      score: 95,
      grade: "Mumtaz",
    },
  });

  // Student 3 (Zaki) memorizations
  const m6 = await prisma.memorization.create({
    data: {
      studentId: student3.id,
      teacherId: teacher2.id,
      type: MemorizationType.ZIYADAH,
      date: yesterday,
      status: MemorizationStatus.NOT_PASSED,
      notes: "Banyak salah di makhraj huruf hijaiyah, perlu diulang besok.",
    },
  });
  await prisma.memorizationDetail.create({
    data: {
      memorizationId: m6.id,
      surah: "An-Naba'",
      surahNumber: 78,
      startVerse: 1,
      endVerse: 10,
    },
  });

  const m7 = await prisma.memorization.create({
    data: {
      studentId: student3.id,
      teacherId: teacher2.id,
      type: MemorizationType.QIRAAH,
      date: today,
      status: MemorizationStatus.PASSED,
      notes: "Ada perbaikan dibanding kemarin.",
    },
  });
  await prisma.memorizationDetail.create({
    data: {
      memorizationId: m7.id,
      surah: "An-Naba'",
      surahNumber: 78,
      startVerse: 1,
      endVerse: 10,
      score: 72,
      grade: "Jayyid",
    },
  });

  console.log("Created memorization history.");

  // 10. Announcements
  await prisma.announcement.create({
    data: {
      title: "Pembukaan Halaqah Semester Ganjil 2026/2027",
      content: "Diberitahukan kepada seluruh ustadz dan orang tua santri bahwa kegiatan halaqah tahfidz semester ganjil akan dimulai secara resmi pada hari Senin besok. Mohon mempersiapkan diri.",
      publishDate: today,
      createdBy: adminUser.id,
    },
  });

  await prisma.announcement.create({
    data: {
      title: "Ujian Tasmi' Kubro Gelombang Pertama",
      content: "Ujian Tasmi' 5 Juz sekali duduk akan diadakan di pertengahan bulan depan. Pendaftaran dapat diajukan oleh Ustadz pembimbing masing-masing mulai minggu depan.",
      publishDate: new Date(today.getTime() + 5 * 24 * 60 * 60 * 1000), // 5 days from now
      createdBy: adminUser.id,
    },
  });

  console.log("Created announcements.");

  // 11. Notifications
  await prisma.notification.create({
    data: {
      userId: parent1User.id,
      title: "Setoran Ziyadah Baru: Farhan Al-Fatih",
      message: "Farhan Al-Fatih telah menyetorkan Ziyadah Surah An-Naba' ayat 1-15 pada tanggal " + yesterday.toLocaleDateString(),
      type: "assessment",
      isRead: false,
      data: JSON.stringify({ studentId: student1.id, memorizationId: m1.id }),
    },
  });

  await prisma.notification.create({
    data: {
      userId: parent1User.id,
      title: "Setoran Qira'ah Baru: Farhan Al-Fatih",
      message: "Farhan Al-Fatih mendapatkan nilai 88 (Jayyid Jiddan) untuk Qira'ah Surah An-Nazi'at ayat 1-10",
      type: "assessment",
      isRead: false,
      data: JSON.stringify({ studentId: student1.id, memorizationId: m3.id }),
    },
  });

  await prisma.notification.create({
    data: {
      userId: parent2User.id,
      title: "Pemberitahuan: Setoran Belum Lulus",
      message: "Setoran Muhammad Zaki untuk Surah An-Naba' ayat 1-10 belum lulus. Ustadz meminta untuk mengulangi setoran.",
      type: "warning",
      isRead: false,
      data: JSON.stringify({ studentId: student3.id, memorizationId: m6.id }),
    },
  });

  console.log("Created notifications.");

  // 12. Activity Logs
  await prisma.activityLog.create({
    data: {
      userId: adminUser.id,
      action: "SEED",
      entity: "DATABASE",
      details: "Initial database seed completed successfully.",
    },
  });

  console.log("Database seeding completed successfully!");
}

main()
  .catch((e) => {
    console.error("Error during seeding:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
