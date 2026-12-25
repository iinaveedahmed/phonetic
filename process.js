// Page behaviour. Conversion itself lives in converter.js, the alphabets in dictionary.js.
(() => {
    'use strict';

    const DEFAULT_ALPHABET = 'NATO & International Aviation';
    const UPDATE_DELAY = 150;
    const EXAMPLE_TEXT = 'HELLO'; // Shown dimmed until something is typed
    const FLIP_STAGGER = 45;
    const MAX_FLIP_DELAY = 900; // Keeps long pasted text from taking ages to appear
    const ANNOUNCE_DELAY = 1000; // Wait for a pause in typing before screen readers speak

    const textInput = document.getElementById('text');
    const alphabetSelect = document.getElementById('type');
    const resultBox = document.getElementById('result');
    const copyButton = document.getElementById('copy-btn');
    const copyIcon = document.getElementById('copy-icon');
    const copyLabel = document.getElementById('copy-label');
    const announcer = document.getElementById('announcer');
    const status = document.getElementById('status');

    let tokens = [];
    let shownKeys = []; // One per element on the board, in order
    let updateTimer;
    let announceTimer;
    let copiedTimer;
    let notificationTimer;

    function createElement(tag, className, text) {
        const element = document.createElement(tag);
        if (className) element.className = className;
        if (text !== undefined) element.textContent = text;
        return element;
    }

    function createIcon(name) {
        const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
        const use = document.createElementNS('http://www.w3.org/2000/svg', 'use');
        svg.setAttribute('class', 'icon');
        svg.setAttribute('aria-hidden', 'true');
        use.setAttribute('href', `#icon-${name}`);
        svg.append(use);
        return svg;
    }

    function announce(message, delay = 0) {
        clearTimeout(announceTimer);
        announceTimer = setTimeout(() => { announcer.textContent = message; }, delay);
    }

    function createTokenElement(token) {
        if (token.type === 'newline') return createElement('span', 'line-break');
        if (token.type === 'space') return createElement('span', 'gap');

        const flap = createElement('span', token.word ? 'flap' : 'flap unmapped');
        flap.append(createElement('span', 'flap-char', token.source));
        if (token.word) flap.append(createElement('span', 'flap-word', token.word));
        else flap.title = 'No phonetic equivalent';
        return flap;
    }

    // Replaces only the part of the board that changed, so flaps already showing don't flip again
    function renderBoard(shownTokens) {
        const keys = shownTokens.map(token => JSON.stringify(token));
        const shortest = Math.min(keys.length, shownKeys.length);
        let start = 0;
        while (start < shortest && keys[start] === shownKeys[start]) start++;
        let end = 0;
        while (end < shortest - start && keys.at(-1 - end) === shownKeys.at(-1 - end)) end++;

        const added = shownTokens.slice(start, keys.length - end).map(createTokenElement);
        added.forEach((element, index) => {
            element.style.setProperty('--delay', `${Math.min(index * FLIP_STAGGER, MAX_FLIP_DELAY)}ms`);
        });

        const current = Array.from(resultBox.children);
        const next = current[current.length - end] || null;
        current.slice(start, current.length - end).forEach(element => element.remove());
        added.forEach(element => resultBox.insertBefore(element, next));
        shownKeys = keys;
    }

    function describeCounts() {
        const converted = tokens.filter(token => token.type === 'code')
            .reduce((total, token) => total + token.source.length, 0);
        const unmapped = tokens.filter(token => token.type === 'unmapped').length;
        const summary = `${converted} character${converted === 1 ? '' : 's'} converted`;
        return unmapped ? `${summary}, ${unmapped} without an equivalent` : summary;
    }

    function updateResult() {
        const text = textInput.value.trim();
        const alphabet = db[alphabetSelect.value];
        const isExample = text === '';
        tokens = PhoneticConverter.convert(text, alphabet);

        renderBoard(isExample ? PhoneticConverter.convert(EXAMPLE_TEXT, alphabet) : tokens);
        resultBox.classList.toggle('is-example', isExample);
        copyButton.hidden = isExample;
        status.textContent = isExample ? `For example, ${EXAMPLE_TEXT}` : describeCounts();
        announce(PhoneticConverter.toPlainText(tokens), ANNOUNCE_DELAY);
    }

    function showError(message) {
        document.querySelector('.notification')?.remove();
        clearTimeout(notificationTimer);

        const notification = createElement('div', 'notification');
        notification.append(createIcon('alert'), createElement('span', '', message));
        document.body.append(notification);
        announce(message);

        setTimeout(() => notification.classList.add('show'), 10);
        notificationTimer = setTimeout(() => {
            notification.classList.remove('show');
            setTimeout(() => notification.remove(), 300);
        }, 3000);
    }

    function setCopied(copied) {
        copyButton.classList.toggle('copied', copied);
        copyIcon.setAttribute('href', copied ? '#icon-check' : '#icon-copy');
        copyLabel.textContent = copied ? 'Copied' : 'Copy';
    }

    // For browsers or insecure pages without the Clipboard API
    function legacyCopy(text) {
        const previousFocus = document.activeElement;
        const helper = createElement('textarea', 'sr-only');
        helper.value = text;
        document.body.append(helper);
        helper.select();
        const succeeded = document.execCommand('copy');
        helper.remove();
        previousFocus?.focus();
        if (!succeeded) throw new Error('Copy command was rejected');
    }

    async function copyResult() {
        if (tokens.length === 0) return;
        const text = PhoneticConverter.toPlainText(tokens);

        try {
            if (navigator.clipboard && window.isSecureContext) {
                await navigator.clipboard.writeText(text);
            } else {
                legacyCopy(text);
            }
        } catch (error) {
            console.error('Failed to copy:', error);
            showError('Could not copy. Select the words and copy them instead.');
            return;
        }

        announce('Copied to clipboard');
        setCopied(true);
        clearTimeout(copiedTimer);
        copiedTimer = setTimeout(() => setCopied(false), 2000);
    }

    function handleShortcut(event) {
        if (!(event.ctrlKey || event.metaKey) || event.shiftKey || event.altKey) return;
        const key = event.key.toLowerCase();

        if (key === 'k') {
            event.preventDefault();
            textInput.focus();
        } else if (key === 'c' && document.activeElement === resultBox
            && window.getSelection().isCollapsed) {
            // With part of the result selected, the browser's own copy is what the user wants
            event.preventDefault();
            copyResult();
        }
    }

    for (const name of Object.keys(db)) {
        alphabetSelect.add(new Option(name, name));
    }
    alphabetSelect.value = DEFAULT_ALPHABET;

    textInput.addEventListener('input', () => {
        clearTimeout(updateTimer);
        updateTimer = setTimeout(updateResult, UPDATE_DELAY);
    });
    alphabetSelect.addEventListener('change', updateResult);
    copyButton.addEventListener('click', copyResult);
    for (const example of document.querySelectorAll('.example')) {
        example.addEventListener('click', () => {
            textInput.value = example.dataset.text;
            updateResult();
        });
    }
    document.addEventListener('keydown', handleShortcut);

    updateResult(); // The browser may have restored text after a reload
})();
