import { Component, type ReactNode } from 'react';
import { DotLottieReact } from '@lottiefiles/dotlottie-react';
import { Orbit } from 'lucide-react';

interface LottiePlayerProps {
  src: string;
  className?: string;
  loop?: boolean;
  autoplay?: boolean;
  speed?: number;
}

class LottieErrorBoundary extends Component<{ children: ReactNode }, { hasError: boolean }> {
  state = { hasError: false };
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="flex items-center justify-center w-full h-full rounded-3xl bg-slate-900/60 border border-slate-800 text-sky-400">
          <Orbit className="h-14 w-14 animate-float-slow" />
        </div>
      );
    }
    return this.props.children;
  }
}

export function LottiePlayer({
  src,
  className = '',
  loop = true,
  autoplay = true,
  speed = 1,
}: LottiePlayerProps) {
  return (
    <LottieErrorBoundary>
      <div className={className}>
        <DotLottieReact src={src} loop={loop} autoplay={autoplay} speed={speed} />
      </div>
    </LottieErrorBoundary>
  );
}
