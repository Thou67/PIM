import React from 'react';
import { RouterProvider } from 'react-router-dom';
import router from './router';
import { PimProvider } from './context/PimContext';

function App() {
  return (
    <PimProvider>
      <RouterProvider router={router} />
    </PimProvider>
  );
}

export default App;