import { Component } from 'react';
import { Button } from './Primitives';
export class ErrorBoundary extends Component {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    if (this.state.failed)
      return (
        this.props.fallback || (
          <div className="fatal-error" role="alert">
            <h1>Something interrupted this page</h1>
            <p>Reload the workspace to try again.</p>
            <Button onClick={() => window.location.reload()}>Reload workspace</Button>
          </div>
        )
      );
    return this.props.children;
  }
}
