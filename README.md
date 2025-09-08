# Token Feedback Hub

**Your community's voice, amplified and actionable.**

A Next.js Base Mini App that allows communities to submit, organize, and prioritize feedback directly within their Farcaster client, fostering a more engaged and productive feedback loop.

## 🚀 Features

### Core Features
- **Structured Feedback Submission**: Guided forms that prompt users for specific details including problem, proposed solution, and impact
- **Centralized Feedback Hub**: Browsable list of all submitted feedback with filtering and search capabilities
- **Community Voting & Upvoting**: Users can upvote feedback entries to collectively prioritize the most impactful ideas

### Technical Features
- **Real-time Updates**: Live feedback updates with optimistic UI
- **Search & Filter**: Full-text search with sorting by date and popularity
- **Responsive Design**: Optimized for mobile and desktop experiences
- **Error Handling**: Comprehensive error handling with user-friendly messages
- **Loading States**: Smooth loading animations and skeleton screens
- **Toast Notifications**: Real-time feedback for user actions

## 🛠 Tech Stack

- **Framework**: Next.js 14 with App Router
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Database**: Supabase (PostgreSQL)
- **Authentication**: Farcaster integration via Neynar API
- **Animations**: Framer Motion
- **Notifications**: React Hot Toast
- **Validation**: Zod
- **Icons**: Lucide React

## 📦 Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/vistara-apps/a183a780-21b4-4051-84b1-3d9ec3cc3e90.git
   cd a183a780-21b4-4051-84b1-3d9ec3cc3e90
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   ```bash
   cp .env.example .env.local
   ```
   
   Fill in the required environment variables:
   ```env
   # Supabase
   NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
   SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key
   
   # Neynar API (for Farcaster integration)
   NEYNAR_API_KEY=your_neynar_api_key
   
   # Optional: OpenAI (for AI-powered features)
   OPENAI_API_KEY=your_openai_api_key
   ```

4. **Set up the database**
   
   Run the SQL migration file in your Supabase dashboard:
   ```bash
   # Copy the contents of supabase-migration.sql and run it in your Supabase SQL editor
   ```

5. **Run the development server**
   ```bash
   npm run dev
   ```

   Open [http://localhost:3000](http://localhost:3000) to view the app.

## 🗄 Database Schema

The application uses three main tables:

### Users
- `user_id` (UUID, Primary Key)
- `farcaster_id` (VARCHAR, Unique)
- `display_name` (VARCHAR)
- `avatar_url` (TEXT)
- `created_at`, `updated_at` (Timestamps)

### Feedback
- `feedback_id` (UUID, Primary Key)
- `user_id` (UUID, Foreign Key)
- `cast_hash` (VARCHAR, Optional)
- `title` (VARCHAR)
- `description` (TEXT)
- `proposed_solution` (TEXT)
- `impact` (TEXT)
- `upvotes` (INTEGER)
- `created_at`, `updated_at` (Timestamps)

### Votes
- `vote_id` (UUID, Primary Key)
- `feedback_id` (UUID, Foreign Key)
- `user_id` (UUID, Foreign Key)
- `created_at` (Timestamp)
- Unique constraint on (feedback_id, user_id)

## 🔌 API Endpoints

### Feedback
- `GET /api/feedback` - List feedback with pagination and filtering
- `POST /api/feedback` - Create new feedback
- `GET /api/feedback/[id]` - Get specific feedback
- `PUT /api/feedback/[id]` - Update feedback
- `DELETE /api/feedback/[id]` - Delete feedback

### Votes
- `POST /api/votes` - Toggle vote on feedback
- `GET /api/votes` - Get votes for feedback/user

### Users
- `GET /api/users` - List users
- `POST /api/users` - Create/update user
- `GET /api/users/[id]` - Get specific user

## 🎨 Design System

### Colors
- **Primary**: `hsl(210, 100%, 50%)` - Blue
- **Accent**: `hsl(130, 70%, 45%)` - Green
- **Background**: `hsl(210, 35%, 95%)` - Light blue-gray
- **Surface**: `hsl(210, 35%, 100%)` - White

### Typography
- **Display**: `text-xl font-semibold`
- **Body**: `text-sm leading-normal`

### Components
- **FeedbackForm**: Structured form with validation
- **FeedbackList**: Paginated list with search and sorting
- **FeedbackListItem**: Individual feedback display with voting
- **FrameHeader**: App header with branding

## 📁 Project Structure

```
├── app/                     # Next.js App Router
│   ├── api/                # API routes
│   │   ├── feedback/       # Feedback CRUD operations
│   │   ├── votes/          # Voting system
│   │   └── users/          # User management
│   ├── layout.tsx          # Root layout with providers
│   ├── page.tsx            # Main page component
│   ├── providers.tsx       # MiniKitProvider setup
│   └── globals.css         # Global styles
├── components/             # Reusable components
│   ├── FrameHeader.tsx     # App header with branding
│   ├── FeedbackForm.tsx    # Enhanced feedback submission form
│   ├── FeedbackList.tsx    # Advanced list with search/filter
│   └── FeedbackListItem.tsx # Individual feedback display
├── lib/                    # Utilities and configurations
│   ├── database.types.ts   # Database type definitions
│   ├── neynar.ts          # Neynar API client
│   ├── supabase.ts        # Supabase client configuration
│   ├── types.ts           # Application types
│   ├── utils.ts           # Utility functions
│   └── validations.ts     # Zod validation schemas
├── supabase-migration.sql  # Database schema and sample data
└── README.md              # This file
```

## 🚀 Deployment

### Vercel (Recommended)
1. Connect your GitHub repository to Vercel
2. Set up environment variables in Vercel dashboard
3. Deploy automatically on push to main branch

### Manual Deployment
1. Build the application:
   ```bash
   npm run build
   ```
2. Start the production server:
   ```bash
   npm start
   ```

## 🔧 Configuration

### Environment Variables
- `NEXT_PUBLIC_SUPABASE_URL`: Your Supabase project URL
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`: Supabase anonymous key
- `SUPABASE_SERVICE_ROLE_KEY`: Supabase service role key (server-side only)
- `NEYNAR_API_KEY`: Neynar API key for Farcaster integration
- `OPENAI_API_KEY`: OpenAI API key (optional, for AI features)

### Supabase Setup
1. Create a new Supabase project
2. Run the migration SQL file in the SQL editor
3. Set up Row Level Security (RLS) policies as defined in the migration
4. Configure authentication providers if needed

## 📱 Base Mini App Integration

This app is designed to work as a Base Mini App within the Farcaster ecosystem:

1. **Frame Integration**: Uses Farcaster frames for in-app interactions
2. **User Authentication**: Leverages Farcaster user identity
3. **Social Features**: Integrates with Farcaster's social graph
4. **Mobile Optimized**: Responsive design for mobile Farcaster clients

## 🧪 Development

### Adding New Features

1. Create components in the `components/` directory
2. Add types to `lib/types.ts`
3. Create API routes in `app/api/`
4. Update database schema if needed
5. Add validation schemas to `lib/validations.ts`
6. Test thoroughly before deployment

### Styling Guidelines

- Use Tailwind CSS classes
- Follow the design system tokens
- Ensure mobile-first responsive design
- Use the glass-card effect for containers
- Implement smooth animations with Framer Motion

### API Development

- Use Zod for request/response validation
- Implement proper error handling
- Add pagination for list endpoints
- Use TypeScript for type safety
- Follow RESTful conventions

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/amazing-feature`
3. Commit your changes: `git commit -m 'Add amazing feature'`
4. Push to the branch: `git push origin feature/amazing-feature`
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Support

For support, please:
1. Check the [Issues](https://github.com/vistara-apps/a183a780-21b4-4051-84b1-3d9ec3cc3e90/issues) page
2. Create a new issue with detailed information
3. Join our community discussions

## 🙏 Acknowledgments

- Built with [Next.js](https://nextjs.org/)
- Database powered by [Supabase](https://supabase.com/)
- Farcaster integration via [Neynar](https://neynar.com/)
- UI components styled with [Tailwind CSS](https://tailwindcss.com/)
- Icons by [Lucide](https://lucide.dev/)

---

**Token Feedback Hub** - Empowering communities to shape the future through structured, actionable feedback.
