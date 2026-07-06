require('dotenv/config');
const { PrismaClient, UserRole, ShiftType, TaskStatus } = require('@prisma/client');
const { PrismaPg } = require('@prisma/adapter-pg');
const bcrypt = require('bcryptjs');

if (!process.env.DATABASE_URL) {
  throw new Error('DATABASE_URL is required');
}

const prisma = new PrismaClient({
  adapter: new PrismaPg({
    connectionString: process.env.DATABASE_URL,
  }),
});

async function upsertUser(user) {
  const passwordHash = await bcrypt.hash(user.password, 12);

  return prisma.user.upsert({
    where: { email: user.email },
    update: {
      firstName: user.firstName,
      lastName: user.lastName,
      role: user.role,
      status: 'ACTIVE',
      phone: user.phone,
      staffRole: user.staffRole,
      department: user.department,
      weeklyHours: user.weeklyHours ?? 40,
      specialty: user.specialty,
      city: user.city,
      cin: user.cin,
      passwordHash,
    },
    create: {
      email: user.email,
      passwordHash,
      firstName: user.firstName,
      lastName: user.lastName,
      role: user.role,
      phone: user.phone,
      staffRole: user.staffRole,
      department: user.department,
      weeklyHours: user.weeklyHours ?? 40,
      specialty: user.specialty,
      city: user.city,
      cin: user.cin,
    },
  });
}

function startOfWeek(date) {
  const copy = new Date(date);
  const day = copy.getDay() || 7;
  copy.setHours(0, 0, 0, 0);
  copy.setDate(copy.getDate() - day + 1);
  return copy;
}

function atDay(base, offset, hour) {
  const date = new Date(base);
  date.setDate(base.getDate() + offset);
  date.setHours(hour, 0, 0, 0);
  return date;
}

async function main() {
  const adminPassword = process.env.DEMO_ADMIN_PASSWORD;
  const memberPassword = process.env.DEMO_MEMBER_PASSWORD;

  if (!adminPassword || !memberPassword) {
    throw new Error(
      'DEMO_ADMIN_PASSWORD and DEMO_MEMBER_PASSWORD are required for seeding',
    );
  }
  const admin = await upsertUser({
    email: 'admin@lm6e.ma',
    password: adminPassword,
    firstName: 'Admin',
    lastName: 'Medical',
    role: UserRole.ADMIN,
  });

  const member = await upsertUser({
    email: 'user@medcare.com',
    password: memberPassword,
    firstName: 'Yasmine',
    lastName: 'Bennani',
    role: UserRole.MEMBER,
    staffRole: 'Infirmière',
    department: 'Infirmerie',
    phone: '+212600000001',
    specialty: 'Soins généraux',
    city: 'Casablanca',
    cin: 'DEMO001',
  });

  const doctor = await upsertUser({
    email: 'doctor@medcare.com',
    password: memberPassword,
    firstName: 'Omar',
    lastName: 'Alami',
    role: UserRole.MEMBER,
    staffRole: 'Médecin',
    department: 'Urgences',
    phone: '+212600000002',
    specialty: 'Médecine générale',
    city: 'Casablanca',
    cin: 'DEMO002',
  });

  const nurse = await upsertUser({
    email: 'nurse@medcare.com',
    password: memberPassword,
    firstName: 'Salma',
    lastName: 'Idrissi',
    role: UserRole.MEMBER,
    staffRole: 'Infirmière',
    department: 'Pharmacie',
    phone: '+212600000003',
    specialty: 'Gestion de stock',
    city: 'Rabat',
    cin: 'DEMO003',
  });

  const medications = [
    {
      name: 'Paracetamol 500mg',
      reference: 'DEMO-PARA-500',
      category: 'Analgesic',
      unit: 'box',
      quantity: 24,
      reste: 24,
      minQuantity: 10,
      location: 'Pharmacy A',
    },
    {
      name: 'Gants médicaux',
      reference: 'DEMO-GLOVES-M',
      category: 'Consommable',
      unit: 'boîte',
      quantity: 8,
      reste: 8,
      minQuantity: 12,
      location: 'Réserve B',
    },
    {
      name: 'Solution antiseptique',
      reference: 'DEMO-ANTISEPTIC',
      category: 'Désinfection',
      unit: 'flacon',
      quantity: 18,
      reste: 18,
      minQuantity: 6,
      location: 'Infirmerie',
    },
  ];

  for (const medication of medications) {
    await prisma.medication.upsert({
      where: { reference: medication.reference },
      update: medication,
      create: medication,
    });
  }

  await prisma.task.upsert({
    where: { id: 'demo-check-stock' },
    update: {},
    create: {
      id: 'demo-check-stock',
      title: 'Check emergency stock',
      description: 'Verify minimum quantities for the emergency shelf.',
      status: TaskStatus.TODO,
      createdById: admin.id,
      assignedToId: member.id,
    },
  });

  await prisma.task.upsert({
    where: { id: 'demo-prepare-report' },
    update: {},
    create: {
      id: 'demo-prepare-report',
      title: 'Préparer le rapport de stock hebdomadaire',
      description: 'Exporter les mouvements récents et signaler les ruptures.',
      status: TaskStatus.IN_PROGRESS,
      createdById: admin.id,
      assignedToId: nurse.id,
      dueDate: atDay(new Date(), 2, 17),
    },
  });

  const week = startOfWeek(new Date());
  const shiftSeeds = [
    ['demo-shift-member-mon', member.id, ShiftType.MORNING, 0, 7, 15],
    ['demo-shift-member-wed', member.id, ShiftType.EVENING, 2, 15, 23],
    ['demo-shift-doctor-tue', doctor.id, ShiftType.MORNING, 1, 7, 15],
    ['demo-shift-doctor-thu', doctor.id, ShiftType.NIGHT, 3, 23, 31],
    ['demo-shift-nurse-fri', nurse.id, ShiftType.EVENING, 4, 15, 23],
  ];

  for (const [id, memberId, type, offset, startHour, endHour] of shiftSeeds) {
    await prisma.shift.upsert({
      where: { id },
      update: {
        memberId,
        type,
        startsAt: atDay(week, offset, startHour),
        endsAt: atDay(week, offset, endHour),
      },
      create: {
        id,
        memberId,
        type,
        startsAt: atDay(week, offset, startHour),
        endsAt: atDay(week, offset, endHour),
        note: 'Shift de démonstration beta',
      },
    });
  }

  await prisma.chatMessage.upsert({
    where: { id: 'demo-chat-welcome' },
    update: {},
    create: {
      id: 'demo-chat-welcome',
      body: 'Bienvenue dans le canal équipe médicale. Les nouveaux messages sont enregistrés dans PostgreSQL.',
      room: 'general',
      senderId: admin.id,
    },
  });

  await prisma.medicalEvent.upsert({
    where: { id: 'demo-event-health-day' },
    update: {},
    create: {
      id: 'demo-event-health-day',
      title: 'Journée sensibilisation premiers secours',
      type: 'Journée Santé',
      category: 'Formation',
      description: 'Session courte pour les gestes de premiers secours.',
      date: atDay(new Date(), 7, 10),
      location: 'Salle médicale',
      organizer: 'Équipe médicale',
      targetAudience: 'Étudiants et staff',
      status: 'A venir',
      priority: 'Normale',
      activities: JSON.stringify(['Présentation', 'Atelier pratique']),
      color: '#ec008c',
    },
  });
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
