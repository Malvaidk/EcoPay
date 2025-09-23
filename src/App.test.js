// src/App.test.js

import { render, screen } from '@testing-library/react';
import App from './App';

test('renders both login forms when no one is logged in', () => {
  render(<App />);
  
  // Busca el título del formulario de sucursales
  const branchLoginTitle = screen.getByText(/Login Branch/i);
  expect(branchLoginTitle).toBeInTheDocument();

  // Busca el título del formulario de empresas
  const empresaLoginTitle = screen.getByText(/Login Empresa/i);
  expect(empresaLoginTitle).toBeInTheDocument();
});
