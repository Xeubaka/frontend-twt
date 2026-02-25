import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import FollowButton from '../follow-button';

jest.mock('@/actions/interactions', () => ({
  followUserAction: jest.fn(),
}));

import { followUserAction } from '@/actions/interactions';

const mockFollowUserAction = followUserAction as jest.MockedFunction<typeof followUserAction>;

describe('FollowButton', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('deve renderizar com texto "Seguir" no estado inicial', () => {
    render(<FollowButton targetId="uuid-2" />);
    expect(screen.getByRole('button')).toHaveTextContent('Seguir');
  });

  it('deve alternar para "Seguindo" após click bem-sucedido', async () => {
    mockFollowUserAction.mockResolvedValue({ following: true });

    render(<FollowButton targetId="uuid-2" />);
    fireEvent.click(screen.getByRole('button'));

    await waitFor(() => {
      expect(screen.getByRole('button')).toHaveTextContent('Seguindo');
    });
  });

  it('deve chamar followUserAction com o targetId correto', async () => {
    mockFollowUserAction.mockResolvedValue({ following: true });

    render(<FollowButton targetId="uuid-target" />);
    fireEvent.click(screen.getByRole('button'));

    await waitFor(() => {
      expect(mockFollowUserAction).toHaveBeenCalledWith('uuid-target');
    });
  });

  it('deve reverter para "Seguir" se a ação retornar erro', async () => {
    mockFollowUserAction.mockResolvedValue({ error: 'Erro ao seguir' });

    render(<FollowButton targetId="uuid-2" />);
    fireEvent.click(screen.getByRole('button'));

    await waitFor(() => {
      expect(screen.getByRole('button')).toHaveTextContent('Seguir');
    });
  });

  it('deve mostrar "…" enquanto a ação está pendente', () => {
    mockFollowUserAction.mockImplementation(
      () => new Promise((resolve) => setTimeout(() => resolve({ following: true }), 500)),
    );

    render(<FollowButton targetId="uuid-2" />);
    fireEvent.click(screen.getByRole('button'));

    expect(screen.getByRole('button')).toHaveTextContent('…');
  });

  it('deve desabilitar o botão durante a transição', () => {
    mockFollowUserAction.mockImplementation(
      () => new Promise((resolve) => setTimeout(() => resolve({ following: true }), 500)),
    );

    render(<FollowButton targetId="uuid-2" />);
    fireEvent.click(screen.getByRole('button'));

    expect(screen.getByRole('button')).toBeDisabled();
  });
});
