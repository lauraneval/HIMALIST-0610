# Checklist: Setup Whitebox Testing

## ✅ File yang Sudah Dibuat

- [x] `jest.config.js` - Konfigurasi Jest untuk Next.js
- [x] `jest.setup.js` - Setup environment untuk testing
- [x] `.vscode/settings.json` - Konfigurasi VS Code untuk Jest
- [x] `WHITEBOX_TESTING_GUIDE.md` - Dokumentasi lengkap
- [x] `QUICK_START_TESTING.md` - Quick start guide
- [x] `lib/__tests__/helpers.test.ts` - Contoh test untuk helpers
- [x] `lib/__tests__/utils.test.ts` - Contoh test untuk utils
- [x] `components/__tests__/LoginForm.test.tsx` - Contoh test untuk component
- [x] `actions/__tests__/auth.test.ts` - Contoh test untuk server action
- [x] `package.json` - Updated dengan test scripts dan dependencies

## 📋 Langkah-langkah Setup

### Step 1: Install Dependencies
```bash
npm install --save-dev jest @jest/globals @types/jest jest-environment-jsdom @testing-library/react @testing-library/jest-dom @testing-library/user-event @testing-library/dom
```

### Step 2: Install VS Code Extensions
1. Buka VS Code Extensions (`Ctrl+Shift+X`)
2. Install: **Jest** (by Orta)
3. Install: **Jest Runner** (optional, by firsttris)

### Step 3: Verifikasi Setup
```bash
npm test -- --version
```

### Step 4: Jalankan Test Pertama
```bash
npm test
```

Anda seharusnya melihat output test dari file-file yang sudah dibuat.

### Step 5: Generate Coverage Report
```bash
npm test -- --coverage
```

Buka `coverage/lcov-report/index.html` untuk melihat detail coverage.

## 📝 Cara Menulis Test Baru

### Untuk Utility Functions
1. Buat file di `lib/__tests__/[filename].test.ts`
2. Import function yang akan diuji
3. Gunakan pattern `describe` dan `it`
4. Test semua branches dan edge cases

Contoh:
```typescript
import { validateId } from '../helpers';

describe('validateId', () => {
  it('should return valid for positive number', () => {
    const result = validateId(1, 'item');
    expect(result.valid).toBe(true);
  });
});
```

### Untuk React Components
1. Buat file di `components/__tests__/[ComponentName].test.tsx`
2. Mock external dependencies (next/navigation, actions, dll)
3. Test rendering, user interactions, dan state changes

### Untuk Server Actions
1. Buat file di `actions/__tests__/[actionName].test.ts`
2. Mock Supabase client dan dependencies
3. Test validasi input, error handling, dan success cases

## 🎯 Coverage Goals

- **Utilities** (`lib/`): 90-100%
- **Components** (`components/`): 70-80%
- **Actions** (`actions/`): 80-90%
- **Overall**: 75-85%

## 📚 Resources

- **Full Guide**: Baca `WHITEBOX_TESTING_GUIDE.md`
- **Quick Start**: Baca `QUICK_START_TESTING.md`
- **Jest Docs**: https://jestjs.io/docs/getting-started
- **React Testing Library**: https://testing-library.com/react

## 🔍 Troubleshooting

### Problem: "Cannot find module '@/...'"
**Solution**: Pastikan `jest.config.js` memiliki `moduleNameMapper` yang benar.

### Problem: "Test fails with 'useRouter' error"
**Solution**: Pastikan `jest.setup.js` memock `next/navigation`.

### Problem: "Component test tidak render"
**Solution**: Pastikan `jest.setup.js` mengimport `@testing-library/jest-dom`.

### Problem: "Async test tidak berfungsi"
**Solution**: Gunakan `waitFor` dari `@testing-library/react`.

## ✅ Next Steps

1. [ ] Install dependencies
2. [ ] Install VS Code extensions
3. [ ] Jalankan test pertama
4. [ ] Buat test untuk component/action lainnya
5. [ ] Monitor coverage report
6. [ ] Integrate dengan CI/CD (opsional)

