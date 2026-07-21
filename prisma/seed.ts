import { PrismaClient, MemorizationType, MemorizationStatus } from "@prisma/client";
import * as bcrypt from "bcryptjs";

const prisma = new PrismaClient();

const FIRST_NAMES = [
  "Ahmad", "Muhammad", "Ali", "Hasan", "Husain", "Abdurrahman", "Abdullah", "Umar", "Usman", "Abu Bakar",
  "Zaid", "Sa'ad", "Sa'id", "Talhah", "Zubair", "Bilal", "Hamzah", "Salman", "Khalid", "Amru",
  "Farhan", "Yusuf", "Ibrahim", "Ismail", "Ishaq", "Ya'qub", "Musa", "Harun", "Dawood", "Sulaiman",
  "Fatimah", "Aisyah", "Khadijah", "Zainab", "Ruqayyah", "Ummu Kulsum", "Safiyyah", "Hafsah", "Saudah", "Juwayriyah"
];

const LAST_NAMES = [
  "Al-Fatih", "Pratama", "Saputra", "Hidayat", "Kurniawan", "Sholeh", "Rabbani", "Mubarak", "Ramadhan", "Syahputra",
  "Ghazali", "Wibowo", "Setiawan", "Utomo", "Nugroho", "Rahman", "Fauzi", "Assidiq", "Muttaqin", "Firmansyah",
  "Al-Majid", "Akbar", "Sajid", "Luthfi", "Zaki", "Hafiz", "Karim", "Habibi", "Rosyid", "Munir"
];

const PLACES = ["Surakarta", "Sukoharjo", "Karanganyar", "Boyolali", "Sragen", "Klaten", "Wonogiri", "Yogyakarta", "Semarang", "Jakarta"];

const JUZ_30_SURAHS = [
  { name: "An-Naba'", number: 78, verses: 40 },
  { name: "An-Nazi'at", number: 79, verses: 46 },
  { name: "Abasa", number: 80, verses: 42 },
  { name: "At-Takwir", number: 81, verses: 29 },
  { name: "Al-Infitar", number: 82, verses: 19 },
  { name: "Al-Mutaffifin", number: 83, verses: 36 },
  { name: "Al-Inshiqaq", number: 84, verses: 25 },
  { name: "Al-Buruj", number: 85, verses: 22 },
  { name: "At-Tariq", number: 86, verses: 17 },
  { name: "Al-A'la", number: 87, verses: 19 },
  { name: "Al-Ghashiyah", number: 88, verses: 26 },
  { name: "Al-Fajr", number: 89, verses: 30 },
  { name: "Al-Balad", number: 90, verses: 20 },
  { name: "Ash-Shams", number: 91, verses: 15 },
  { name: "Al-Layl", number: 92, verses: 21 },
  { name: "Ad-Duha", number: 93, verses: 11 },
  { name: "Al-Inshirah", number: 94, verses: 8 },
  { name: "At-Tin", number: 95, verses: 8 },
  { name: "Al-'Alaq", number: 96, verses: 19 },
  { name: "Al-Qadr", number: 97, verses: 5 },
  { name: "Al-Bayyinah", number: 98, verses: 8 },
  { name: "Az-Zalzalah", number: 99, verses: 8 },
  { name: "Al-'Adiyat", number: 100, verses: 11 },
  { name: "Al-Qari'ah", number: 101, verses: 11 },
  { name: "At-Takathur", number: 102, verses: 8 },
  { name: "Al-'Asr", number: 103, verses: 3 },
  { name: "Al-Humazah", number: 104, verses: 9 },
  { name: "Al-Fil", number: 105, verses: 5 },
  { name: "Quraysh", number: 106, verses: 4 },
  { name: "Al-Ma'un", number: 107, verses: 7 },
  { name: "Al-Kauthar", number: 108, verses: 3 },
  { name: "Al-Kafirun", number: 109, verses: 6 },
  { name: "An-Nasr", number: 110, verses: 3 },
  { name: "Al-Masad", number: 111, verses: 5 },
  { name: "Al-Ikhlas", number: 112, verses: 4 },
  { name: "Al-Falaq", number: 113, verses: 5 },
  { name: "An-Nas", number: 114, verses: 6 }
];

function calculateGrade(score: number): string {
  if (score >= 90 && score <= 100) return "Mumtaz";
  if (score >= 80 && score < 90) return "Jayyid Jiddan";
  if (score >= 70 && score < 80) return "Jayyid";
  if (score >= 60 && score < 70) return "Maqbul";
  return "Dhaif";
}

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

  // 4. Create 3 Teachers (Ustadz)
  const ustadzData = [
    {
      email: "ahmad.fauzi@subulussalam.ac.id",
      name: "Ustadz Ahmad Fauzi, S.Pd.I",
      nip: "198501012010121001",
      gender: "Laki-laki",
      phone: "081234567891",
      address: "Jl. Kyai Mojo No. 45, Kartasura, Sukoharjo",
    },
    {
      email: "yusuf.mansur@subulussalam.ac.id",
      name: "Ustadz Muhammad Yusuf, Lc",
      nip: "198803152015041002",
      gender: "Laki-laki",
      phone: "081298765433",
      address: "Kompleks Pondok Subulussalam, Gatak, Sukoharjo",
    },
    {
      email: "hasan.banna@subulussalam.ac.id",
      name: "Ustadz Hasan Al-Banna, M.Pd",
      nip: "199105202018081003",
      gender: "Laki-laki",
      phone: "081345678912",
      address: "Mendungan RT 02/05, Pabelan, Kartasura",
    }
  ];

  const teachers = [];
  for (const t of ustadzData) {
    const user = await prisma.user.create({
      data: {
        email: t.email,
        password: hashedPassword,
        name: t.name,
        roleId: ustadzRole.id,
        isActive: true,
      },
    });

    const teacher = await prisma.teacher.create({
      data: {
        userId: user.id,
        nip: t.nip,
        fullName: t.name,
        gender: t.gender,
        phone: t.phone,
        address: t.address,
      },
    });
    teachers.push(teacher);
  }

  console.log("Created 3 teachers.");

  // 5. Create 20 Parents
  const parents = [];
  for (let i = 1; i <= 20; i++) {
    const name = `Wali Murid ${i}`;
    const user = await prisma.user.create({
      data: {
        email: `parent${i}@gmail.com`,
        password: hashedPassword,
        name: name,
        roleId: parentRole.id,
        isActive: true,
      },
    });

    const parent = await prisma.parent.create({
      data: {
        userId: user.id,
        fatherName: `Bapak Wali ${i}`,
        motherName: `Ibu Wali ${i}`,
        phone: `0812000000${String(i).padStart(2, "0")}`,
        address: `Alamat Rumah Wali No. ${i}, Sukoharjo`,
      },
    });
    parents.push(parent);
  }

  console.log("Created 20 parents.");

  // 6. Create Rooms
  const rooms = [];
  const roomNames = [
    "Halaqah Abu Bakar A-1",
    "Halaqah Abu Bakar A-2",
    "Halaqah Umar B-1"
  ];
  for (let i = 0; i < 3; i++) {
    const rm = await prisma.room.create({
      data: {
        name: roomNames[i],
        description: `Ruangan Halaqah Belajar ${i + 1}`,
      },
    });
    rooms.push(rm);
  }

  console.log("Created 3 rooms.");

  // 7. Create 3 Classes
  const classes = [];
  const classNames = ["Kelas VII-A (Ula)", "Kelas VII-B (Ula)", "Kelas VIII-A (Wustha)"];
  for (let i = 0; i < 3; i++) {
    const cl = await prisma.class.create({
      data: {
        name: classNames[i],
        roomId: rooms[i].id,
        teacherId: teachers[i].id,
        capacity: 40,
      },
    });
    classes.push(cl);
  }

  console.log("Created 3 classes.");

  // 8. Create 100 Students distributed among 3 Ustadz
  console.log("Generating 100 students...");
  const students = [];
  for (let i = 1; i <= 100; i++) {
    const first = FIRST_NAMES[i % FIRST_NAMES.length];
    const last = LAST_NAMES[i % LAST_NAMES.length];
    const suffix = i > FIRST_NAMES.length ? ` ${Math.floor(i / FIRST_NAMES.length)}` : "";
    const fullName = `${first} ${last}${suffix}`;
    const gender = ["Aisyah", "Khadijah", "Zainab", "Ruqayyah", "Ummu Kulsum", "Safiyyah", "Hafsah", "Saudah", "Juwayriyah", "Fatimah"].includes(first) ? "Perempuan" : "Laki-laki";
    const birthPlace = PLACES[i % PLACES.length];
    const birthDate = new Date(2011, i % 12, (i % 28) + 1);
    
    // Distribute among the 3 ustadz (and 3 classes) round-robin
    const teacherIndex = (i - 1) % 3;
    const classIndex = (i - 1) % 3;
    const parentIndex = (i - 1) % 20;

    const student = await prisma.student.create({
      data: {
        nis: String(10000 + i),
        fullName: fullName,
        gender: gender,
        birthPlace: birthPlace,
        birthDate: birthDate,
        address: `Jl. Santri Raya No. ${i}, Jawa Tengah`,
        status: "active",
        teacherId: teachers[teacherIndex].id,
        classId: classes[classIndex].id,
        parentId: parents[parentIndex].id,
      },
    });
    students.push(student);
  }

  console.log("Created 100 students.");

  // 9. Generate random memorization records for students to populate statistics
  console.log("Generating random memorizations for students...");
  const today = new Date();
  const yesterday = new Date(today.getTime() - 24 * 60 * 60 * 1000);
  const twoDaysAgo = new Date(today.getTime() - 2 * 24 * 60 * 60 * 1000);

  // We seed random setoran records for each student
  for (let i = 0; i < students.length; i++) {
    const student = students[i];
    const teacherId = student.teacherId!;

    // Create 1 Ziyadah record (two days ago)
    const surahIdx1 = i % JUZ_30_SURAHS.length;
    const surah1 = JUZ_30_SURAHS[surahIdx1];
    const endV1 = Math.min(10, surah1.verses);

    const mZiyadah = await prisma.memorization.create({
      data: {
        studentId: student.id,
        teacherId: teacherId,
        type: MemorizationType.ZIYADAH,
        date: twoDaysAgo,
        status: MemorizationStatus.PASSED,
        notes: "Makhraj lancar, bacaan baik.",
      },
    });
    await prisma.memorizationDetail.create({
      data: {
        memorizationId: mZiyadah.id,
        surah: surah1.name,
        surahNumber: surah1.number,
        startVerse: 1,
        endVerse: endV1,
      },
    });

    // Create 1 Murajaah record (yesterday)
    const mMurajaah = await prisma.memorization.create({
      data: {
        studentId: student.id,
        teacherId: teacherId,
        type: MemorizationType.MURAJAAH,
        date: yesterday,
        status: MemorizationStatus.PASSED,
        notes: "Pengulangan materi hafalan sebelumnya.",
      },
    });
    await prisma.memorizationDetail.create({
      data: {
        memorizationId: mMurajaah.id,
        surah: surah1.name,
        surahNumber: surah1.number,
        startVerse: 1,
        endVerse: endV1,
      },
    });

    // Create 1 Qira'ah record (today) with score
    const surahIdx2 = (i + 1) % JUZ_30_SURAHS.length;
    const surah2 = JUZ_30_SURAHS[surahIdx2];
    const endV2 = Math.min(5, surah2.verses);
    const scoreVal = 70 + (i % 26); // Score range: 70 - 95
    const gradeVal = calculateGrade(scoreVal);

    const mQiraah = await prisma.memorization.create({
      data: {
        studentId: student.id,
        teacherId: teacherId,
        type: MemorizationType.QIRAAH,
        date: today,
        status: scoreVal >= 60 ? MemorizationStatus.PASSED : MemorizationStatus.NOT_PASSED,
        notes: "Ujian lisan kelancaran juz amma.",
      },
    });
    await prisma.memorizationDetail.create({
      data: {
        memorizationId: mQiraah.id,
        surah: surah2.name,
        surahNumber: surah2.number,
        startVerse: 1,
        endVerse: endV2,
        score: scoreVal,
        grade: gradeVal,
      },
    });
  }

  console.log("Created memorization records.");

  // 10. Create Announcements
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

  // 11. Activity Logs
  await prisma.activityLog.create({
    data: {
      userId: adminUser.id,
      action: "SEED",
      entity: "DATABASE",
      details: "Database seeding with 100 students completed successfully.",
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
