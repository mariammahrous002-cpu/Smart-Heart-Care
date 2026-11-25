import { render, screen } from '@testing-library/react';
import App from './App';

jest.mock('react-router-dom', () => ({
  BrowserRouter: ({ children }) => <div>{children}</div>,
  Routes: ({ children }) => <div>{children}</div>,
  Route: ({ path, element }) => (path === '/' ? element : null),
  Link: ({ to, children, ...props }) => <a href={to} {...props}>{children}</a>,
}), { virtual: true });

test('renders the Smart Heart Care home page', () => {
  render(<App />);
  expect(screen.getAllByText(/Smart Heart Care/i).length).toBeGreaterThan(0);
});
