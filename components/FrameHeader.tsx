'use client';

import { ConnectWallet, Wallet } from '@coinbase/onchainkit/wallet';
import { Name, Avatar } from '@coinbase/onchainkit/identity';

interface FrameHeaderProps {
  title?: string;
  variant?: 'default';
}

export function FrameHeader({ title = 'Token Feedback Hub', variant = 'default' }: FrameHeaderProps) {
  return (
    <header className="glass-card p-4 rounded-lg mb-6" role="banner">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div 
            className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center"
            aria-hidden="true"
          >
            <span className="text-white font-bold text-lg">T</span>
          </div>
          <div>
            <h1 className="text-xl font-semibold text-gray-900">{title}</h1>
            <p className="text-sm text-gray-600">Your community's voice, amplified</p>
          </div>
        </div>
        
        <Wallet>
          <ConnectWallet className="btn-primary">
            <Avatar className="h-6 w-6" />
            <Name className="text-sm font-medium" />
          </ConnectWallet>
        </Wallet>
      </div>
    </header>
  );
}
