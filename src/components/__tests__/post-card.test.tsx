import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import PostCard from '../post-card';
import type { Post } from '@/types';

jest.mock('next/link', () => {
  return function MockLink({ children, href }: { children: React.ReactNode; href: string }) {
    return <a href={href}>{children}</a>;
  };
});

jest.mock('@/actions/interactions', () => ({
  likePostAction: jest.fn(),
  repostPostAction: jest.fn(),
}));

jest.mock('@/actions/posts', () => ({
  deletePostAction: jest.fn(),
}));

jest.mock('@/actions/bookmarks', () => ({
  bookmarkPostAction: jest.fn(),
}));

import { likePostAction, repostPostAction } from '@/actions/interactions';
import { deletePostAction } from '@/actions/posts';
import { bookmarkPostAction } from '@/actions/bookmarks';

const mockLikePostAction = likePostAction as jest.MockedFunction<typeof likePostAction>;
const mockRepostPostAction = repostPostAction as jest.MockedFunction<typeof repostPostAction>;
const mockDeletePostAction = deletePostAction as jest.MockedFunction<typeof deletePostAction>;
const mockBookmarkPostAction = bookmarkPostAction as jest.MockedFunction<typeof bookmarkPostAction>;

const MOCK_POST: Post = {
  id: 'post-1',
  content: 'Meu post de teste',
  created_at: new Date('2024-01-15').toISOString(),
  user_id: 'uuid-author',
  image_url: null,
  parent_id: null,
  author: {
    id: 'uuid-author',
    user_name: 'joao',
    avatar_url: null,
  },
  _count: {
    likes: 5,
    reposts: 2,
    replies: 3,
  },
};

describe('PostCard', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    window.confirm = jest.fn().mockReturnValue(true);
  });

  describe('renderização', () => {
    it('deve renderizar o conteúdo do post', () => {
      render(<PostCard post={MOCK_POST} currentUserId="uuid-viewer" />);
      expect(screen.getByText('Meu post de teste')).toBeInTheDocument();
    });

    it('deve renderizar o nome do autor', () => {
      render(<PostCard post={MOCK_POST} currentUserId="uuid-viewer" />);
      expect(screen.getByText('joao')).toBeInTheDocument();
    });

    it('deve renderizar contagens de likes, reposts e replies', () => {
      render(<PostCard post={MOCK_POST} currentUserId="uuid-viewer" />);
      expect(screen.getByText('5')).toBeInTheDocument();
      expect(screen.getByText('2')).toBeInTheDocument();
      expect(screen.getByText('3')).toBeInTheDocument();
    });

    it('deve exibir inicial do autor quando avatar_url é null', () => {
      render(<PostCard post={MOCK_POST} currentUserId="uuid-viewer" />);
      expect(screen.getByText('J')).toBeInTheDocument();
    });

    it('deve exibir imagem do avatar quando avatar_url está presente', () => {
      const postWithAvatar = {
        ...MOCK_POST,
        author: { ...MOCK_POST.author, avatar_url: 'https://cdn.example.com/avatar.jpg' },
      };
      render(<PostCard post={postWithAvatar} currentUserId="uuid-viewer" />);
      expect(screen.getByAltText('joao')).toBeInTheDocument();
    });

    it('deve exibir imagem do post quando image_url está presente', () => {
      const postWithImage = { ...MOCK_POST, image_url: 'https://cdn.example.com/image.jpg' };
      render(<PostCard post={postWithImage} currentUserId="uuid-viewer" />);
      expect(screen.getByAltText('Imagem do post')).toBeInTheDocument();
    });

    it('não deve exibir botão de deletar para usuário que não é o autor', () => {
      render(<PostCard post={MOCK_POST} currentUserId="uuid-viewer" />);
      expect(screen.queryByTitle('Deletar post')).not.toBeInTheDocument();
    });

    it('deve exibir botão de deletar para o próprio autor', () => {
      render(<PostCard post={MOCK_POST} currentUserId="uuid-author" />);
      expect(screen.getByTitle('Deletar post')).toBeInTheDocument();
    });
  });

  describe('ação de like', () => {
    it('deve incrementar contagem de likes ao clicar', async () => {
      mockLikePostAction.mockResolvedValue({ liked: true });

      render(<PostCard post={MOCK_POST} currentUserId="uuid-viewer" />);
      const likeButton = screen.getByText('5').closest('button')!;
      fireEvent.click(likeButton);

      await waitFor(() => {
        expect(screen.getByText('6')).toBeInTheDocument();
      });
    });

    it('deve reverter contagem se likePostAction retornar erro', async () => {
      mockLikePostAction.mockResolvedValue({ error: 'Erro ao curtir' });

      render(<PostCard post={MOCK_POST} currentUserId="uuid-viewer" />);
      const likeButton = screen.getByText('5').closest('button')!;
      fireEvent.click(likeButton);

      await waitFor(() => {
        expect(screen.getByText('5')).toBeInTheDocument();
      });
    });

    it('deve chamar likePostAction com o ID do post', async () => {
      mockLikePostAction.mockResolvedValue({ liked: true });

      render(<PostCard post={MOCK_POST} currentUserId="uuid-viewer" />);
      const likeButton = screen.getByText('5').closest('button')!;
      fireEvent.click(likeButton);

      await waitFor(() => {
        expect(mockLikePostAction).toHaveBeenCalledWith('post-1');
      });
    });
  });

  describe('ação de repost', () => {
    it('deve incrementar contagem de reposts ao clicar', async () => {
      mockRepostPostAction.mockResolvedValue({ reposted: true });

      render(<PostCard post={MOCK_POST} currentUserId="uuid-viewer" />);
      const repostButton = screen.getByText('2').closest('button')!;
      fireEvent.click(repostButton);

      await waitFor(() => {
        expect(screen.getByText('3')).toBeInTheDocument();
      });
    });

    it('deve reverter se repostPostAction retornar erro', async () => {
      mockRepostPostAction.mockResolvedValue({ error: 'Erro ao repostar' });

      render(<PostCard post={MOCK_POST} currentUserId="uuid-viewer" />);
      const repostButton = screen.getByText('2').closest('button')!;
      fireEvent.click(repostButton);

      await waitFor(() => {
        expect(screen.getByText('2')).toBeInTheDocument();
      });
    });
  });

  describe('ação de bookmark', () => {
    it('deve chamar bookmarkPostAction ao clicar em salvar', async () => {
      mockBookmarkPostAction.mockResolvedValue({ bookmarked: true });

      render(<PostCard post={MOCK_POST} currentUserId="uuid-viewer" />);
      fireEvent.click(screen.getByTitle('Salvar post'));

      await waitFor(() => {
        expect(mockBookmarkPostAction).toHaveBeenCalledWith('post-1');
      });
    });

    it('deve atualizar título do botão de bookmark após salvar', async () => {
      mockBookmarkPostAction.mockResolvedValue({ bookmarked: true });

      render(<PostCard post={MOCK_POST} currentUserId="uuid-viewer" />);
      fireEvent.click(screen.getByTitle('Salvar post'));

      await waitFor(() => {
        expect(screen.getByTitle('Remover dos salvos')).toBeInTheDocument();
      });
    });
  });

  describe('ação de deletar', () => {
    it('deve confirmar antes de deletar', async () => {
      mockDeletePostAction.mockResolvedValue({ success: true });

      render(<PostCard post={MOCK_POST} currentUserId="uuid-author" />);
      fireEvent.click(screen.getByTitle('Deletar post'));

      expect(window.confirm).toHaveBeenCalledWith('Deletar este post?');
    });

    it('não deve deletar se usuário cancelar confirmação', async () => {
      window.confirm = jest.fn().mockReturnValue(false);

      render(<PostCard post={MOCK_POST} currentUserId="uuid-author" />);
      fireEvent.click(screen.getByTitle('Deletar post'));

      expect(mockDeletePostAction).not.toHaveBeenCalled();
    });

    it('deve chamar deletePostAction ao confirmar deleção', async () => {
      mockDeletePostAction.mockResolvedValue({ success: true });

      render(<PostCard post={MOCK_POST} currentUserId="uuid-author" />);
      fireEvent.click(screen.getByTitle('Deletar post'));

      await waitFor(() => {
        expect(mockDeletePostAction).toHaveBeenCalledWith('post-1');
      });
    });
  });
});
