# Token Feedback Hub

Your community's voice, amplified and actionable.

## Overview

Token Feedback Hub is a Base Mini App that allows communities to submit, organize, and prioritize feedback directly within their Farcaster client, fostering a more engaged and productive feedback loop.

## Features

- **Structured Feedback Submission**: Guided forms that prompt users for specific details about their feedback
- **Centralized Feedback Hub**: Browse and filter all submitted feedback in one place
- **Community Voting & Upvoting**: Users can upvote feedback to help prioritize the most important ideas
- **X402 Payment Integration**: Seamless USDC payments on Base using x402 protocol with wagmi wallet client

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
   Copy `.env.local.example` to `.env.local` and add your API keys:
   ```bash
   cp .env.local.example .env.local
   ```
   
   Then edit `.env.local` with your keys:
   ```bash
   NEXT_PUBLIC_ONCHAINKIT_API_KEY=your_onchainkit_api_key
   NEXT_PUBLIC_X402_API_URL=https://api.x402.com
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
│   ├── FeedbackListItem.tsx # Individual feedback item
│   └── PaymentFlow.tsx    # X402 payment integration component
├── lib/                   # Utilities and types
│   ├── types.ts          # TypeScript interfaces
│   ├── utils.ts          # Utility functions
│   ├── mock-data.ts      # Mock data for development
│   └── payments/         # X402 payment integration
│       ├── x402-service.ts # X402 payment service
│       ├── use-x402-payments.ts # React hook for payments
│       └── test-x402-integration.ts # Integration tests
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

## X402 Payment Integration

The app includes a complete X402 payment flow implementation:

### Features
- **USDC Payments on Base**: Native USDC token support on Base network
- **Wagmi Integration**: Uses `useWalletClient` hook for wallet connectivity
- **Transaction Verification**: Automatic payment confirmation and verification
- **Error Handling**: Comprehensive error handling for failed transactions
- **Balance Checking**: Real-time USDC balance display
- **Payment History**: Transaction history tracking
- **Gas Estimation**: Upfront gas fee estimation

### Usage
```typescript
import { useX402Payments } from '@/lib/payments/use-x402-payments';

function PaymentComponent() {
  const { initiatePayment, isProcessing, error } = useX402Payments();
  
  const handlePayment = async () => {
    const result = await initiatePayment({
      amount: '1.50',
      recipient: '0x742d35Cc6634C0532925a3b8D4C9db96C4b4d8b6',
      description: 'Payment for feedback submission'
    });
    
    if (result.success) {
      console.log('Payment successful:', result.transactionHash);
    }
  };
}
```

### Testing
Run the integration tests to verify the x402 flow:
```typescript
import { runX402Tests } from '@/lib/payments/test-x402-integration';

// Run comprehensive tests
const results = await runX402Tests(walletClient, userAddress);
```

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
