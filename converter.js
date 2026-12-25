// Text to phonetic conversion. No DOM access, so it also runs under Node for the tests.
const PhoneticConverter = (() => {
    'use strict';

    // Split into what a reader sees as single characters, so an emoji stays in one piece
    function splitCharacters(text) {
        if (typeof Intl !== 'undefined' && Intl.Segmenter) {
            return Array.from(new Intl.Segmenter().segment(text), part => part.segment);
        }
        return Array.from(text);
    }

    function stripAccents(char) {
        return char.normalize('NFD').replace(/\p{Mn}/gu, '');
    }

    function findWord(char, alphabet) {
        return alphabet[char]
            || alphabet[char.toUpperCase()]
            || alphabet[stripAccents(char).toUpperCase()];
    }

    // Returns a list of tokens: code { source, word }, unmapped { source }, space, newline
    function convert(text, alphabet) {
        const chars = splitCharacters(text.normalize('NFC').replace(/\r\n?/g, '\n'));
        // Letter groups such as the German "Sch", longest first
        const groups = Object.keys(alphabet)
            .filter(key => key.length > 1)
            .sort((a, b) => b.length - a.length);
        const tokens = [];

        for (let i = 0; i < chars.length;) {
            const group = groups.find(key =>
                chars.slice(i, i + key.length).join('').toUpperCase() === key.toUpperCase());
            const source = group ? chars.slice(i, i + group.length).join('') : chars[i];
            i += group ? group.length : 1;

            if (source === '\n') {
                tokens.push({ type: 'newline' });
            } else if (/^\s$/.test(source)) {
                tokens.push({ type: 'space' });
            } else {
                const word = group ? alphabet[group] : findWord(source, alphabet);
                tokens.push(word ? { type: 'code', source, word } : { type: 'unmapped', source });
            }
        }

        return tokens;
    }

    // Words in one line are separated by " · ", as on screen, because code words contain spaces
    function toPlainText(tokens) {
        const lines = [[[]]];

        for (const token of tokens) {
            const line = lines[lines.length - 1];
            if (token.type === 'newline') lines.push([[]]);
            else if (token.type === 'space') line.push([]);
            else line[line.length - 1].push(token.word || token.source);
        }

        return lines
            .map(line => line.filter(word => word.length).map(word => word.join(' ')).join(' · '))
            .join('\n');
    }

    return { convert, toPlainText };
})();

if (typeof module !== 'undefined') module.exports = PhoneticConverter;
