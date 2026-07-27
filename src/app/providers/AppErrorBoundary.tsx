import { Component, type ErrorInfo, type ReactNode } from 'react';
import ServerErrorPage from '@/shared/components/feedback/ServerErrorPage';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
}

export class AppErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('NovaCart render error:', error, info.componentStack);
  }

  private handleReset = () => {
    this.setState({ hasError: false });
    window.location.assign('/');
  };

  render() {
    if (this.state.hasError) {
      return <ServerErrorPage onRetry={this.handleReset} />;
    }
    return this.props.children;
  }
}
