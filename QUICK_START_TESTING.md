# Quick Start: Whitebox Testing

## Instalasi Cepat

### 1. Install Dependencies

```bash
npm install --save-dev jest @jest/globals @types/jest jest-environment-jsdom @testing-library/react @testing-library/jest-dom @testing-library/user-event @testing-library/dom
```

### 2. Verifikasi Setup

```bash
npm test -- --version
```

Jika berhasil, Anda akan melihat versi Jest yang terinstall.

### 3. Jalankan Test Pertama

```bash
npm test
```

## Struktur File Test

Test files harus ditempatkan di:
- `lib/__tests__/` untuk utility functions
- `components/__tests__/` untuk React components  
- `actions/__tests__/` untuk server actions

Atau gunakan naming convention: `[filename].test.ts` atau `[filename].test.tsx`

## Command yang Tersedia

### Menjalankan semua test
```bash
npm test
```

### Menjalankan test dengan watch mode
```bash
npm test -- --watch
```

### Menjalankan test spesifik
```bash
npm test -- LoginForm.test.tsx
```

### Generate coverage report
```bash
npm test -- --coverage
```

### Menjalankan test dalam mode CI
```bash
npm run test:ci
```

## Contoh Test yang Sudah Dibuat

1. ✅ `lib/__tests__/helpers.test.ts` - Unit tests untuk helper functions
2. ✅ `lib/__tests__/utils.test.ts` - Unit tests untuk utility functions
3. ✅ `components/__tests__/LoginForm.test.tsx` - Component tests untuk LoginForm
4. ✅ `actions/__tests__/auth.test.ts` - Integration tests untuk auth actions

## Menjalankan Test di VS Code

### Install Extensions
1. Buka VS Code
2. Install extension: **Jest** (by Orta)
3. Install extension: **Jest Runner** (optional)

### Menjalankan Test
1. Buka file test (`.test.ts` atau `.test.tsx`)
2. Klik icon "Run Test" di atas `describe` atau `it` block
3. Atau gunakan Command Palette: `Ctrl+Shift+P` → "Jest: Run All Tests"

## Next Steps

Baca dokumentasi lengkap di `WHITEBOX_TESTING_GUIDE.md` untuk:
- Strategi whitebox testing yang lebih detail
- Coverage goals dan best practices
- Troubleshooting common issues

