# Playwright QA Testing Setup for MeetWite

## Quick Start

### Install Dependencies
```bash
npm install -D @playwright/test
npx playwright install --with-deps chromium
```

### Run Tests
```bash
# Start dev server (or Playwright will start it automatically)
npm run dev

# In another terminal, run tests
npx playwright test

# View results
npx playwright show-report
```

## File Structure
```
meetwite-app/
├── playwright.config.ts          # Main configuration
├── e2e/
│   └── happy-path.spec.ts        # 12 smoke tests
└── PLAYWRIGHT_SETUP.md           # This file
```

## Test Coverage

The test suite includes 12 smoke tests covering:

1. **Homepage** - Loads and displays navbar
2. **Onboarding** - Page loads with content
3. **Browse** - Shows profile list
4. **Profile** - User profile page
5. **Profile Detail** - Dynamic profile by ID
6. **Navigation** - Page-to-page linking works
7. **Booking Flow** - Booking page by user ID
8. **Meetings** - Lists user meetings
9. **Ratings** - Lists ratings
10. **Rating Detail** - Rating form by meeting ID
11. **Notifications** - Notifications page
12. **Settings** - Settings page

## Configuration

**Browser:** Chromium (Chrome equivalent)
**Base URL:** http://localhost:3000
**Screenshots:** Captured on test failure
**Parallel:** Enabled in dev, sequential in CI
**Reporter:** HTML report + console list

## Running Tests

### All Tests
```bash
npx playwright test
```

### Specific Test
```bash
npx playwright test -g "Homepage loads correctly"
```

### UI Mode (Interactive)
```bash
npx playwright test --ui
```

### Debug Mode
```bash
npx playwright test --debug
```

### With Video/Screenshots
```bash
npx playwright test --headed
```

### CI Mode
```bash
CI=true npx playwright test
```

## Viewing Results

```bash
# Generate and open HTML report
npx playwright show-report

# Report location: playwright-report/index.html
```

## Test Patterns Used

- `page.goto(url)` - Navigate to pages
- `page.waitForLoadState('networkidle')` - Wait for page load
- `page.locator(selector)` - Find elements
- `expect(element).toBeTruthy()` - Verify existence
- `expect(page).toHaveURL(pattern)` - Verify URL
- `expect(element).toBeVisible()` - Verify visibility

## Troubleshooting

### Tests won't run
- Ensure `npm install` completed successfully
- Run `npx playwright install --with-deps chromium`
- Check that port 3000 is available

### Module not found errors
- Run `npm install` to restore dependencies
- Check that all source files exist in `src/`

### Screenshot/Video issues
- Ensure you have disk space
- Check `test-results/` directory for artifacts

## Integration with CI/CD

Set `CI=true` environment variable for CI mode:
```bash
CI=true npx playwright test
```

Or in GitHub Actions:
```yaml
- name: Run tests
  run: npx playwright test
  env:
    CI: true
```

## Next Steps

1. Ensure app builds: `npm run build`
2. Install Playwright: `npm install -D @playwright/test`
3. Run tests: `npx playwright test`
4. View report: `npx playwright show-report`

For more info: https://playwright.dev
