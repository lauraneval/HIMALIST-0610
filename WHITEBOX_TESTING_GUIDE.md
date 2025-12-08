# Panduan Whitebox Testing di VS Code untuk Next.js Application

## Daftar Isi
1. [Pendahuluan](#pendahuluan)
2. [Langkah 1: Instalasi Dependencies](#langkah-1-instalasi-dependencies)
3. [Langkah 2: Konfigurasi Jest](#langkah-2-konfigurasi-jest)
4. [Langkah 3: Setup Testing Environment](#langkah-3-setup-testing-environment)
5. [Langkah 4: Konfigurasi VS Code](#langkah-4-konfigurasi-vs-code)
6. [Langkah 5: Menulis Test Cases](#langkah-5-menulis-test-cases)
7. [Langkah 6: Menjalankan Test](#langkah-6-menjalankan-test)
8. [Strategi Whitebox Testing](#strategi-whitebox-testing)
9. [Coverage Reports](#coverage-reports)

---

## Pendahuluan

Whitebox testing adalah teknik pengujian yang memerlukan pengetahuan tentang struktur internal kode. Dalam konteks Next.js, kita akan menguji:
- **Server Actions** (`actions/`)
- **React Components** (`components/`)
- **Utility Functions** (`lib/`)
- **Helper Functions** (`lib/helpers.ts`, `lib/actionHelpers.ts`)

### Tools yang Digunakan:
- **Jest**: Testing framework
- **React Testing Library**: Untuk testing React components
- **@testing-library/jest-dom**: Matchers untuk DOM assertions
- **@testing-library/user-event**: Simulasi user interactions

---

## Langkah 1: Instalasi Dependencies

Jalankan command berikut di terminal:

```bash
npm install --save-dev jest @jest/globals @types/jest jest-environment-jsdom @testing-library/react @testing-library/jest-dom @testing-library/user-event @testing-library/dom
```

Untuk Next.js, kita juga perlu:
```bash
npm install --save-dev @next/testing
```

---

## Langkah 2: Konfigurasi Jest

File `jest.config.js` sudah dibuat di root project. Pastikan konfigurasi sudah benar.

### Menguji Konfigurasi:
```bash
npm test -- --version
```

---

## Langkah 3: Setup Testing Environment

File `jest.setup.js` sudah dibuat untuk setup environment testing.

### File-file yang diperlukan:
- `jest.config.js` ✅
- `jest.setup.js` ✅
- Update `package.json` dengan test scripts ✅

---

## Langkah 4: Konfigurasi VS Code

### 4.1 Install Extensions

Install extension berikut di VS Code:
1. **Jest** (by Orta) - Untuk menjalankan dan melihat test results
2. **Jest Runner** (by firsttris) - Untuk menjalankan individual test

### 4.2 VS Code Settings

File `.vscode/settings.json` sudah dibuat dengan konfigurasi:
- Auto-run tests on save
- Jest extension settings
- Test explorer configuration

---

## Langkah 5: Menulis Test Cases

### 5.1 Struktur File Test

Naming convention: `[filename].test.ts` atau `[filename].test.tsx`

Contoh:
- `lib/helpers.test.ts` untuk testing `lib/helpers.ts`
- `components/LoginForm.test.tsx` untuk testing `components/LoginForm.tsx`

### 5.2 Contoh Test Case Patterns

#### A. Testing Utility Functions (Unit Test)

**File**: `lib/helpers.test.ts`

```typescript
import { describe, it, expect } from '@jest/globals';
import { validateId, validateName, extractErrorMessage } from './helpers';

describe('helpers', () => {
  describe('validateId', () => {
    it('should return valid for positive number', () => {
      const result = validateId(1, 'item');
      expect(result.valid).toBe(true);
      expect(result.id).toBe(1);
    });

    it('should return invalid for negative number', () => {
      const result = validateId(-1, 'item');
      expect(result.valid).toBe(false);
      expect(result.error).toBeDefined();
    });

    it('should return invalid for null', () => {
      const result = validateId(null, 'item');
      expect(result.valid).toBe(false);
    });
  });

  describe('validateName', () => {
    it('should return valid for non-empty string', () => {
      const result = validateName('Test Name', 'item');
      expect(result.valid).toBe(true);
      expect(result.name).toBe('Test Name');
    });

    it('should return invalid for empty string', () => {
      const result = validateName('', 'item');
      expect(result.valid).toBe(false);
    });

    it('should trim whitespace', () => {
      const result = validateName('  Test  ', 'item');
      expect(result.name).toBe('Test');
    });
  });
});
```

#### B. Testing React Components (Component Test)

**File**: `components/LoginForm.test.tsx`

```typescript
import { describe, it, expect, beforeEach } from '@jest/globals';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import LoginForm from './LoginForm';
import * as authActions from '@/actions/auth';

// Mock next/navigation
jest.mock('next/navigation', () => ({
  useRouter: () => ({
    push: jest.fn(),
  }),
}));

// Mock auth actions
jest.mock('@/actions/auth');

describe('LoginForm', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should render email and password fields', () => {
    render(<LoginForm />);
    
    expect(screen.getByLabelText('Email')).toBeInTheDocument();
    expect(screen.getByLabelText('Password')).toBeInTheDocument();
  });

  it('should submit form with correct data', async () => {
    const user = userEvent.setup();
    const mockSignIn = jest.spyOn(authActions, 'signIn');
    mockSignIn.mockResolvedValue({
      status: 'success',
      message: 'Sign in successful',
      user: { id: '123', email: 'test@example.com' }
    });

    render(<LoginForm />);

    await user.type(screen.getByLabelText('Email'), 'test@example.com');
    await user.type(screen.getByLabelText('Password'), 'password123');
    await user.click(screen.getByRole('button', { name: /login/i }));

    await waitFor(() => {
      expect(mockSignIn).toHaveBeenCalled();
    });
  });
});
```

#### C. Testing Server Actions (Integration Test)

**File**: `actions/auth.test.ts`

```typescript
import { describe, it, expect, beforeEach, jest } from '@jest/globals';
import { signIn, signUp } from './auth';
import { createClient } from '@/utils/supabase/server';

// Mock Supabase client
jest.mock('@/utils/supabase/server');

describe('auth actions', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('signIn', () => {
    it('should return error for empty email', async () => {
      const formData = new FormData();
      formData.append('password', 'password123');

      const result = await signIn(formData);
      
      expect(result.status).toBe('error');
      expect(result.message).toContain('Email and password are required');
    });

    it('should return error for empty password', async () => {
      const formData = new FormData();
      formData.append('email', 'test@example.com');

      const result = await signIn(formData);
      
      expect(result.status).toBe('error');
      expect(result.message).toContain('Email and password are required');
    });

    it('should successfully sign in with valid credentials', async () => {
      const mockSupabase = {
        auth: {
          signInWithPassword: jest.fn().mockResolvedValue({
            data: {
              user: { id: '123', email: 'test@example.com' }
            },
            error: null
          })
        },
        from: jest.fn().mockReturnValue({
          select: jest.fn().mockReturnValue({
            eq: jest.fn().mockReturnValue({
              limit: jest.fn().mockReturnValue({
                single: jest.fn().mockResolvedValue({
                  data: { id: '123', email: 'test@example.com' }
                })
              })
            })
          })
        })
      };

      (createClient as jest.Mock).mockResolvedValue(mockSupabase);

      const formData = new FormData();
      formData.append('email', 'test@example.com');
      formData.append('password', 'password123');

      const result = await signIn(formData);
      
      expect(result.status).toBe('success');
    });
  });
});
```

### 5.3 Test Coverage Strategy

#### Statement Coverage
- Setiap statement harus dieksekusi minimal sekali

#### Branch Coverage
- Setiap branch (if/else, switch) harus diuji semua kemungkinan

#### Path Coverage
- Semua kemungkinan path execution harus diuji

Contoh untuk `lib/helpers.ts`:

```typescript
// Path 1: Valid ID
validateId(1, 'item') // Should pass

// Path 2: Invalid ID (null)
validateId(null, 'item') // Should fail

// Path 3: Invalid ID (negative)
validateId(-1, 'item') // Should fail

// Path 4: Invalid ID (string)
validateId('invalid', 'item') // Should fail

// Path 5: Invalid ID (NaN)
validateId(NaN, 'item') // Should fail
```

---

## Langkah 6: Menjalankan Test

### 6.1 Menjalankan Semua Test

```bash
npm test
```

### 6.2 Menjalankan Test dalam Mode Watch

```bash
npm test -- --watch
```

### 6.3 Menjalankan Test Spesifik

```bash
npm test -- LoginForm.test.tsx
```

### 6.4 Menjalankan Test dengan Coverage

```bash
npm test -- --coverage
```

### 6.5 Menjalankan Test dari VS Code

1. Buka file test (`.test.ts` atau `.test.tsx`)
2. Klik icon "Run Test" di atas `describe` atau `it` block
3. Atau gunakan Command Palette: `Ctrl+Shift+P` → "Jest: Run All Tests"

---

## Strategi Whitebox Testing

### 7.1 Testing Utilities (`lib/`)

**Fokus**: Unit testing setiap function secara terpisah

**Coverage Goals**:
- Statement Coverage: 100%
- Branch Coverage: 100%
- Function Coverage: 100%

**Contoh Areas**:
- `lib/helpers.ts` - Validation functions
- `lib/utils.ts` - Utility functions
- `lib/actionHelpers.ts` - Action helper functions

### 7.2 Testing Components (`components/`)

**Fokus**: Component behavior, user interactions, state management

**Test Scenarios**:
- Component renders correctly
- User interactions (click, type, submit)
- Form validation
- Error handling
- Loading states
- Conditional rendering

**Contoh Components**:
- `LoginForm.tsx` - Form submission, validation
- `AuthForm.tsx` - Generic form behavior
- `SearchBar.tsx` - Search functionality

### 7.3 Testing Server Actions (`actions/`)

**Fokus**: Business logic, data validation, error handling

**Test Scenarios**:
- Valid input → success response
- Invalid input → error response
- Missing required fields
- Database operations (mocked)
- Authentication checks (mocked)

**Contoh Actions**:
- `actions/auth.ts` - Authentication flows
- `actions/anime.ts` - CRUD operations
- `actions/profile.ts` - User profile management

---

## Coverage Reports

### 8.1 Generate Coverage Report

```bash
npm test -- --coverage
```

Ini akan menghasilkan:
- Console output dengan coverage summary
- HTML report di folder `coverage/`

### 8.2 View Coverage Report

Buka `coverage/lcov-report/index.html` di browser untuk melihat detail coverage.

### 8.3 Coverage Goals

- **Utilities**: 90-100%
- **Components**: 70-80%
- **Actions**: 80-90%
- **Overall**: 75-85%

---

## Best Practices

1. **Isolation**: Setiap test harus independent
2. **Mocking**: Mock external dependencies (API, database, navigation)
3. **Cleanup**: Reset mocks setelah setiap test
4. **Naming**: Gunakan descriptive test names
5. **Arrange-Act-Assert**: Struktur test dengan jelas
6. **Edge Cases**: Test boundary conditions dan error cases

---

## Troubleshooting

### Jest tidak menemukan modules

Pastikan `jest.config.js` memiliki konfigurasi moduleNameMapper yang benar untuk path aliases (`@/`).

### Component test tidak render

Pastikan `jest.setup.js` mengimport `@testing-library/jest-dom`.

### Async operations tidak berfungsi

Gunakan `waitFor` dari `@testing-library/react` untuk async operations.

---

## Referensi

- [Jest Documentation](https://jestjs.io/docs/getting-started)
- [React Testing Library](https://testing-library.com/react)
- [Next.js Testing](https://nextjs.org/docs/testing)

