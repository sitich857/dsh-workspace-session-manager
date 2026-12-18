import test from 'node:test';
import assert from 'node:assert/strict';
import { access, readFile } from 'node:fs/promises';

const root = new URL('..', import.meta.url);
const readJson = async path => JSON.parse(await readFile(new URL(path, root), 'utf8'));
const pkg = await readJson('package.json');

test('manifest declares the DSH bundle and its runtime entry points exist', async () => {
  assert.equal(pkg.dsh.bundle.patch, './cordis.patch.yml');
  assert.equal(pkg.dsh.client.platform, 'web');
  for (const path of [
    pkg.dsh.bundle.patch,
    pkg.exports['.'],
    pkg.exports['./client'],
    pkg.exports['./icon'],
  ]) {
    assert.equal(typeof path, 'string');
    await access(new URL(path, root));
  }
  assert.equal(typeof pkg.engines.dsh, 'string');
  assert.ok(pkg.engines.dsh.length > 0);
});

test('every literal files entry exists in the repository', async () => {
  assert.ok(Array.isArray(pkg.files));
  for (const entry of pkg.files) {
    if (entry.includes('*')) continue;
    await access(new URL(entry, root));
  }
});

test('each locale has display metadata and a detail image beside its document', async () => {
  for (const language of ['en', 'zh']) {
    const { meta } = await readJson(`locale/${language}.json`);
    assert.ok(meta.title);
    assert.ok(meta.description);
    assert.match(meta.detail, /\.md$/);

    const documentUrl = new URL(meta.detail, root);
    const detail = await readFile(documentUrl, 'utf8');
    const image = detail.match(/^!\[[^\]]+\]\(([^)]+)\)/m);
    assert.ok(image, `${language} detail has a feature image`);
    await access(new URL(image[1], documentUrl));
  }
});
