document.addEventListener('DOMContentLoaded', () => {
    const sourceLangSelect = document.getElementById('source-lang');
    const targetLangSelect = document.getElementById('target-lang');
    const sourceText = document.getElementById('source-text');
    const targetText = document.getElementById('target-text');
    const translateBtn = document.getElementById('translate-btn');
    const swapBtn = document.getElementById('swap-btn');
    const clearBtn = document.getElementById('clear-btn');
    const charCountVal = document.getElementById('char-count-val');
    const loader = document.getElementById('loader');
    const statusMsg = document.getElementById('status-msg');
    const toast = document.getElementById('toast');

    // Action buttons
    const speakSourceBtn = document.getElementById('speak-source');
    const speakTargetBtn = document.getElementById('speak-target');
    const copySourceBtn = document.getElementById('copy-source');
    const copyTargetBtn = document.getElementById('copy-target');

    // Populate language dropdowns
    function populateLanguages() {
        for (let langCode in languages) {
            const langName = languages[langCode];
            
            // Source default: English
            let sourceOption = `<option value="${langCode}" ${langCode === 'en-GB' ? 'selected' : ''}>${langName}</option>`;
            sourceLangSelect.insertAdjacentHTML('beforeend', sourceOption);
            
            // Target default: Spanish
            let targetOption = `<option value="${langCode}" ${langCode === 'es-ES' ? 'selected' : ''}>${langName}</option>`;
            targetLangSelect.insertAdjacentHTML('beforeend', targetOption);
        }
    }

    populateLanguages();

    // Character counter
    sourceText.addEventListener('input', () => {
        let content = sourceText.value;
        if (content.length > 500) {
            sourceText.value = content.substring(0, 500);
        }
        charCountVal.textContent = sourceText.value.length;
    });

    // Clear input
    clearBtn.addEventListener('click', () => {
        sourceText.value = '';
        targetText.value = '';
        charCountVal.textContent = '0';
        statusMsg.textContent = '';
    });

    // Swap languages
    swapBtn.addEventListener('click', () => {
        // Swap select values
        let tempLang = sourceLangSelect.value;
        sourceLangSelect.value = targetLangSelect.value;
        targetLangSelect.value = tempLang;

        // Swap text content
        let tempText = sourceText.value;
        sourceText.value = targetText.value;
        targetText.value = tempText;

        // Update char count
        charCountVal.textContent = sourceText.value.length;
    });

    // Translation Logic
    translateBtn.addEventListener('click', async () => {
        let text = sourceText.value.trim();
        let translateFrom = sourceLangSelect.value;
        let translateTo = targetLangSelect.value;

        if (!text) {
            targetText.value = '';
            statusMsg.textContent = 'Please enter text to translate.';
            return;
        }

        targetText.value = '';
        loader.classList.remove('hidden');
        statusMsg.textContent = 'Translating...';

        try {
            // Using MyMemory API
            let apiUrl = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}&langpair=${translateFrom}|${translateTo}`;
            
            const response = await fetch(apiUrl);
            const data = await response.json();

            loader.classList.add('hidden');
            
            if (data.responseData && data.responseData.translatedText) {
                // The API sometimes returns errors in translatedText if limit reached or invalid pair
                if (data.responseStatus !== 200) {
                    targetText.value = "Translation error: " + data.responseDetails;
                    statusMsg.textContent = 'Translation failed.';
                } else {
                    targetText.value = data.responseData.translatedText;
                    statusMsg.textContent = 'Translation complete.';
                }
            } else {
                targetText.value = "Could not get translation.";
                statusMsg.textContent = 'Translation failed.';
            }
        } catch (error) {
            loader.classList.add('hidden');
            targetText.value = "An error occurred during translation.";
            statusMsg.textContent = 'Network error.';
            console.error(error);
        }
    });

    // Copy to clipboard
    function copyText(element) {
        if (!element.value) return;
        navigator.clipboard.writeText(element.value).then(() => {
            toast.classList.remove('hidden');
            setTimeout(() => {
                toast.classList.add('hidden');
            }, 2000);
        });
    }

    copySourceBtn.addEventListener('click', () => copyText(sourceText));
    copyTargetBtn.addEventListener('click', () => copyText(targetText));

    // Text to Speech
    function speakText(text, langCode) {
        if (!text) return;
        
        // Map MyMemory locale to standard TTS locale (approximate)
        let utterance = new SpeechSynthesisUtterance(text);
        utterance.lang = langCode;
        
        speechSynthesis.speak(utterance);
    }

    speakSourceBtn.addEventListener('click', () => {
        speakText(sourceText.value, sourceLangSelect.value);
    });

    speakTargetBtn.addEventListener('click', () => {
        speakText(targetText.value, targetLangSelect.value);
    });
});
