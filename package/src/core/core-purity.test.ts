import fs from 'fs';
import path from 'path';

/**
 * core/ must stay framework-free so it can move into its own package later.
 * This test fails if any file in core/ imports React or Mantine.
 */
describe('core/ is framework-free', () => {
  const dir = __dirname;
  const files = fs.readdirSync(dir).filter((file) => /\.tsx?$/.test(file));

  it.each(files)('%s does not import react or @mantine', (file) => {
    const source = fs.readFileSync(path.join(dir, file), 'utf-8');
    expect(source).not.toMatch(/from\s+['"](react|react-dom|@mantine\/[^'"]+)(\/[^'"]*)?['"]/);
    expect(source).not.toMatch(/require\(\s*['"](react|react-dom|@mantine\/[^'"]+)['"]\s*\)/);
  });
});
