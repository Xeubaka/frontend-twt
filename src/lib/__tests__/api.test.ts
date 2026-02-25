import { apiFetch, ApiError } from '../api';

const API_URL = process.env.API_URL || 'http://localhost:3000';

function mockFetch(status: number, body: unknown, headers: Record<string, string> = {}) {
  const response = {
    ok: status >= 200 && status < 300,
    status,
    json: jest.fn().mockResolvedValue(body),
    headers: new Headers(headers),
  };
  global.fetch = jest.fn().mockResolvedValue(response);
  return response;
}

describe('apiFetch', () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  describe('requests bem-sucedidos', () => {
    it('deve retornar o JSON da resposta em 200', async () => {
      const data = { id: '1', content: 'Olá' };
      mockFetch(200, data);

      const result = await apiFetch('/posts');

      expect(result).toEqual(data);
    });

    it('deve retornar undefined em respostas 204', async () => {
      mockFetch(204, null);

      const result = await apiFetch('/posts/1', { method: 'DELETE' });

      expect(result).toBeUndefined();
    });

    it('deve incluir o header Authorization quando token é fornecido', async () => {
      mockFetch(200, {});

      await apiFetch('/posts', { token: 'my-token' });

      expect(global.fetch).toHaveBeenCalledWith(
        expect.any(String),
        expect.objectContaining({
          headers: expect.objectContaining({ Authorization: 'Bearer my-token' }),
        }),
      );
    });

    it('não deve incluir Authorization quando token não é fornecido', async () => {
      mockFetch(200, {});

      await apiFetch('/posts');

      const callArgs = (global.fetch as jest.Mock).mock.calls[0][1];
      expect(callArgs.headers).not.toHaveProperty('Authorization');
    });

    it('deve incluir Content-Type application/json para body que não é FormData', async () => {
      mockFetch(201, {});

      await apiFetch('/posts', { method: 'POST', body: JSON.stringify({ content: 'teste' }) });

      const callArgs = (global.fetch as jest.Mock).mock.calls[0][1];
      expect(callArgs.headers['Content-Type']).toBe('application/json');
    });

    it('não deve incluir Content-Type para FormData', async () => {
      mockFetch(201, {});
      const fd = new FormData();
      fd.append('content', 'teste');

      await apiFetch('/posts', { method: 'POST', body: fd });

      const callArgs = (global.fetch as jest.Mock).mock.calls[0][1];
      expect(callArgs.headers).not.toHaveProperty('Content-Type');
    });

    it('deve montar a URL completa com API_URL', async () => {
      mockFetch(200, {});

      await apiFetch('/users/123');

      expect(global.fetch).toHaveBeenCalledWith(
        `${API_URL}/users/123`,
        expect.any(Object),
      );
    });

    it('deve incluir tags no next config quando fornecido', async () => {
      mockFetch(200, {});

      await apiFetch('/posts', { tags: ['feed'] });

      const callArgs = (global.fetch as jest.Mock).mock.calls[0][1];
      expect(callArgs.next.tags).toEqual(['feed']);
    });

    it('deve incluir revalidate no next config quando fornecido', async () => {
      mockFetch(200, {});

      await apiFetch('/users/1', { revalidate: 60 });

      const callArgs = (global.fetch as jest.Mock).mock.calls[0][1];
      expect(callArgs.next.revalidate).toBe(60);
    });
  });

  describe('tratamento de erros', () => {
    it('deve lançar ApiError com status e mensagem em respostas de erro', async () => {
      mockFetch(404, { message: 'Post não encontrado' });

      await expect(apiFetch('/posts/invalido')).rejects.toThrow(ApiError);
    });

    it('deve preservar o status HTTP na ApiError', async () => {
      mockFetch(404, { message: 'Não encontrado' });

      try {
        await apiFetch('/posts/invalido');
      } catch (err) {
        expect(err).toBeInstanceOf(ApiError);
        expect((err as ApiError).status).toBe(404);
      }
    });

    it('deve preservar a mensagem de erro da API', async () => {
      mockFetch(400, { message: 'Campo obrigatório ausente' });

      try {
        await apiFetch('/posts', { method: 'POST' });
      } catch (err) {
        expect((err as ApiError).message).toBe('Campo obrigatório ausente');
      }
    });

    it('deve juntar mensagens em array com vírgula', async () => {
      mockFetch(400, { message: ['Campo A inválido', 'Campo B inválido'] });

      try {
        await apiFetch('/posts', { method: 'POST' });
      } catch (err) {
        expect((err as ApiError).message).toBe('Campo A inválido, Campo B inválido');
      }
    });

    it('deve usar mensagem genérica se body não tem message', async () => {
      mockFetch(500, {});

      try {
        await apiFetch('/posts');
      } catch (err) {
        expect((err as ApiError).message).toBe('Erro 500');
      }
    });

    it('deve lidar com body inválido no erro', async () => {
      const response = {
        ok: false,
        status: 500,
        json: jest.fn().mockRejectedValue(new Error('Invalid JSON')),
      };
      global.fetch = jest.fn().mockResolvedValue(response);

      try {
        await apiFetch('/posts');
      } catch (err) {
        expect(err).toBeInstanceOf(ApiError);
        expect((err as ApiError).status).toBe(500);
      }
    });
  });
});
