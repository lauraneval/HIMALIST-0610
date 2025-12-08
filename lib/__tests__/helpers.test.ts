import { describe, it, expect } from '@jest/globals';
import { 
  validateId, 
  validateName, 
  extractErrorMessage, 
  validateUserId,
  handleSupabaseError 
} from '../helpers';
import type { ActionResponse } from '../types';

describe('lib/helpers', () => {
  describe('validateId', () => {
    it('should return valid for positive number', () => {
      const result = validateId(1, 'item');
      expect(result.valid).toBe(true);
      expect(result.id).toBe(1);
      expect(result.error).toBeUndefined();
    });

    it('should return valid for string number', () => {
      const result = validateId('5', 'item');
      expect(result.valid).toBe(true);
      expect(result.id).toBe(5);
    });

    it('should return invalid for null', () => {
      const result = validateId(null, 'item');
      expect(result.valid).toBe(false);
      expect(result.error).toBe('Invalid item id');
      expect(result.id).toBeUndefined();
    });

    it('should return invalid for undefined', () => {
      const result = validateId(undefined as unknown as number, 'item');
      expect(result.valid).toBe(false);
      expect(result.error).toBe('Invalid item id');
    });

    it('should return invalid for negative number', () => {
      const result = validateId(-1, 'item');
      expect(result.valid).toBe(false);
      expect(result.error).toBe('Invalid item id');
    });

    it('should return invalid for zero', () => {
      const result = validateId(0, 'item');
      expect(result.valid).toBe(false);
      expect(result.error).toBe('Invalid item id');
    });

    it('should return invalid for NaN', () => {
      const result = validateId(NaN, 'item');
      expect(result.valid).toBe(false);
      expect(result.error).toBe('Invalid item id');
    });

    it('should return invalid for non-numeric string', () => {
      const result = validateId('invalid', 'item');
      expect(result.valid).toBe(false);
      expect(result.error).toBe('Invalid item id');
    });

    it('should use custom entity name in error message', () => {
      const result = validateId(null, 'anime');
      expect(result.error).toBe('Invalid anime id');
    });
  });

  describe('validateName', () => {
    it('should return valid for non-empty string', () => {
      const result = validateName('Test Name', 'item');
      expect(result.valid).toBe(true);
      expect(result.name).toBe('Test Name');
      expect(result.error).toBeUndefined();
    });

    it('should trim whitespace from name', () => {
      const result = validateName('  Test Name  ', 'item');
      expect(result.valid).toBe(true);
      expect(result.name).toBe('Test Name');
    });

    it('should return invalid for empty string', () => {
      const result = validateName('', 'item');
      expect(result.valid).toBe(false);
      expect(result.error).toBe('The item name cannot be empty');
      expect(result.name).toBeUndefined();
    });

    it('should return invalid for whitespace only string', () => {
      const result = validateName('   ', 'item');
      expect(result.valid).toBe(false);
      expect(result.error).toBe('The item name cannot be empty');
    });

    it('should return invalid for null', () => {
      const result = validateName(null, 'item');
      expect(result.valid).toBe(false);
      expect(result.error).toBe('The item name cannot be empty');
    });

    it('should use custom entity name in error message', () => {
      const result = validateName('', 'genre');
      expect(result.error).toBe('The genre name cannot be empty');
    });
  });

  describe('extractErrorMessage', () => {
    it('should return error message from Error instance', () => {
      const error = new Error('Test error message');
      const result = extractErrorMessage(error);
      expect(result).toBe('Test error message');
    });

    it('should return default message for non-Error object', () => {
      const error = { code: '500' };
      const result = extractErrorMessage(error);
      expect(result).toBe('An unexpected error occurred');
    });

    it('should return default message for string', () => {
      const result = extractErrorMessage('some string');
      expect(result).toBe('An unexpected error occurred');
    });

    it('should return default message for null', () => {
      const result = extractErrorMessage(null);
      expect(result).toBe('An unexpected error occurred');
    });

    it('should use custom default message', () => {
      const error = null;
      const result = extractErrorMessage(error, 'Custom error message');
      expect(result).toBe('Custom error message');
    });
  });

  describe('validateUserId', () => {
    it('should return valid for non-empty string', () => {
      const result = validateUserId('user-123');
      expect(result.valid).toBe(true);
      expect(result.error).toBeUndefined();
    });

    it('should return invalid for empty string', () => {
      const result = validateUserId('');
      expect(result.valid).toBe(false);
      expect(result.error).toBe('User ID is required');
    });

    it('should return invalid for whitespace only string', () => {
      const result = validateUserId('   ');
      expect(result.valid).toBe(false);
      expect(result.error).toBe('User ID is required');
    });

    it('should return invalid for null', () => {
      const result = validateUserId(null);
      expect(result.valid).toBe(false);
      expect(result.error).toBe('User ID is required');
    });

    it('should return invalid for undefined', () => {
      const result = validateUserId(undefined);
      expect(result.valid).toBe(false);
      expect(result.error).toBe('User ID is required');
    });

    it('should return invalid for non-string type', () => {
      const result = validateUserId(123 as unknown as string);
      expect(result.valid).toBe(false);
      expect(result.error).toBe('User ID is required');
    });
  });

  describe('handleSupabaseError', () => {
    it('should return error response for null error', () => {
      const result = handleSupabaseError(null, 'item', 'insert');
      expect(result.status).toBe('error');
      expect(result.message).toBe('Failed to insert item');
    });

    it('should handle unique constraint violation (23505)', () => {
      const error = {
        code: '23505',
        message: 'duplicate key value violates unique constraint'
      };
      const result = handleSupabaseError(error, 'item', 'insert') as ActionResponse;
      expect(result.status).toBe('error');
      expect(result.message).toBe('A item with that name already exists');
    });

    it('should handle unique constraint for update operation', () => {
      const error = {
        code: '23505',
        message: 'duplicate key value violates unique constraint'
      };
      const result = handleSupabaseError(error, 'item', 'update') as ActionResponse;
      expect(result.status).toBe('error');
      expect(result.message).toBe('A item with that name Another one with that name already exists');
    });

    it('should handle generic database error', () => {
      const error = {
        code: '42P01',
        message: 'relation does not exist'
      };
      const result = handleSupabaseError(error, 'item', 'insert') as ActionResponse;
      expect(result.status).toBe('error');
      expect(result.message).toBe('Failed to insert item in database');
    });

    it('should handle error without code', () => {
      const error = {
        message: 'Connection timeout'
      };
      const result = handleSupabaseError(error, 'item', 'delete') as ActionResponse;
      expect(result.status).toBe('error');
      expect(result.message).toBe('Failed to delete item in database');
    });

    it('should use correct entity name in error message', () => {
      const error = {
        code: '42P01',
        message: 'relation does not exist'
      };
      const result = handleSupabaseError(error, 'anime', 'insert') as ActionResponse;
      expect(result.message).toBe('Failed to insert anime in database');
    });
  });
});

