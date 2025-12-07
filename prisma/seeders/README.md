# Database Seeding System

This directory contains modular seeders for generating large, realistic mock datasets.

## Structure

- `patientSeeder.ts` - Generates patient records with realistic demographics
- `vitalsSeeder.ts` - Generates vitals data with realistic medical values
- `reportSeeder.ts` - Generates medical reports with structured data
- `seed.ts` - Main seeding script that orchestrates all seeders

## Usage

### Basic Seeding

```bash
npm run db:seed
```

This will seed with default configuration:
- 200 patients
- 365 days of vitals per patient (~73,000 vitals records)
- 12 reports per patient (2,400 reports)

### Custom Configuration

```bash
# Small dataset (for testing)
npm run db:seed:small

# Medium dataset (default)
npm run db:seed:medium

# Large dataset (for performance testing)
npm run db:seed:large

# Custom configuration
npm run db:seed -- --patients 100 --vitals-days 180 --reports 6
```

### Command Line Options

- `--patients <number>` - Number of patients to create (default: 200)
- `--vitals-days <number>` - Days of vitals data per patient (default: 365)
- `--reports <number>` - Number of reports per patient (default: 12)
- `--skip-rag` - Skip RAG insertion (faster, but reports won't be searchable)

### Examples

```bash
# Seed 500 patients with 2 years of vitals and 24 reports each
npm run db:seed -- --patients 500 --vitals-days 730 --reports 24

# Seed 50 patients quickly (skip RAG)
npm run db:seed -- --patients 50 --skip-rag

# Reset database and reseed
npm run db:reset
```

## Data Characteristics

### Patients
- Realistic names from common first/last name lists
- Random ages (18-88 years)
- Random genders
- Unique patient IDs
- Phone numbers

### Vitals
- Realistic blood pressure values (90-150/60-90)
- Blood sugar levels (fasting: 70-110, postprandial: 100-180)
- Weight with gradual variations
- Heart rate (60-110 bpm)
- Temperature (36-38°C)
- Cholesterol levels (LDL, HDL, Triglycerides)
- 70% daily coverage (not every day has vitals)

### Reports
- 20 different diagnoses
- Structured JSON format
- Symptoms, medications, instructions
- Follow-up dates
- Realistic treatment plans
- Automatically inserted into RAG system

## Performance

Seeding performance depends on:
- Number of patients
- Days of vitals per patient
- Reports per patient
- RAG insertion (can be slow)

Approximate times:
- 50 patients: ~30 seconds
- 200 patients: ~2-3 minutes
- 500 patients: ~8-10 minutes

## Modular Design

Each seeder is independent and can be used separately:

```typescript
import { seedPatients } from './seeders/patientSeeder';
import { seedVitalsForPatient } from './seeders/vitalsSeeder';
import { seedReportsForPatient } from './seeders/reportSeeder';

// Use individually
const patientIds = await seedPatients(prisma, 100);
await seedVitalsForPatient(prisma, patientIds[0], 365);
await seedReportsForPatient(prisma, patientIds[0], 10);
```

## Notes

- All seeders use batch inserts for performance
- Duplicate records are skipped
- RAG insertion is optional (can be slow)
- Data is realistic but randomly generated
- Patient IDs are unique and auto-generated

