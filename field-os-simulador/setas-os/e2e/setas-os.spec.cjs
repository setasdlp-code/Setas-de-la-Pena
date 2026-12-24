'use strict';
const { skipIfAuthUnavailable } = require('./auth-policy.cjs');

const { test, expect } = require('@playwright/test');
const { expectDesktopWorkspace, expectDesktopIngredientScroll } = require('./formulator-layout-contract.cjs');

const APP = '/Setas%20OS%20v5.dc.html';

async function openApp(page, init = null) {
  skipIfAuthUnavailable(test);
  if (init) await page.addInitScript(init);
  await page.goto(APP);
  // No usar waitForLoadState('networkidle') aquí: Firebase Auth/Firestore
  // mantienen conexiones long-lived (listeners/long-polling) que impiden que
  // la red llegue a estar "idle", así que ese wait cuelga de forma
  // intermitente hasta el timeout en CI. La señal real de "app lista" es la
  // que ya comprobamos a continuación (auth-gate oculto, shell visible).
  const gate = page.locator('#setas-auth-gate');
  await gate.waitFor({ state: 'hidden', timeout: 7000 });
  await expect(page.locator('.app-shell')).toBeVisible();
  await page.locator('.rail-btn[data-workspace]:visible, .app-rail-mobile .rail-mobile-btn:visible').first().waitFor();
  await page.locator('main.app-main').waitFor({ state: 'visible' });
  // The shell can paint before its React application has mounted. Navigation
  // is safe only once the production workspace bridge is present.
  await expect(page.locator('main.app-main .app-workspace')).toBeVisible();
}

function workspaceButton(page, key) {
  return page.locator(`[data-workspace="${key}"]`);
}

function selectedContextTab(page) {
  return page.locator('.workspace-subnav [role="tab"][aria-selected="true"]');
}

function contextTab(page, name) {
  return page.locator('.workspace-subnav [role="tab"]', { hasText: name }).first();
}

function breadcrumb(page) {
  return page.locator('[data-testid="breadcrumb"]');
}

async function expectWorkspace(page, key, tabLabel) {
  await expect(workspaceButton(page, key)).toHaveAttribute('aria-current', 'page');
  await expect(page.locator('[data-workspace][aria-current="page"]')).toHaveCount(1);
  await expect(selectedContextTab(page)).toHaveCount(1);
  await expect(selectedContextTab(page)).toContainText(tabLabel);
  await expect(breadcrumb(page)).not.toHaveText('');
}

test.describe('desktop navigation contract', () => {
  test.beforeEach(async ({}, testInfo) => {
    test.skip(testInfo.project.name !== 'desktop-chromium', 'desktop-only behavioral suite');
  });

  test('four workspaces keep rail and contextual tab synchronized', async ({ page }) => {
    await openApp(page);

    await workspaceButton(page, 'formular').click();
    await expectWorkspace(page, 'formular', 'Formular');

    await workspaceButton(page, 'produccion').click();
    // Operario entra directamente a Preparar mezcla; roles elevados pueden ver Planificar.
    const selectedProduction = selectedContextTab(page);
    await expect(selectedProduction).toBeVisible();
    await expect(selectedProduction).toContainText(/Preparar mezcla|Planificar/);
    await expect(workspaceButton(page, 'produccion')).toHaveAttribute('aria-current', 'page');

    await workspaceButton(page, 'bitacora').click();
    await expectWorkspace(page, 'bitacora', 'Lotes');

    await workspaceButton(page, 'control').click();
    await expectWorkspace(page, 'control', 'Hoy');
  });

  test('internal React tab changes remain synchronized with shell navigation', async ({ page }) => {
    await openApp(page);

    await workspaceButton(page, 'formular').click();
    await contextTab(page, 'Recetario').click();
    await expectWorkspace(page, 'formular', 'Recetario');

    await contextTab(page, 'Formular').click();
    await expectWorkspace(page, 'formular', 'Formular');

    await workspaceButton(page, 'produccion').click();
    await contextTab(page, 'Bodega').click();
    await expectWorkspace(page, 'produccion', 'Bodega');

    await contextTab(page, 'Preparar mezcla').click();
    await expectWorkspace(page, 'produccion', 'Preparar mezcla');
  });

  test('loading a saved recipe from Recetario lands in Formulador', async ({ page }) => {
    await openApp(page, () => {
      localStorage.setItem('setas_v6', JSON.stringify([
        {
          id: 'e2e-recipe-1',
          name: 'E2E_RECETA_CARGADA',
          sKey: 'p_ostreatus_gris',
          date: '2026-08-19',
          recipe: [
            { id: 'paja_trigo', p: 80 },
            { id: 'salvado_trigo', p: 15 },
            { id: 'yeso', p: 2 },
            { id: 'carbonato_calcio', p: 3 },
          ],
        },
      ]));
    });

    await workspaceButton(page, 'formular').click();
    await contextTab(page, 'Recetario').click();
    await expectWorkspace(page, 'formular', 'Recetario');

    const card = page.locator('main.app-main [data-recipe-id="e2e-recipe-1"]');
    await expect(card).toBeVisible();
    await expect(card).toContainText('E2E_RECETA_CARGADA');
    await card.getByRole('button', { name: 'Cargar', exact: true }).click();
    // La cuenta E2E puede traer un borrador: entonces pide confirmar el reemplazo.
    const replace = page.getByRole('dialog', { name: 'Reemplazar borrador' });
    if (await replace.isVisible()) await replace.getByRole('button', { name: 'Reemplazar borrador' }).click();

    await expectWorkspace(page, 'formular', 'Formular');
    await expect(breadcrumb(page)).toContainText(/Formul/i);
    await expect(selectedContextTab(page)).not.toContainText('Recetario');
  });

  test('Formular opens on the active species inside the shell', async ({ page }) => {
    // Solo la parte que depende del shell autenticado. El recorrido completo
    // (evaluación en vivo, alta desde Catálogo, revisión unificada) vive en
    // e2e/formular-fresh-workspace.browser.cjs, sin red: esta cuenta E2E es
    // compartida y sincroniza su Bodega real, así que un test que edite la
    // receta aquí depende de lo que otras corridas dejaron en ella.
    await openApp(page, () => localStorage.setItem('sim_preselect_spp', 'p_ostreatus_gris'));
    await workspaceButton(page, 'formular').click();
    await contextTab(page, 'Formular').click();
    await expectWorkspace(page, 'formular', 'Formular');

    const species = page.locator('.form-species-context');
    await expect(species).toBeVisible();
    await expect(species).toContainText('Orellana Gris');
    await expect(page.locator('#formulator-review')).toContainText('Revisión y preparación');
    // expectDesktopWorkspace mide la evaluación en vivo: abrir su <details>.
    await page.getByTestId('form-review-gauges').locator('summary').click();
    await expect(page.locator('#recipe-live-evaluation')).toBeVisible();
    await expectDesktopWorkspace(page);
  });

  test('ingredient groups use the bounded desktop sidebar and collapse independently', async ({ page }) => {
    test.setTimeout(45000);
    await openApp(page);
    await workspaceButton(page, 'formular').click();
    await contextTab(page, 'Formular').click();
    await page.getByRole('button', { name: /Catálogo|Paleta completa/ }).first().click();

    const list = page.locator('#bl-ingredientes .ing-list');
    await expect(list).toBeVisible();
    await expectDesktopIngredientScroll(page);

    const headers = page.locator('.role-group-hdr');
    const headerCount = await headers.count();
    expect(headerCount).toBeGreaterThanOrEqual(4);
    const first = headers.nth(0);
    const second = headers.nth(1);
    await expect(first).toHaveAttribute('aria-expanded', 'true');
    await expect(second).toHaveAttribute('aria-expanded', 'true');

    await first.click();
    await expect(first).toBeVisible();
    await expect(first).toHaveAttribute('aria-expanded', 'false');
    await expect(second).toHaveAttribute('aria-expanded', 'true');

    await second.click();
    await expect(first).toHaveAttribute('aria-expanded', 'false');
    await expect(second).toHaveAttribute('aria-expanded', 'false');
    await expect(headers).toHaveCount(headerCount);

    await first.click();
    await expect(first).toHaveAttribute('aria-expanded', 'true');
    await expect(second).toHaveAttribute('aria-expanded', 'false');
  });

  test('repeated hostile navigation sequence does not accumulate stale state', async ({ page }) => {
    await openApp(page);

    for (let pass = 0; pass < 2; pass += 1) {
      await workspaceButton(page, 'formular').click();
      await contextTab(page, 'Recetario').click();
      await expectWorkspace(page, 'formular', 'Recetario');

      await workspaceButton(page, 'produccion').click();
      await contextTab(page, 'Bodega').click();
      await expectWorkspace(page, 'produccion', 'Bodega');

      await workspaceButton(page, 'bitacora').click();
      await expectWorkspace(page, 'bitacora', 'Lotes');

      await workspaceButton(page, 'control').click();
      await expectWorkspace(page, 'control', 'Hoy');

      await workspaceButton(page, 'formular').click();
      await expectWorkspace(page, 'formular', 'Formular');
      await expect(page.locator('body')).not.toContainText(/Cannot read|undefined is not|blank screen/i);
    }
  });

});

test.describe('mobile navigation contract', () => {
  test.beforeEach(async ({}, testInfo) => {
    test.skip(testInfo.project.name !== 'mobile-390', '390px mobile-only suite');
  });

  test('bottom rail has Criterio destinations and no horizontal scroll', async ({ page }) => {
    await openApp(page);

    const rail = page.locator('.app-rail-mobile');
    const destinations = rail.locator('.rail-mobile-btn');
    await expect(destinations).toHaveCount(5);

    const metrics = await page.evaluate(() => {
      const railEl = document.querySelector('.app-rail-mobile');
      const buttons = [...railEl.querySelectorAll('.rail-mobile-btn')];
      return {
        railScrollWidth: railEl.scrollWidth,
        railClientWidth: railEl.clientWidth,
        docScrollWidth: document.documentElement.scrollWidth,
        viewportWidth: window.innerWidth,
        buttons: buttons.map(b => {
          const r = b.getBoundingClientRect();
          return { left: r.left, right: r.right, width: r.width, top: r.top, bottom: r.bottom };
        }),
      };
    });

    expect(metrics.railScrollWidth).toBeLessThanOrEqual(metrics.railClientWidth + 1);
    expect(metrics.docScrollWidth).toBeLessThanOrEqual(metrics.viewportWidth + 1);
    for (const r of metrics.buttons) {
      expect(r.width).toBeGreaterThan(0);
      expect(r.left).toBeGreaterThanOrEqual(-1);
      expect(r.right).toBeLessThanOrEqual(metrics.viewportWidth + 1);
    }
  });

  test('Formular omits the species bridge and remaining bridges never overlap the bottom rail', async ({ page }) => {
    await openApp(page);
    await page.locator('.app-rail-mobile [data-dest="mas"]').click();
    const formularBtn = page.locator('#mobile-more-panel [data-action="formular"], .rail-flyout-item:has-text("Formular")');
    if (await formularBtn.count()) {
      await formularBtn.first().click();
    }

    const bridge = page.locator('.species-bridge');
    await expect(bridge).toHaveCount(0);

    const overlap = await page.evaluate(() => {
      const a = document.querySelector('.species-bridge')?.getBoundingClientRect();
      const b = document.querySelector('.app-rail-mobile')?.getBoundingClientRect();
      if (!a || !b) return null;
      const width = Math.max(0, Math.min(a.right, b.right) - Math.max(a.left, b.left));
      const height = Math.max(0, Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top));
      return width * height;
    });

    if (overlap !== null) {
      expect(overlap).toBe(0);
    }
  });
});
