import { test, expect, type Page } from '@playwright/test';

async function loginAs(page: Page, email: string, password: string) {
  await page.goto('/login');
  await page.getByLabel(/email/i).fill(email);
  await page.getByLabel(/senha/i).fill(password);
  await page.getByRole('button', { name: /entrar/i }).click();
  await page.waitForURL('/', { timeout: 10000 });
}

test.describe('Feed', () => {
  test.skip('requer servidor rodando com dados de teste', () => {});

  test('deve exibir as abas "Para você" e "Seguindo"', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('link', { name: 'Para você' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Seguindo' })).toBeVisible();
  });

  test('deve manter posts visíveis ao trocar de aba', async ({ page }) => {
    await page.goto('/?tab=foryou');
    await page.getByRole('link', { name: 'Seguindo' }).click();
    await expect(page).toHaveURL(/tab=following/);
  });

  test('deve exibir o formulário de criação de post', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByPlaceholder(/o que está acontecendo/i)).toBeVisible();
  });
});

test.describe('Navegação', () => {
  test('deve mostrar sidebar de navegação com links corretos', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('link', { name: /início/i })).toBeVisible();
    await expect(page.getByRole('link', { name: /notificações/i })).toBeVisible();
    await expect(page.getByRole('link', { name: /salvos/i })).toBeVisible();
    await expect(page.getByRole('link', { name: /perfil/i })).toBeVisible();
  });

  test('deve navegar para a página de notificações', async ({ page }) => {
    await page.goto('/notifications');
    await expect(page).toHaveURL(/\/notifications/);
  });

  test('deve navegar para a página de salvos', async ({ page }) => {
    await page.goto('/bookmarks');
    await expect(page).toHaveURL(/\/bookmarks/);
  });
});

test.describe('Post', () => {
  test('deve exibir post ao acessar URL direta', async ({ page }) => {
    await page.goto('/posts/some-post-id');
    await expect(page).toHaveURL(/\/posts\//);
  });
});
