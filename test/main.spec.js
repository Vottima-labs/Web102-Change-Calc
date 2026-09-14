const { test, expect } = require('@playwright/test');
const http = require('http');
const nodeStatic = require('node-static');

const PORT = 8888;
const url = `http://localhost:${PORT}/public/index.html`;

let server;

test.setTimeout(5000);

test.beforeAll(async () => {
  const fileServer = new nodeStatic.Server('./', { cache: 0 });
  server = http.createServer((req, res) => {
    req.addListener('end', () => {
      fileServer.serve(req, res);
    }).resume();
  });

  await new Promise(resolve => server.listen(PORT, resolve));
});

test.afterAll(() => {
  server.close();
});


test.describe('Server Setup', () => {
  test('should load successfully', async ({ request }) => {
    const response = await request.get(url);
    expect(response.status()).toBe(200);
  });
});

test.describe('HTML', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(url);
  });

  test('should have an H1 with the text "Change Calculator"', async ({ page }) => {
    const heading = await page.locator('h1').textContent();
    expect(heading).toBe('Change Calculator');
  });

  test('should have an input with id="amount-due"', async ({ page }) => {
    await expect(page.locator('input#amount-due')).toHaveCount(1);
  });

  test('should have an input with id="amount-received"', async ({ page }) => {
    await expect(page.locator('input#amount-received')).toHaveCount(1);
  });

  test('should have a button with id="calculate-change"', async ({ page }) => {
    await expect(page.locator('button#calculate-change')).toHaveCount(1);
  });

  const outputIds = [
    'twenties-output',
    'tens-output',
    'fives-output',
    'dollars-output',
    'quarters-output',
    'dimes-output',
    'nickels-output',
    'pennies-output'
  ];

  for (const id of outputIds) {
    test(`should have a <p> tag with id="${id}"`, async ({ page }) => {
      const element = page.locator(`p#${id}`);
      await expect(element).toHaveCount(1);
    });
  }

  test('should allow typing into #amount-due', async ({ page }) => {
    await page.fill('#amount-due', '12.34');
    const value = await page.locator('#amount-due').inputValue();
    expect(value).toBe('12.34');
  });

  test('should allow typing into #amount-received', async ({ page }) => {
    await page.fill('#amount-received', '20');
    const value = await page.locator('#amount-received').inputValue();
    expect(value).toBe('20');
  });

  test('should trigger calculation when #calculate-change is clicked', async ({ page }) => {
    await page.fill('#amount-due', '10');
    await page.fill('#amount-received', '20');

    await page.click('#calculate-change');

    await expect(page.locator('#totalChange')).toHaveText(
      'Customer is owed $10.00'
    );

    await expect(page.locator('#tens-output')).toHaveText('1 Tens');
    await expect(page.locator('#dollars-output')).toHaveText('0 Dollars');
  });
});

test.describe('Integration', () => {
  const scenarios = [
    {
      due: '10.21',
      received: '20',
      expectedTotal: 'Customer is owed $9.79',
      expected: {
        twenties: '0 Twenties',
        tens: '0 Tens',
        fives: '1 Fives',
        dollars: '4 Dollars',
        quarters: '3 quarters',
        dimes: '0 dimes',
        nickels: '0 nickels',
        pennies: '4 pennies'
      }
    },
    {
      due: '13.34',
      received: '20',
      expectedTotal: 'Customer is owed $6.66',
      expected: {
        twenties: '0 Twenties',
        tens: '0 Tens',
        fives: '1 Fives',
        dollars: '1 Dollars',
        quarters: '2 quarters',
        dimes: '1 dimes',
        nickels: '1 nickels',
        pennies: '1 pennies'
      }
    },
    {
      due: '12.50',
      received: '50',
      expectedTotal: 'Customer is owed $37.50',
      expected: {
        twenties: '1 Twenties',
        tens: '1 Tens',
        fives: '1 Fives',
        dollars: '2 Dollars',
        quarters: '2 quarters',
        dimes: '0 dimes',
        nickels: '0 nickels',
        pennies: '0 pennies'
      }
    }
  ];

  for (const { due, received, expectedTotal, expected } of scenarios) {
    test(`should display correct change for $${received} received and $${due} due`, async ({ page }) => {
      await page.goto(url);

      await page.fill('#amount-received', received);
      await page.fill('#amount-due', due);

      await page.click('#calculate-change');

      await expect(page.locator('#totalChange')).toHaveText(expectedTotal);

      for (const [key, value] of Object.entries(expected)) {
        await expect(page.locator(`#${key}-output`)).toHaveText(value);
      }
    });
  }
});
