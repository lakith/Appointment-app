import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('Starting database seeding...');

  // Hash password for users
  const hashedPassword = await bcrypt.hash('admin123', 10);

  // Create departments
  const dmt = await prisma.department.upsert({
    where: { name: 'Department of Motor Traffic' },
    update: {},
    create: {
      name: 'Department of Motor Traffic',
      description: 'Vehicle registration, driving licenses, and traffic related services',
      address: 'No. 18, Welikada Rd, Rajagiriya',
      phone: '+94-11-2888888',
      email: 'info@dmt.gov.lk',
    },
  });

  const immigration = await prisma.department.upsert({
    where: { name: 'Department of Immigration & Emigration' },
    update: {},
    create: {
      name: 'Department of Immigration & Emigration',
      description: 'Passport services, visa processing, and immigration matters',
      address: 'No. 41, Ananda Rajakaruna Mawatha, Colombo 10',
      phone: '+94-11-2329300',
      email: 'info@immigration.gov.lk',
    },
  });

  const rgd = await prisma.department.upsert({
    where: { name: 'Registrar General Department' },
    update: {},
    create: {
      name: 'Registrar General Department',
      description: 'Birth certificates, death certificates, and civil registration',
      address: 'No. 1, Kew Road, Colombo 02',
      phone: '+94-11-2693811',
      email: 'info@rgd.gov.lk',
    },
  });

  const dnr = await prisma.department.upsert({
    where: { name: 'Department of National Registration' },
    update: {},
    create: {
      name: 'Department of National Registration',
      description: 'National Identity Cards and population registration',
      address: 'No. 358, Colombo Road, Boralesgamuwa',
      phone: '+94-11-2508080',
      email: 'info@dnr.gov.lk',
    },
  });

  console.log('Departments created successfully');

  // Create admin user
  const admin = await prisma.user.upsert({
    where: { email: 'admin@gov.lk' },
    update: {},
    create: {
      email: 'admin@gov.lk',
      password: hashedPassword,
      firstName: 'System',
      lastName: 'Administrator',
      role: 'ADMIN',
    },
  });

  // Create officer users
  const officer1 = await prisma.user.upsert({
    where: { email: 'officer1@dmt.gov.lk' },
    update: {},
    create: {
      email: 'officer1@dmt.gov.lk',
      password: hashedPassword,
      firstName: 'Pradeep',
      lastName: 'Silva',
      phone: '+94771234567',
      role: 'OFFICER',
    },
  });

  const officer2 = await prisma.user.upsert({
    where: { email: 'officer2@immigration.gov.lk' },
    update: {},
    create: {
      email: 'officer2@immigration.gov.lk',
      password: hashedPassword,
      firstName: 'Kumari',
      lastName: 'Fernando',
      phone: '+94771234568',
      role: 'OFFICER',
    },
  });

  console.log('Users created successfully');

  // Assign officers to departments
  await prisma.officerDepartment.upsert({
    where: {
      userId_departmentId: {
        userId: officer1.id,
        departmentId: dmt.id,
      },
    },
    update: {},
    create: {
      userId: officer1.id,
      departmentId: dmt.id,
    },
  });

  await prisma.officerDepartment.upsert({
    where: {
      userId_departmentId: {
        userId: officer2.id,
        departmentId: immigration.id,
      },
    },
    update: {},
    create: {
      userId: officer2.id,
      departmentId: immigration.id,
    },
  });

  console.log('Officer departments assigned successfully');

  // Create services
  const services = [
    {
      name: 'Driving License (New)',
      description: 'Application for new driving license',
      departmentId: dmt.id,
      duration: 60,
      requirements: JSON.stringify(['Medical Certificate', 'Vision Test Report', 'NIC Copy', 'Passport Photos']),
      fee: 2500.00,
    },
    {
      name: 'Driving License (Renewal)',
      description: 'Renewal of existing driving license',
      departmentId: dmt.id,
      duration: 30,
      requirements: JSON.stringify(['Old License', 'Medical Certificate', 'NIC Copy', 'Passport Photos']),
      fee: 1500.00,
    },
    {
      name: 'Vehicle Registration',
      description: 'Registration of new vehicle',
      departmentId: dmt.id,
      duration: 45,
      requirements: JSON.stringify(['Invoice/Insurance', 'Technical Inspection Report', 'NIC Copy', 'Agent Letter']),
      fee: 5000.00,
    },
    {
      name: 'Passport (New)',
      description: 'Application for new passport',
      departmentId: immigration.id,
      duration: 90,
      requirements: JSON.stringify(['Birth Certificate', 'NIC Copy', 'Passport Photos', 'Application Form']),
      fee: 3500.00,
    },
    {
      name: 'Passport (Renewal)',
      description: 'Renewal of existing passport',
      departmentId: immigration.id,
      duration: 60,
      requirements: JSON.stringify(['Old Passport', 'NIC Copy', 'Passport Photos', 'Application Form']),
      fee: 3000.00,
    },
    {
      name: 'Birth Certificate',
      description: 'Issuance of birth certificate',
      departmentId: rgd.id,
      duration: 30,
      requirements: JSON.stringify(['Application Form', 'Hospital Birth Report', 'Parents NIC Copies']),
      fee: 500.00,
    },
    {
      name: 'NIC (New)',
      description: 'Application for new National Identity Card',
      departmentId: dnr.id,
      duration: 45,
      requirements: JSON.stringify(['Birth Certificate', 'Passport Photos', 'Application Form']),
      fee: 1000.00,
    },
    {
      name: 'NIC (Replacement)',
      description: 'Replacement of lost/damaged NIC',
      departmentId: dnr.id,
      duration: 30,
      requirements: JSON.stringify(['Police Report', 'Passport Photos', 'Application Form', 'Affidavit']),
      fee: 1500.00,
    },
  ];

  for (const service of services) {
    await prisma.service.upsert({
      where: { 
        name_departmentId: {
          name: service.name,
          departmentId: service.departmentId,
        },
      },
      update: {},
      create: service,
    });
  }

  console.log('Services created successfully');

  // Create system configuration
  const configs = [
    { key: 'appointment_advance_days', value: '30' },
    { key: 'working_hours_start', value: '08:00' },
    { key: 'working_hours_end', value: '16:30' },
    { key: 'lunch_break_start', value: '12:00' },
    { key: 'lunch_break_end', value: '13:00' },
    { key: 'weekend_working', value: 'false' },
    { key: 'max_file_size_mb', value: '10' },
    { key: 'allowed_file_types', value: 'pdf,jpg,jpeg,png,doc,docx' },
  ];

  for (const config of configs) {
    await prisma.systemConfig.upsert({
      where: { key: config.key },
      update: { value: config.value },
      create: config,
    });
  }

  console.log('System configuration created successfully');
  console.log('Database seeding completed!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
