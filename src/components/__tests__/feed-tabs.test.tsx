import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import FeedTabs from '../feed-tabs';
import type { Post } from '@/types';

jest.mock('next/navigation', () => ({
  useSearchParams: jest.fn(),
}));

jest.mock('next/link', () => {
  return function MockLink({ children, href }: { children: React.ReactNode; href: string }) {
    return <a href={href}>{children}</a>;
  };
});

jest.mock('@/actions/posts', () => ({
  getFeedAction: jest.fn(),
  getExploreAction: jest.fn(),
}));

jest.mock('../post-card', () => {
  return function MockPostCard({ post }: { post: Post }) {
    return <article data-testid="post-card">{post.content}</article>;
  };
});

import { useSearchParams } from 'next/navigation';
import { getFeedAction, getExploreAction } from '@/actions/posts';

const mockUseSearchParams = useSearchParams as jest.MockedFunction<typeof useSearchParams>;
const mockGetFeedAction = getFeedAction as jest.MockedFunction<typeof getFeedAction>;
const mockGetExploreAction = getExploreAction as jest.MockedFunction<typeof getExploreAction>;

const MOCK_POSTS: Post[] = [
  {
    id: 'post-1',
    content: 'Post de exploração',
    created_at: new Date().toISOString(),
    user_id: 'uuid-2',
    image_url: null,
    parent_id: null,
    author: { id: 'uuid-2', user_name: 'alice', avatar_url: null },
    _count: { likes: 1, reposts: 0, replies: 0 },
  },
];

function mockSearchParams(tab?: string) {
  const params = new URLSearchParams(tab ? `tab=${tab}` : '');
  mockUseSearchParams.mockReturnValue(params as ReturnType<typeof useSearchParams>);
}

describe('FeedTabs', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('renderização das abas', () => {
    it('deve renderizar as abas "Para você" e "Seguindo"', async () => {
      mockSearchParams();
      mockGetExploreAction.mockResolvedValue([]);

      render(<FeedTabs userId="uuid-1" />);

      expect(screen.getByText('Para você')).toBeInTheDocument();
      expect(screen.getByText('Seguindo')).toBeInTheDocument();
    });

    it('deve destacar aba "Para você" por padrão', async () => {
      mockSearchParams();
      mockGetExploreAction.mockResolvedValue([]);

      render(<FeedTabs userId="uuid-1" />);

      const foryouLink = screen.getByText('Para você').closest('a')!;
      expect(foryouLink).toHaveClass('border-sky-500');
    });

    it('deve destacar aba "Seguindo" quando tab=following', async () => {
      mockSearchParams('following');
      mockGetFeedAction.mockResolvedValue([]);

      render(<FeedTabs userId="uuid-1" />);

      const followingLink = screen.getByText('Seguindo').closest('a')!;
      expect(followingLink).toHaveClass('border-sky-500');
    });
  });

  describe('carregamento do feed', () => {
    it('deve mostrar skeleton durante o carregamento inicial', () => {
      mockSearchParams();
      mockGetExploreAction.mockImplementation(
        () => new Promise((resolve) => setTimeout(() => resolve([]), 500)),
      );

      render(<FeedTabs userId="uuid-1" />);

      expect(screen.getByRole('region', { hidden: true }) || document.querySelector('.animate-pulse')).toBeTruthy();
    });

    it('deve chamar getExploreAction na aba "Para você"', async () => {
      mockSearchParams();
      mockGetExploreAction.mockResolvedValue(MOCK_POSTS);

      render(<FeedTabs userId="uuid-1" />);

      await waitFor(() => {
        expect(mockGetExploreAction).toHaveBeenCalled();
      });
    });

    it('deve chamar getFeedAction com userId na aba "Seguindo"', async () => {
      mockSearchParams('following');
      mockGetFeedAction.mockResolvedValue(MOCK_POSTS);

      render(<FeedTabs userId="uuid-user-1" />);

      await waitFor(() => {
        expect(mockGetFeedAction).toHaveBeenCalledWith('uuid-user-1');
      });
    });

    it('deve renderizar posts após carregamento', async () => {
      mockSearchParams();
      mockGetExploreAction.mockResolvedValue(MOCK_POSTS);

      render(<FeedTabs userId="uuid-1" />);

      await waitFor(() => {
        expect(screen.getAllByTestId('post-card')).toHaveLength(1);
        expect(screen.getByText('Post de exploração')).toBeInTheDocument();
      });
    });

    it('deve exibir mensagem de feed vazio na aba "Para você"', async () => {
      mockSearchParams();
      mockGetExploreAction.mockResolvedValue([]);

      render(<FeedTabs userId="uuid-1" />);

      await waitFor(() => {
        expect(screen.getByText('Nenhum post ainda')).toBeInTheDocument();
      });
    });

    it('deve exibir mensagem de feed vazio na aba "Seguindo"', async () => {
      mockSearchParams('following');
      mockGetFeedAction.mockResolvedValue([]);

      render(<FeedTabs userId="uuid-1" />);

      await waitFor(() => {
        expect(screen.getByText('Seu feed está vazio')).toBeInTheDocument();
      });
    });
  });
});
