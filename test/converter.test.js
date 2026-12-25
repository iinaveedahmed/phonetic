'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const db = require('../dictionary.js');
const { convert, toPlainText } = require('../converter.js');

const NATO = db['NATO & International Aviation'];
const say = (text, alphabet) => toPlainText(convert(text, alphabet));

test('converts letters regardless of case', () => {
    assert.equal(say('aBc', NATO), 'Alfa Bravo Charlie');
});

test('converts digits', () => {
    assert.equal(say('BA4821', NATO), 'Bravo Alfa Fower Eight Two One');
});

test('every alphabet covers A-Z and 0-9', () => {
    for (const [name, alphabet] of Object.entries(db)) {
        for (const char of 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789') {
            assert.ok(alphabet[char]?.trim(), `${name} is missing ${char}`);
        }
    }
});

test('copied text keeps word breaks', () => {
    assert.equal(say('AB C', NATO), 'Alfa Bravo · Charlie');
});

test('copied text keeps line breaks', () => {
    assert.equal(say('AB\nC', NATO), 'Alfa Bravo\nCharlie');
});

test('matches the longest letter group first', () => {
    assert.equal(say('Schach', db.German), 'Schule Anton Charlotte');
    assert.equal(say('Llama', db.Spanish), 'Llobregat Antonio Madrid Antonio');
});

test('letter groups do not apply to alphabets without them', () => {
    assert.equal(say('ch', NATO), 'Charlie Hotel');
});

test('uses the accented entry when the alphabet has one', () => {
    assert.equal(say('é', db.French), 'Émile');
});

test('accented letters fall back to the base letter', () => {
    assert.equal(say('é', NATO), 'Echo');
});

test('decomposed accents behave like composed ones', () => {
    assert.equal(say('e\u0301', db.French), 'Émile');
});

test('converts German sharp s', () => {
    assert.equal(say('ß', db.German), 'Eszett');
});

test('keeps an emoji in one piece as an unmapped token', () => {
    assert.deepEqual(convert('👍🏽', NATO), [{ type: 'unmapped', source: '👍🏽' }]);
});

test('keeps punctuation as an unmapped token', () => {
    assert.deepEqual(convert('-', NATO), [{ type: 'unmapped', source: '-' }]);
});

test('uses the official ICAO spellings', () => {
    assert.equal(say('JW', NATO), 'Juliett Whiskey');
});

test('spells Sugar correctly in the RAF alphabet', () => {
    assert.equal(db['RAF 1942-43'].S, 'Sugar');
});

test('manifest icons and start_url resolve inside the project', () => {
    const root = path.join(__dirname, '..');
    const base = 'https://example.test/phonetic/';
    const manifestUrl = new URL('asst/manifest.json', base);
    const manifest = JSON.parse(fs.readFileSync(path.join(root, 'asst/manifest.json'), 'utf8'));

    assert.equal(new URL(manifest.start_url, manifestUrl).href, base);
    for (const { src } of manifest.icons) {
        const { href } = new URL(src, manifestUrl);
        assert.ok(href.startsWith(base), `${src} is outside the project`);
        assert.ok(fs.existsSync(path.join(root, href.slice(base.length))), `${src} does not exist`);
    }
});
