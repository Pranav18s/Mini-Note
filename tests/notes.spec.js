import { test, expect } from '@playwright/test';

test('homepage loads successfully', async ({ page }) => {
  await page.goto('/');

  await expect(page.locator('body')).toBeVisible();
  await expect(page).toHaveTitle(/.+/);
});

test('create note button is disabled when fields are empty', async ({ page }) => {
  await page.goto('/');

  await page.getByRole('button', { name: 'New note' }).click();

  await expect(
    page.getByRole('button', { name: 'Create note' })
  ).toBeDisabled();
});

test('create, edit, search and delete a note', async ({ page }) => {
  await page.goto('/');

  // CREATE
  await page.getByRole('button', { name: 'New note' }).click();

  await page.getByPlaceholder('Title').fill('Playwright Test Note');

  await page.getByPlaceholder('Write something...').fill('Testing CRUD operations');

  await page.getByRole('button', { name: 'Create note' }).click();

  await expect(page.getByText('Playwright Test Note')).toBeVisible();

  // EDIT THE SPECIFIC NOTE WE CREATED
  const note = page.locator('article.note-card').filter({
    hasText: 'Playwright Test Note',
  });

  await note.getByRole('button', { name: 'Edit note' }).click();

  await page.getByPlaceholder('Title').fill('Updated Playwright Test');

  await page.getByPlaceholder('Write something...').fill('Updated content');

  await page.getByRole('button', { name: 'Save changes' }).click();

  await expect(page.getByText('Updated Playwright Test')).toBeVisible();

  // SEARCH
  await page.getByRole('textbox', { name: 'Search notes' }).fill('Updated Playwright Test');

  await expect(page.getByText('Updated Playwright Test')).toBeVisible();

  // DELETE
  const updatedNote = page.locator('article.note-card').filter({
    hasText: 'Updated Playwright Test',
  });

  page.on('dialog', (dialog) => dialog.accept());

  await updatedNote.getByRole('button', { name: 'Delete note' }).click();

  await expect(page.getByText('Updated Playwright Test')).not.toBeVisible();
});