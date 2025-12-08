import { describe, it, expect, beforeEach, jest } from '@jest/globals';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import LoginForm from '../LoginForm';
import * as authActions from '@/actions/auth';

// Mock next/navigation
const mockPush = jest.fn();
jest.mock('next/navigation', () => ({
  useRouter: () => ({
    push: mockPush,
  }),
}));

// Mock auth actions
jest.mock('@/actions/auth', () => ({
  signIn: jest.fn(),
}));

describe('LoginForm', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockPush.mockClear();
  });

  it('should render email and password fields', () => {
    render(<LoginForm />);
    
    expect(screen.getByLabelText('Email')).toBeInTheDocument();
    expect(screen.getByLabelText('Password')).toBeInTheDocument();
  });

  it('should render submit button with "Login" text', () => {
    render(<LoginForm />);
    
    const submitButton = screen.getByRole('button', { name: /login/i });
    expect(submitButton).toBeInTheDocument();
  });

  it('should have required attributes on input fields', () => {
    render(<LoginForm />);
    
    const emailInput = screen.getByLabelText('Email');
    const passwordInput = screen.getByLabelText('Password');
    
    expect(emailInput).toBeRequired();
    expect(passwordInput).toBeRequired();
  });

  it('should have correct input types', () => {
    render(<LoginForm />);
    
    const emailInput = screen.getByLabelText('Email');
    const passwordInput = screen.getByLabelText('Password');
    
    expect(emailInput).toHaveAttribute('type', 'email');
    expect(passwordInput).toHaveAttribute('type', 'password');
  });

  it('should submit form with correct data on successful login', async () => {
    const user = userEvent.setup();
    const mockSignIn = jest.spyOn(authActions, 'signIn');
    
    mockSignIn.mockResolvedValue({
      status: 'success',
      message: 'Sign in successful',
      user: { id: '123', email: 'test@example.com' }
    });

    render(<LoginForm />);

    const emailInput = screen.getByLabelText('Email');
    const passwordInput = screen.getByLabelText('Password');
    const submitButton = screen.getByRole('button', { name: /login/i });

    await user.type(emailInput, 'test@example.com');
    await user.type(passwordInput, 'password123');
    await user.click(submitButton);

    await waitFor(() => {
      expect(mockSignIn).toHaveBeenCalledTimes(1);
    });

    // Check if FormData was passed correctly
    const callArgs = mockSignIn.mock.calls[0][0];
    expect(callArgs).toBeInstanceOf(FormData);
    expect(callArgs.get('email')).toBe('test@example.com');
    expect(callArgs.get('password')).toBe('password123');
  });

  it('should redirect to home page on successful login', async () => {
    const user = userEvent.setup();
    const mockSignIn = jest.spyOn(authActions, 'signIn');
    
    mockSignIn.mockResolvedValue({
      status: 'success',
      message: 'Sign in successful',
      user: { id: '123', email: 'test@example.com' }
    });

    render(<LoginForm />);

    const emailInput = screen.getByLabelText('Email');
    const passwordInput = screen.getByLabelText('Password');
    const submitButton = screen.getByRole('button', { name: /login/i });

    await user.type(emailInput, 'test@example.com');
    await user.type(passwordInput, 'password123');
    await user.click(submitButton);

    await waitFor(() => {
      expect(mockPush).toHaveBeenCalledWith('/');
    });
  });

  it('should display error message on failed login', async () => {
    const user = userEvent.setup();
    const mockSignIn = jest.spyOn(authActions, 'signIn');
    
    mockSignIn.mockResolvedValue({
      status: 'error',
      message: 'Invalid email or password',
      user: null
    });

    render(<LoginForm />);

    const emailInput = screen.getByLabelText('Email');
    const passwordInput = screen.getByLabelText('Password');
    const submitButton = screen.getByRole('button', { name: /login/i });

    await user.type(emailInput, 'wrong@example.com');
    await user.type(passwordInput, 'wrongpassword');
    await user.click(submitButton);

    await waitFor(() => {
      expect(screen.getByText('Invalid email or password')).toBeInTheDocument();
    });

    expect(mockPush).not.toHaveBeenCalled();
  });

  it('should disable button and show loading state during submission', async () => {
    const user = userEvent.setup();
    const mockSignIn = jest.spyOn(authActions, 'signIn');
    
    // Create a promise that we can control
    let resolveSignIn: (value: any) => void;
    const signInPromise = new Promise((resolve) => {
      resolveSignIn = resolve;
    });
    
    mockSignIn.mockReturnValue(signInPromise);

    render(<LoginForm />);

    const emailInput = screen.getByLabelText('Email');
    const passwordInput = screen.getByLabelText('Password');
    const submitButton = screen.getByRole('button', { name: /login/i });

    await user.type(emailInput, 'test@example.com');
    await user.type(passwordInput, 'password123');
    
    // Start submission
    const clickPromise = user.click(submitButton);

    // Button should be disabled during loading
    await waitFor(() => {
      expect(submitButton).toBeDisabled();
    });

    // Resolve the signIn promise
    resolveSignIn!({
      status: 'success',
      message: 'Sign in successful',
      user: { id: '123', email: 'test@example.com' }
    });

    await clickPromise;
  });

  it('should handle form submission errors', async () => {
    const user = userEvent.setup();
    const mockSignIn = jest.spyOn(authActions, 'signIn');
    
    mockSignIn.mockRejectedValue(new Error('Network error'));

    render(<LoginForm />);

    const emailInput = screen.getByLabelText('Email');
    const passwordInput = screen.getByLabelText('Password');
    const submitButton = screen.getByRole('button', { name: /login/i });

    await user.type(emailInput, 'test@example.com');
    await user.type(passwordInput, 'password123');
    await user.click(submitButton);

    await waitFor(() => {
      expect(screen.getByText('An unexpected error occurred')).toBeInTheDocument();
    });
  });
});

