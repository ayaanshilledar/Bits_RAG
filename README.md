# Scribe-Local - LLM-Powered Clinical Reporting System

A Next.js-based clinical reporting system that connects doctors and patients through AI-generated medical summaries, real-time insights, and interactive query capabilities.

## Features

### Doctor Interface
- **Voice/Text Input**: Speak or type freely during consultations
- **AI Report Generation**: Automatically generate structured medical reports from notes
- **Patient Management**: Search and select patients from a list
- **Interactive Queries**: Ask LLM questions about patient history and trends
- **Charts & Analytics**: View patient trends (glucose, blood pressure, heart rate, weight)
- **PDF Export**: Generate printable reports with QR codes and patient IDs

### Patient Interface
- **Secure Login**: Login using phone number + Patient ID
- **Natural Language Queries**: Ask questions about your medical reports in simple language
- **Simplified Explanations**: Get easy-to-understand explanations of medical terms
- **Trend Analytics**: View daily/monthly health trend charts
- **Report Access**: View all your medical reports

## Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Database**: PostgreSQL with Prisma ORM
- **Styling**: Tailwind CSS with custom dark neon theme
- **Animations**: Framer Motion
- **Charts**: Recharts
- **PDF Generation**: jsPDF + QRCode
- **LLM Integration**: LightRAG API (MCP Server)

## Prerequisites

- Node.js 18+ and npm/yarn
- PostgreSQL database
- LightRAG API server running at `http://localhost:9621` (see RAG_API.md)

## Setup Instructions

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment Variables

Create a `.env` file in the root directory:

```env
DATABASE_URL="postgresql://root:root@localhost:5432/patient_intent?schema=public"
NEXT_PUBLIC_RAG_API_URL="http://localhost:9621"
RAG_API_TOKEN=""
JWT_SECRET="your-secret-key-change-in-production"
NEXTAUTH_URL="http://localhost:3000"
```

### 3. Set Up Database

```bash
# Generate Prisma Client
npm run db:generate

# Push schema to database
npm run db:push

# Or run migrations
npm run db:migrate
```

### 4. Start Development Server

```bash
npm run dev
```

The application will be available at `http://localhost:3000`

## Project Structure

```
patient_intent/
├── app/
│   ├── api/              # API routes
│   │   ├── patients/     # Patient CRUD operations
│   │   ├── reports/      # Report generation & PDF
│   │   ├── query/        # LLM query endpoint
│   │   └── vitals/       # Vitals management
│   ├── doctor/           # Doctor portal page
│   ├── patient/          # Patient portal page
│   ├── globals.css       # Global styles
│   ├── layout.tsx        # Root layout
│   └── page.tsx          # Home page
├── components/
│   ├── ChatInterface.tsx # ChatGPT-like chat component
│   ├── PatientCard.tsx   # Patient card component
│   └── ChartCard.tsx     # Chart visualization component
├── lib/
│   ├── prisma.ts         # Prisma client
│   ├── rag-api.ts        # LightRAG API client
│   ├── pdf-generator.ts  # PDF generation utilities
│   └── utils.ts          # Utility functions
├── prisma/
│   └── schema.prisma     # Database schema
└── RAG_API.md           # LightRAG API documentation
```

## Database Schema

### Patient
- Basic patient information (name, phone, age, gender)
- Unique patient ID for identification

### Report
- Structured medical reports
- JSON format for flexible data storage
- Links to patient records

### Vitals
- Blood pressure, sugar levels, weight, temperature
- Heart rate and cholesterol data
- Time-series data for trend analysis

### AnalyticsCache
- Cached chart data for performance
- SVG/PNG representations of charts

## API Integration

The system integrates with LightRAG API (MCP Server) for:
- Document indexing and retrieval
- Natural language queries
- Report generation from unstructured text
- Patient data context retrieval

See `RAG_API.md` for complete API documentation.

## Usage

### For Doctors

1. Navigate to `/doctor`
2. Search and select a patient from the sidebar
3. Use the **Chat** tab to ask questions about the patient
4. Use the **Generate Report** tab to create structured reports from notes
5. Use the **Charts** tab to view patient health trends
6. Download reports as PDF with QR codes

### For Patients

1. Navigate to `/patient`
2. Login with Patient ID and Phone number
3. Ask questions about your health in simple language
4. View your medical reports
5. Check health trend charts

## Development

```bash
# Run development server
npm run dev

# Build for production
npm run build

# Start production server
npm start

# Open Prisma Studio (database GUI)
npm run db:studio
```

## Security Notes

- All sensitive medical data is processed locally via MCP servers
- No external API calls for PHI (Protected Health Information)
- Role-based access control (doctor vs patient)
- Data encrypted at rest and in transit

## Future Enhancements

- Real-time voice-to-structured-report pipeline
- Automatic appointment scheduling
- Predictive analytics (risk detection)
- Personalized wellness suggestions
- Multi-language support

## License

MIT

## Support

For issues or questions, please refer to the RAG_API.md documentation or check the LightRAG server logs.

