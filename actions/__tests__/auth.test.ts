import { describe, it, expect, beforeEach, jest } from '@jest/globals';
import { signIn, signUp, forgotPassword } from '../auth';
import { createClient } from '@/utils/supabase/server';
import { revalidatePath } from 'next/cache';
import { headers } from 'next/headers';

// Mock dependencies
jest.mock('@/utils/supabase/server');
jest.mock('next/cache');
jest.mock('next/headers');

describe('actions/auth', () => {
  let mockSupabase: any;

  beforeEach(() => {
    jest.clearAllMocks();
    
    // Setup default mock Supabase client
    mockSupabase = {
      auth: {
        signInWithPassword: jest.fn(),
        signUp: jest.fn(),
        resetPasswordForEmail: jest.fn(),
      },
      from: jest.fn(),
    };

    (createClient as jest.Mock).mockResolvedValue(mockSupabase);
    (revalidatePath as jest.Mock).mockImplementation(() => {});
    (headers as jest.Mock).mockResolvedValue({
      get: jest.fn(() => 'http://localhost:3000'),
    });
  });

  describe('signIn', () => {
    it('should return error for empty email', async () => {
      const formData = new FormData();
      formData.append('password', 'password123');

      const result = await signIn(formData);
      
      expect(result.status).toBe('error');
      expect(result.message).toBe('Email and password are required');
      expect(result.user).toBeNull();
    });

    it('should return error for empty password', async () => {
      const formData = new FormData();
      formData.append('email', 'test@example.com');

      const result = await signIn(formData);
      
      expect(result.status).toBe('error');
      expect(result.message).toBe('Email and password are required');
      expect(result.user).toBeNull();
    });

    it('should return error for whitespace-only email', async () => {
      const formData = new FormData();
      formData.append('email', '   ');
      formData.append('password', 'password123');

      const result = await signIn(formData);
      
      expect(result.status).toBe('error');
      expect(result.message).toBe('Email and password are required');
    });

    it('should trim email before processing', async () => {
      mockSupabase.auth.signInWithPassword.mockResolvedValue({
        data: {
          user: { id: '123', email: 'test@example.com' }
        },
        error: null
      });

      mockSupabase.from.mockReturnValue({
        select: jest.fn().mockReturnValue({
          eq: jest.fn().mockReturnValue({
            limit: jest.fn().mockReturnValue({
              single: jest.fn().mockResolvedValue({
                data: { id: '123', email: 'test@example.com' }
              })
            })
          })
        })
      });

      const formData = new FormData();
      formData.append('email', '  test@example.com  ');
      formData.append('password', 'password123');

      await signIn(formData);

      expect(mockSupabase.auth.signInWithPassword).toHaveBeenCalledWith({
        email: 'test@example.com',
        password: 'password123',
      });
    });

    it('should return error when signInWithPassword fails', async () => {
      mockSupabase.auth.signInWithPassword.mockResolvedValue({
        data: null,
        error: { message: 'Invalid login credentials' }
      });

      const formData = new FormData();
      formData.append('email', 'test@example.com');
      formData.append('password', 'wrongpassword');

      const result = await signIn(formData);
      
      expect(result.status).toBe('error');
      expect(result.message).toBe('Invalid login credentials');
      expect(result.user).toBeNull();
    });

    it('should return error when no user is returned', async () => {
      mockSupabase.auth.signInWithPassword.mockResolvedValue({
        data: { user: null },
        error: null
      });

      const formData = new FormData();
      formData.append('email', 'test@example.com');
      formData.append('password', 'password123');

      const result = await signIn(formData);
      
      expect(result.status).toBe('error');
      expect(result.message).toBe('Failed to sign in');
      expect(result.user).toBeNull();
    });

    it('should create user record if it does not exist', async () => {
      const mockInsert = jest.fn().mockResolvedValue({ error: null });
      const mockSelect = jest.fn().mockReturnValue({
        eq: jest.fn().mockReturnValue({
          limit: jest.fn().mockReturnValue({
            single: jest.fn().mockResolvedValue({ data: null })
          })
        })
      });

      mockSupabase.auth.signInWithPassword.mockResolvedValue({
        data: {
          user: { 
            id: '123', 
            email: 'test@example.com',
            user_metadata: { username: 'testuser' }
          }
        },
        error: null
      });

      mockSupabase.from.mockImplementation((table: string) => {
        if (table === 'user') {
          return {
            select: mockSelect,
            insert: mockInsert,
          };
        }
        return {};
      });

      const formData = new FormData();
      formData.append('email', 'test@example.com');
      formData.append('password', 'password123');

      const result = await signIn(formData);

      expect(mockInsert).toHaveBeenCalledWith({
        email: 'test@example.com',
        username: 'testuser'
      });
      expect(result.status).toBe('success');
    });

    it('should successfully sign in existing user', async () => {
      mockSupabase.auth.signInWithPassword.mockResolvedValue({
        data: {
          user: { id: '123', email: 'test@example.com' }
        },
        error: null
      });

      mockSupabase.from.mockReturnValue({
        select: jest.fn().mockReturnValue({
          eq: jest.fn().mockReturnValue({
            limit: jest.fn().mockReturnValue({
              single: jest.fn().mockResolvedValue({
                data: { id: '123', email: 'test@example.com' }
              })
            })
          })
        })
      });

      const formData = new FormData();
      formData.append('email', 'test@example.com');
      formData.append('password', 'password123');

      const result = await signIn(formData);
      
      expect(result.status).toBe('success');
      expect(result.message).toBe('Sign in successful');
      expect(result.user).toEqual({ id: '123', email: 'test@example.com' });
      expect(revalidatePath).toHaveBeenCalledWith('/', 'layout');
    });

    it('should handle exceptions during sign in', async () => {
      mockSupabase.auth.signInWithPassword.mockRejectedValue(
        new Error('Network error')
      );

      const formData = new FormData();
      formData.append('email', 'test@example.com');
      formData.append('password', 'password123');

      const result = await signIn(formData);
      
      expect(result.status).toBe('error');
      expect(result.message).toBe('Network error');
      expect(result.user).toBeNull();
    });
  });

  describe('signUp', () => {
    it('should return error for empty email', async () => {
      const formData = new FormData();
      formData.append('username', 'testuser');
      formData.append('password', 'password123');

      const result = await signUp(formData);
      
      expect(result.status).toBe('error');
      expect(result.message).toBe('Email, username, and password are required');
    });

    it('should return error for empty username', async () => {
      const formData = new FormData();
      formData.append('email', 'test@example.com');
      formData.append('password', 'password123');

      const result = await signUp(formData);
      
      expect(result.status).toBe('error');
      expect(result.message).toBe('Email, username, and password are required');
    });

    it('should return error for empty password', async () => {
      const formData = new FormData();
      formData.append('email', 'test@example.com');
      formData.append('username', 'testuser');

      const result = await signUp(formData);
      
      expect(result.status).toBe('error');
      expect(result.message).toBe('Email, username, and password are required');
    });

    it('should successfully sign up new user', async () => {
      mockSupabase.auth.signUp.mockResolvedValue({
        data: {
          user: { 
            id: '123', 
            email: 'test@example.com',
            identities: [{ id: '1', provider: 'email' }]
          }
        },
        error: null
      });

      mockSupabase.from.mockReturnValue({
        insert: jest.fn().mockResolvedValue({ error: null })
      });

      const formData = new FormData();
      formData.append('email', 'test@example.com');
      formData.append('username', 'testuser');
      formData.append('password', 'password123');

      const result = await signUp(formData);
      
      expect(result.status).toBe('success');
      expect(result.message).toContain('Sign up successful');
      expect(result.user).toBeDefined();
    });

    it('should return error when user already exists', async () => {
      mockSupabase.auth.signUp.mockResolvedValue({
        data: {
          user: { 
            id: '123', 
            email: 'test@example.com',
            identities: []
          }
        },
        error: null
      });

      const formData = new FormData();
      formData.append('email', 'test@example.com');
      formData.append('username', 'testuser');
      formData.append('password', 'password123');

      const result = await signUp(formData);
      
      expect(result.status).toBe('error');
      expect(result.message).toBe('User with this email already exists. Please sign in instead.');
    });
  });

  describe('forgotPassword', () => {
    it('should return error for empty email', async () => {
      const formData = new FormData();

      const result = await forgotPassword(formData);
      
      expect(result.status).toBe('error');
      expect(result.message).toBe('Email is required');
    });

    it('should return error for whitespace-only email', async () => {
      const formData = new FormData();
      formData.append('email', '   ');

      const result = await forgotPassword(formData);
      
      expect(result.status).toBe('error');
      expect(result.message).toBe('Email is required');
    });

    it('should successfully send password reset email', async () => {
      mockSupabase.auth.resetPasswordForEmail.mockResolvedValue({
        error: null
      });

      const formData = new FormData();
      formData.append('email', 'test@example.com');

      const result = await forgotPassword(formData);
      
      expect(result.status).toBe('success');
      expect(result.message).toContain('Password reset email sent');
      expect(mockSupabase.auth.resetPasswordForEmail).toHaveBeenCalledWith(
        'test@example.com',
        expect.objectContaining({
          redirectTo: expect.stringContaining('/reset-password')
        })
      );
    });

    it('should handle reset password errors', async () => {
      mockSupabase.auth.resetPasswordForEmail.mockResolvedValue({
        error: { message: 'Email not found' }
      });

      const formData = new FormData();
      formData.append('email', 'nonexistent@example.com');

      const result = await forgotPassword(formData);
      
      expect(result.status).toBe('error');
      expect(result.message).toBe('Email not found');
    });
  });
});

