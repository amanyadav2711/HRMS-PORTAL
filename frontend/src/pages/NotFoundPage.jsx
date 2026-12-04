import { Link } from 'react-router-dom';
import { EmptyState, PageHeader } from '../components/common';
export default function NotFoundPage() {
  return (
    <>
      <PageHeader title="Page not found" />
      <EmptyState
        title="This page isn’t in your workspace"
        description="Return to the overview to find your people and operations tools."
        action={
          <Link className="button button-primary" to="/">
            Back to dashboard
          </Link>
        }
      />
    </>
  );
}
