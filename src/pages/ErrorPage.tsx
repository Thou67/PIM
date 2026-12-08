import React from 'react';
import { Link, isRouteErrorResponse, useRouteError } from 'react-router-dom';
import Button from '../components/ui/Button';

const ErrorPage: React.FC = () => {
  const error = useRouteError();
  const message = isRouteErrorResponse(error)
    ? error.statusText
    : error instanceof Error
    ? error.message
    : 'An unexpected error occurred.';

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 bg-gray-50">
      <div className="text-center max-w-md">
        <h1 className="text-6xl font-bold text-red-500 mb-4">Oops!</h1>
        <p className="text-xl text-gray-700 mb-6">Something went wrong.</p>
        <p className="text-gray-500 mb-8">
          {message}
        </p>
        <Link to="/">
          <Button variant="primary" className="px-6">Back to Dashboard</Button>
        </Link>
      </div>
    </div>
  );
};

export default ErrorPage;