import { describe, it, expect } from '@jest/globals';
import { cn, createSlug } from '../utils';

describe('lib/utils', () => {
  describe('cn', () => {
    it('should merge class names correctly', () => {
      const result = cn('class1', 'class2');
      expect(result).toContain('class1');
      expect(result).toContain('class2');
    });

    it('should handle conditional classes', () => {
      const isActive = true;
      const result = cn('base-class', isActive && 'active-class');
      expect(result).toContain('base-class');
      expect(result).toContain('active-class');
    });

    it('should handle false conditional classes', () => {
      const isActive = false;
      const result = cn('base-class', isActive && 'active-class');
      expect(result).toContain('base-class');
      expect(result).not.toContain('active-class');
    });

    it('should merge Tailwind classes with conflicts', () => {
      const result = cn('p-4', 'p-6');
      // tailwind-merge should keep only p-6
      expect(result).toBe('p-6');
    });
  });

  describe('createSlug', () => {
    it('should convert name to lowercase slug', () => {
      const result = createSlug('Test Name');
      expect(result).toBe('test-name');
    });

    it('should remove special characters', () => {
      const result = createSlug('Test!@#$%^&*()Name');
      expect(result).toBe('testname');
    });

    it('should replace spaces with hyphens', () => {
      const result = createSlug('Test Name Here');
      expect(result).toBe('test-name-here');
    });

    it('should handle multiple spaces', () => {
      const result = createSlug('Test    Name');
      expect(result).toBe('test-name');
    });

    it('should trim leading and trailing spaces', () => {
      const result = createSlug('  Test Name  ');
      expect(result).toBe('test-name');
    });

    it('should handle numbers', () => {
      const result = createSlug('Test123 Name456');
      expect(result).toBe('test123-name456');
    });

    it('should handle empty string', () => {
      const result = createSlug('');
      expect(result).toBe('');
    });

    it('should handle string with only special characters', () => {
      const result = createSlug('!@#$%^&*()');
      expect(result).toBe('');
    });

    it('should handle accented characters', () => {
      const result = createSlug('Café Ménage');
      expect(result).toBe('caf-menage');
    });

    it('should handle mixed case with numbers and special chars', () => {
      const result = createSlug('Anime Title (Season 2)');
      expect(result).toBe('anime-title-season-2');
    });
  });
});

