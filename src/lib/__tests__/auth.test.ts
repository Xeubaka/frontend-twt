import { decodeToken } from '../auth';
import type { AuthPayload } from '@/types';

function encodeJwt(payload: object): string {
  const header = Buffer.from(JSON.stringify({ alg: 'HS256', typ: 'JWT' })).toString('base64url');
  const body = Buffer.from(JSON.stringify(payload)).toString('base64url');
  return `${header}.${body}.fake-signature`;
}

describe('decodeToken', () => {
  it('deve decodificar um token JWT válido', () => {
    const payload: AuthPayload = { sub: 'uuid-1', email: 'joao@email.com', user_name: 'joao' };
    const token = encodeJwt(payload);

    const result = decodeToken(token);

    expect(result).toMatchObject({ sub: 'uuid-1', email: 'joao@email.com', user_name: 'joao' });
  });

  it('deve retornar null para token malformado', () => {
    const result = decodeToken('token-invalido');
    expect(result).toBeNull();
  });

  it('deve retornar null para string vazia', () => {
    const result = decodeToken('');
    expect(result).toBeNull();
  });

  it('deve retornar null quando a parte do payload não é base64 válido', () => {
    const result = decodeToken('header.!!!invalido!!!.signature');
    expect(result).toBeNull();
  });

  it('deve retornar null quando o payload não é JSON válido', () => {
    const invalidJson = Buffer.from('não é json').toString('base64url');
    const result = decodeToken(`header.${invalidJson}.signature`);
    expect(result).toBeNull();
  });

  it('deve preservar todos os campos do payload', () => {
    const payload = { sub: 'abc-123', email: 'teste@email.com', user_name: 'testeuser', iat: 1234567890 };
    const token = encodeJwt(payload);

    const result = decodeToken(token);

    expect(result?.sub).toBe('abc-123');
    expect(result?.email).toBe('teste@email.com');
    expect(result?.user_name).toBe('testeuser');
  });
});
