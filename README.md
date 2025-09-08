# Token Feedback Hub

Your community's voice, amplified and actionable.

## Overview

Token Feedback Hub is a Base Mini App that allows communities to submit, organize, and prioritize feedback directly within their Farcaster client, fostering a more engaged and productive feedback loop.

## Features

- **Structured Feedback Submission**: Guided forms that prompt users for specific details about their feedback
- **Centralized Feedback Hub**: Browse and filter all submitted feedback in one place
- **Community Voting & Upvoting**: Users can upvote feedback to help prioritize the most important ideas

## Tech Stack

- **Framework**: Next.js 15 with App Router
- **Blockchain**: Base (via OnchainKit)
- **Styling**: Tailwind CSS
- **TypeScript**: Full type safety
- **Mini App**: Farcaster Frame integration

## Getting Started

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Set up environment variables**:
   Copy `.env.local` and add your API keys:
   ```bash
   NEXT_PUBLIC_ONCHAINKIT_API_KEY=your_api_key
   ```

3. **Run the development server**:
   ```bash
   npm run dev
   ```

4. **Open your browser**:
   Navigate to [http://localhost:3000](http://localhost:3000)

## Project Structure

```
├── app/                    # Next.js App Router
│   ├── layout.tsx         # Root layout with providers
│   ├── page.tsx           # Main page component
│   ├── providers.tsx      # MiniKitProvider setup
│   └── globals.css        # Global styles
├── components/            # Reusable components
│   ├── FrameHeader.tsx    # App header with wallet connection
│   ├── FeedbackForm.tsx   # Feedback submission form
│   ├── FeedbackList.tsx   # List of feedback items
│   └── FeedbackListItem.tsx # Individual feedback item
├── lib/                   # Utilities and types
│   ├── types.ts          # TypeScript interfaces
│   ├── utils.ts          # Utility functions
│   └── mock-data.ts      # Mock data for development
└── public/               # Static assets
```

## Data Model

### Feedback
- `feedbackId`: Unique identifier
- `userId`: User who submitted the feedback
- `title`: Brief title for the feedback
- `description`: Detailed description
- `proposedSolution`: Suggested solution
- `impact`: Expected impact
- `upvotes`: Number of upvotes
- `createdAt`: Creation timestamp

### User
- `userId`: Unique identifier
- `farcasterId`: Farcaster user ID
- `displayName`: User's display name
- `avatarUrl`: Profile picture URL

### Vote
- `voteId`: Unique identifier
- `feedbackId`: Associated feedback
- `userId`: User who voted
- `createdAt`: Vote timestamp

## Design System

The app uses a cohesive design system with:

- **Colors**: Primary blue, accent green, neutral backgrounds
- **Typography**: Clean, readable fonts with proper hierarchy
- **Components**: Reusable UI components with consistent styling
- **Layout**: Mobile-first responsive design
- **Motion**: Smooth transitions and hover effects

## Development

### Adding New Features

1. Create components in the `components/` directory
2. Add types to `lib/types.ts`
3. Update the data model as needed
4. Test thoroughly before deployment

### Styling Guidelines

- Use Tailwind CSS classes
- Follow the design system tokens
- Ensure mobile-first responsive design
- Use the glass-card effect for containers

## Deployment

This app is designed to be deployed as a Base Mini App. Make sure to:

1. Set up proper environment variables
2. Configure your OnchainKit API key
3. Test the frame integration thoroughly
4. Deploy to a platform that supports Next.js 15

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

MIT License - see LICENSE file for details
