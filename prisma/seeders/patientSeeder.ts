import { PrismaClient } from '@prisma/client';

// Generate patient ID (duplicated from utils to avoid circular dependencies)
function generatePatientId(): string {
  const prefix = 'PT';
  const timestamp = Date.now().toString(36).toUpperCase();
  const random = Math.random().toString(36).substring(2, 6).toUpperCase();
  return `${prefix}-${timestamp}-${random}`;
}

const firstNames = [
  'James', 'Mary', 'John', 'Patricia', 'Robert', 'Jennifer', 'Michael', 'Linda',
  'William', 'Elizabeth', 'David', 'Barbara', 'Richard', 'Susan', 'Joseph', 'Jessica',
  'Thomas', 'Sarah', 'Charles', 'Karen', 'Christopher', 'Nancy', 'Daniel', 'Lisa',
  'Matthew', 'Betty', 'Anthony', 'Margaret', 'Mark', 'Sandra', 'Donald', 'Ashley',
  'Steven', 'Kimberly', 'Paul', 'Emily', 'Andrew', 'Donna', 'Joshua', 'Michelle',
  'Kenneth', 'Carol', 'Kevin', 'Amanda', 'Brian', 'Melissa', 'George', 'Deborah',
  'Timothy', 'Stephanie', 'Ronald', 'Rebecca', 'Jason', 'Sharon', 'Edward', 'Laura',
  'Jeffrey', 'Cynthia', 'Ryan', 'Kathleen', 'Jacob', 'Amy', 'Gary', 'Angela',
  'Nicholas', 'Shirley', 'Eric', 'Anna', 'Jonathan', 'Brenda', 'Stephen', 'Pamela',
  'Larry', 'Emma', 'Justin', 'Nicole', 'Scott', 'Helen', 'Brandon', 'Samantha',
  'Benjamin', 'Katherine', 'Samuel', 'Christine', 'Frank', 'Debra', 'Gregory', 'Rachel',
  'Raymond', 'Carolyn', 'Alexander', 'Janet', 'Patrick', 'Virginia', 'Jack', 'Maria',
  'Dennis', 'Heather', 'Jerry', 'Diane', 'Tyler', 'Julie', 'Aaron', 'Joyce',
  'Jose', 'Victoria', 'Henry', 'Kelly', 'Adam', 'Christina', 'Douglas', 'Joan',
  'Nathan', 'Evelyn', 'Zachary', 'Judith', 'Kyle', 'Megan', 'Noah', 'Cheryl',
  'Alan', 'Andrea', 'Juan', 'Hannah', 'Wayne', 'Jacqueline', 'Roy', 'Martha',
  'Ralph', 'Gloria', 'Randy', 'Teresa', 'Eugene', 'Sara', 'Vincent', 'Janice',
  'Russell', 'Marie', 'Louis', 'Julia', 'Philip', 'Grace', 'Bobby', 'Judy',
  'Johnny', 'Theresa', 'Howard', 'Madison', 'Arthur', 'Beverly', 'Kyle', 'Denise',
  'Carlos', 'Marilyn', 'Lawrence', 'Amber', 'Nicholas', 'Danielle', 'Roger', 'Rose',
  'Albert', 'Brittany', 'Benjamin', 'Diana', 'Ralph', 'Abigail', 'Eugene', 'Jane',
  'Russell', 'Lori', 'Louis', 'Olivia', 'Philip', 'Jean', 'Bobby', 'Alice',
  'Johnny', 'Frances', 'Howard', 'Christina', 'Arthur', 'Kathryn', 'Carlos', 'Rachel',
  'Lawrence', 'Catherine', 'Roger', 'Samantha', 'Albert', 'Debra', 'Benjamin', 'Janet',
  'Ralph', 'Carol', 'Eugene', 'Frances', 'Russell', 'Christina', 'Louis', 'Kathryn',
];

const lastNames = [
  'Smith', 'Johnson', 'Williams', 'Brown', 'Jones', 'Garcia', 'Miller', 'Davis',
  'Rodriguez', 'Martinez', 'Hernandez', 'Lopez', 'Wilson', 'Anderson', 'Thomas', 'Taylor',
  'Moore', 'Jackson', 'Martin', 'Lee', 'Thompson', 'White', 'Harris', 'Sanchez',
  'Clark', 'Ramirez', 'Lewis', 'Robinson', 'Walker', 'Young', 'Allen', 'King',
  'Wright', 'Scott', 'Torres', 'Nguyen', 'Hill', 'Flores', 'Green', 'Adams',
  'Nelson', 'Baker', 'Hall', 'Rivera', 'Campbell', 'Mitchell', 'Carter', 'Roberts',
  'Gomez', 'Phillips', 'Evans', 'Turner', 'Diaz', 'Parker', 'Cruz', 'Edwards',
  'Collins', 'Reyes', 'Stewart', 'Morris', 'Morales', 'Murphy', 'Cook', 'Rogers',
  'Gutierrez', 'Ortiz', 'Morgan', 'Cooper', 'Peterson', 'Bailey', 'Reed', 'Kelly',
  'Howard', 'Ramos', 'Kim', 'Cox', 'Ward', 'Richardson', 'Watson', 'Brooks',
  'Chavez', 'Wood', 'James', 'Bennett', 'Gray', 'Mendoza', 'Ruiz', 'Hughes',
  'Price', 'Alvarez', 'Castillo', 'Sanders', 'Patel', 'Myers', 'Long', 'Ross',
  'Foster', 'Jimenez', 'Powell', 'Jenkins', 'Perry', 'Russell', 'Sullivan', 'Bell',
  'Coleman', 'Butler', 'Henderson', 'Barnes', 'Gonzales', 'Fisher', 'Vasquez', 'Simmons',
  'Romero', 'Jordan', 'Patterson', 'Alexander', 'Hamilton', 'Graham', 'Reynolds', 'Griffin',
  'Wallace', 'Moreno', 'West', 'Cole', 'Hayes', 'Bryant', 'Herrera', 'Gibson',
  'Ellis', 'Tran', 'Medina', 'Aguilar', 'Stevens', 'Murray', 'Ford', 'Castro',
  'Marshall', 'Owens', 'Harrison', 'Fernandez', 'Mcdonald', 'Woods', 'Washington', 'Kennedy',
  'Wells', 'Vargas', 'Henry', 'Chen', 'Freeman', 'Webb', 'Tucker', 'Guzman',
  'Burns', 'Crawford', 'Olson', 'Simpson', 'Porter', 'Hunter', 'Gordon', 'Mendez',
  'Silva', 'Shaw', 'Snyder', 'Mason', 'Dixon', 'Munoz', 'Hunt', 'Hicks',
  'Holmes', 'Palmer', 'Wagner', 'Mills', 'Nichols', 'Grant', 'Knight', 'Ferguson',
  'Rose', 'Stone', 'Hawkins', 'Dunn', 'Perkins', 'Hudson', 'Spencer', 'Gardner',
  'Stephens', 'Payne', 'Pierce', 'Berry', 'Matthews', 'Arnold', 'Wagner', 'Willis',
  'Ray', 'Watkins', 'Olson', 'Carroll', 'Duncan', 'Snyder', 'Hart', 'Cunningham',
];

const genders = ['Male', 'Female', 'Other'];
const addresses = [
  '123 Main St', '456 Oak Ave', '789 Pine Rd', '321 Elm St', '654 Maple Dr',
  '987 Cedar Ln', '147 Birch Way', '258 Spruce Ct', '369 Willow Blvd', '741 Ash St',
  '852 Cherry Ave', '963 Poplar Rd', '159 Hickory Ln', '357 Walnut Dr', '468 Chestnut St',
];

export interface PatientSeedData {
  name: string;
  patientId: string;
  phone: string;
  address: string;
  age: number;
  gender: string;
}

export function generateRandomPatient(): PatientSeedData {
  const firstName = firstNames[Math.floor(Math.random() * firstNames.length)];
  const lastName = lastNames[Math.floor(Math.random() * lastNames.length)];
  const name = `${firstName} ${lastName}`;
  const patientId = generatePatientId();
  const phone = `+1${Math.floor(Math.random() * 9000000000) + 1000000000}`;
  const address = `${addresses[Math.floor(Math.random() * addresses.length)]}, City, State ${Math.floor(Math.random() * 90000) + 10000}`;
  const age = Math.floor(Math.random() * 70) + 18; // 18-88 years
  const gender = genders[Math.floor(Math.random() * genders.length)];

  return {
    name,
    patientId,
    phone,
    address,
    age,
    gender,
  };
}

export async function seedPatients(
  prisma: PrismaClient,
  count: number = 100
): Promise<string[]> {
  console.log(`Seeding ${count} patients...`);
  const patientIds: string[] = [];

  for (let i = 0; i < count; i++) {
    const patientData = generateRandomPatient();
    
    try {
      const patient = await prisma.patient.create({
        data: {
          patientId: patientData.patientId,
          name: patientData.name,
          phone: patientData.phone,
          address: patientData.address,
          age: patientData.age,
          gender: patientData.gender,
        },
      });
      patientIds.push(patient.patientId);
      
      if ((i + 1) % 10 === 0) {
        console.log(`  Created ${i + 1}/${count} patients`);
      }
    } catch (error) {
      console.error(`Error creating patient ${i + 1}:`, error);
    }
  }

  console.log(`✓ Seeded ${patientIds.length} patients`);
  return patientIds;
}

