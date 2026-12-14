import { describe, expect, it } from 'vitest';
import { loginSchema, recoverySchema, registrationSchema } from './schemas.js';

describe('Validasi akses akun', () => {
  const email = 'pemilik@example.com';

  it('menolak format email yang salah saat masuk atau meminta pemulihan', () => {
    expect(loginSchema.safeParse({ email: 'pemilik', password: 'contoh' }).success).toBe(false);
    expect(recoverySchema.safeParse({ email: 'pemilik' }).success).toBe(false);
  });

  it('menerima email yang valid saat meminta pemulihan', () => {
    expect(recoverySchema.parse({ email })).toEqual({ email });
  });

  it('menolak nama kosong dan sandi pendaftaran di bawah delapan karakter', () => {
    const result = registrationSchema.safeParse({ name: '  ', email, password: 'pendek' });
    expect(result.success).toBe(false);
    expect(result.error.issues.map(({ path }) => path[0])).toEqual(['name', 'password']);
  });

  it('memangkas spasi pada nama dan mempertahankan kata sandi yang diberikan', () => {
    const password = ' sandi contoh ';
    expect(registrationSchema.parse({ name: ' Pemilik ', email, password })).toEqual({ name: 'Pemilik', email, password });
  });
});
