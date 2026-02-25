import { test, expect } from '@playwright/test';

test.describe('Autenticação', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/login');
  });

  test('deve exibir o formulário de login', async ({ page }) => {
    await expect(page.getByRole('heading', { name: /entrar/i })).toBeVisible();
    await expect(page.getByLabel(/email/i)).toBeVisible();
    await expect(page.getByLabel(/senha/i)).toBeVisible();
    await expect(page.getByRole('button', { name: /entrar/i })).toBeVisible();
  });

  test('deve exibir link para cadastro', async ({ page }) => {
    await expect(page.getByRole('link', { name: /criar conta/i })).toBeVisible();
  });

  test('deve navegar para a página de cadastro', async ({ page }) => {
    await page.getByRole('link', { name: /criar conta/i }).click();
    await expect(page).toHaveURL(/\/register/);
  });

  test('deve exibir erro ao enviar credenciais inválidas', async ({ page }) => {
    await page.getByLabel(/email/i).fill('invalido@test.com');
    await page.getByLabel(/senha/i).fill('senhaerrada');
    await page.getByRole('button', { name: /entrar/i }).click();

    await expect(page.getByRole('alert')).toBeVisible({ timeout: 5000 });
  });

  test('deve exibir o formulário de cadastro', async ({ page }) => {
    await page.goto('/register');
    await expect(page.getByLabel(/nome de usuário/i)).toBeVisible();
    await expect(page.getByLabel(/email/i)).toBeVisible();
    await expect(page.getByLabel(/senha/i)).toBeVisible();
  });

  test('deve redirecionar para login ao acessar rota protegida sem autenticação', async ({ page }) => {
    await page.goto('/');
    await expect(page).toHaveURL(/\/login/);
  });
});
