import React from 'react';

const ProtectedRoute = ({ children }) => {
  const token = localStorage.getItem('token');
  const [isAuthenticated, setIsAuthenticated] = React.useState(!!token);

  React.useEffect(() => {
    setIsAuthenticated(!!localStorage.getItem('token'));
  }, []);

  if (!isAuthenticated) {
    return null; // App.js will handle showing LoginPage
  }

  return children;
};

export default ProtectedRoute;