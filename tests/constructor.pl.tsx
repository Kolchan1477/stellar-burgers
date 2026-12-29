import { expect, test } from '@playwright/test';
import path from 'node:path';

const backendHar = path.join(process.cwd(), 'tests', 'hars', 'stellar-burgers.har');

async function openConstructor(page: import('@playwright/test').Page): Promise<void> {
  await page.routeFromHAR(backendHar, {
    url: '**/api/**',
    update: false,
    notFound: 'abort',
  });
  await page.goto('/');
  await expect(page.getByText('Флюоресцентная булка R2-D3')).toBeVisible();
}

async function addIngredient(page: import('@playwright/test').Page, name: string): Promise<void> {
  await page
    .getByRole('listitem')
    .filter({ has: page.getByText(name, { exact: true }) })
    .getByRole('button', { name: 'Добавить' })
    .click();
}

test.describe('Конструктор бургера', () => {
  test('добавляет булку и начинку в конструктор', async ({ page }) => {
    await openConstructor(page);

    await addIngredient(page, 'Флюоресцентная булка R2-D3');
    await addIngredient(page, 'Говяжий метеорит (отбивная)');

    const constructor = page.getByTestId('constructor');

    await expect(constructor.getByText('Флюоресцентная булка R2-D3 (верх)')).toBeVisible();
    await expect(constructor.getByText('Говяжий метеорит (отбивная)')).toBeVisible();
  });
});

test.describe('Модальное окно ингредиента', () => {
  test('открывается и отображает данные ингредиента, по которому выполнен клик', async ({
    page,
  }) => {
    await openConstructor(page);

    await page.getByText('Флюоресцентная булка R2-D3', { exact: true }).click();

    const modal = page.getByTestId('modal');
    await expect(modal).toBeVisible();
    await expect(modal.getByRole('heading', { name: 'Детали ингредиента' })).toBeVisible();
    await expect(modal.getByRole('heading', { name: 'Флюоресцентная булка R2-D3' })).toBeVisible();
    await expect(modal.getByText('643', { exact: true })).toBeVisible();
  });

  test('закрывается по кнопке-крестик', async ({ page }) => {
    await openConstructor(page);

    await page.getByText('Флюоресцентная булка R2-D3', { exact: true }).click();
    const modal = page.getByTestId('modal');
    await expect(modal).toBeVisible();

    await modal.getByRole('button', { name: 'Закрыть' }).click();
    await expect(modal).toBeHidden();
  });

  test('закрывается по клику на оверлей', async ({ page }) => {
    await openConstructor(page);

    await page.getByText('Флюоресцентная булка R2-D3', { exact: true }).click();
    const modal = page.getByTestId('modal');
    await expect(modal).toBeVisible();

    await page.getByTestId('modal-overlay').click({ position: { x: 1, y: 1 } });
    await expect(modal).toBeHidden();
  });
});

test.describe('Создание заказа', () => {
  test('отображает верный номер заказа и очищает конструктор после оформления', async ({
    page,
    context,
  }) => {
    await context.addCookies([
      {
        name: 'accessToken',
        value: 'Bearer mock-access-token',
        domain: 'localhost',
        path: '/',
      },
    ]);
    await page.addInitScript(() => localStorage.setItem('refreshToken', 'mock-refresh-token'));
    await openConstructor(page);

    await addIngredient(page, 'Флюоресцентная булка R2-D3');
    await addIngredient(page, 'Говяжий метеорит (отбивная)');
    await page.getByRole('button', { name: 'Оформить заказ' }).click();

    const modal = page.getByTestId('modal');
    await expect(modal).toBeVisible();
    await expect(modal.getByText('12345', { exact: true })).toBeVisible();

    await expect(page.getByText('Выберите булки').first()).toBeVisible();
    await expect(page.getByText('Выберите начинку')).toBeVisible();

    await modal.getByRole('button', { name: 'Закрыть' }).click();
    await expect(modal).toBeHidden();
  });
});
