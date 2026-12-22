
const inputText = document.getElementById("inputText");
const outputText = document.getElementById("outputText");
const sourceLang = document.getElementById("sourceLang");
const targetLang = document.getElementById("targetLang");
const translateBtn = document.getElementById("translateBtn");
const swapBtn = document.getElementById("swapBtn");
const clearBtn = document.getElementById("clearBtn");
const copyBtn = document.getElementById("copyBtn");
const themeBtn = document.getElementById("themeBtn");
const charCount = document.getElementById("charCount");
const status = document.getElementById("status");

const placeholder = "Your translated text will appear here...";
let translatedText = "";

// Character counter
inputText.addEventListener("input", () => {
  charCount.textContent = `${inputText.value.length} / 5000`;
});

// Clear text
clearBtn.addEventListener("click", () => {
  inputText.value = "";
  outputText.textContent = placeholder;
  translatedText = "";
  charCount.textContent = "0 / 5000";
  status.textContent = "Ready to translate";
});

// Swap languages
swapBtn.addEventListener("click", () => {
  const oldSource = sourceLang.value;
  sourceLang.value = targetLang.value;
  targetLang.value = oldSource;

  if (translatedText) {
    inputText.value = translatedText;
  }

  outputText.textContent = placeholder;
  translatedText = "";
  charCount.textContent = `${inputText.value.length} / 5000`;
  status.textContent = "Languages swapped";
});

// Copy translation
copyBtn.addEventListener("click", async () => {
  if (!translatedText) {
    status.textContent = "Nothing to copy";
    return;
  }

  try {
    await navigator.clipboard.writeText(translatedText);
    status.textContent = "Copied successfully!";
  } catch {
    status.textContent = "Copy not available";
  }
});

// Dark and light mode
themeBtn.addEventListener("click", () => {
  document.body.classList.toggle("light-mode");

  themeBtn.textContent =
    document.body.classList.contains("light-mode")
      ? "🌙"
      : "☀️";
});



translateBtn.addEventListener("click", async () => {
  const text = inputText.value.trim();
  const from = sourceLang.value;
  const to = targetLang.value;

  if (!text) {
    status.textContent = "Please enter some text";
    return;
  }

  if (from === to) {
    status.textContent = "Choose different languages";
    return;
  }

  translateBtn.disabled = true;
  translateBtn.textContent = "Translating...";
  status.textContent = "Please wait...";
  outputText.textContent = "Processing...";
  translatedText = "";

  try {
    const params = new URLSearchParams({
      client: "gtx",
      sl: from,
      tl: to,
      dt: "t",
      q: text
    });

    const response = await fetch(
      "https://translate.googleapis.com/translate_a/single?" +
      params.toString()
    );

    if (!response.ok) {
      throw new Error("Translation service unavailable");
    }

    const data = await response.json();

    translatedText = data[0]
      .map(item => item[0])
      .join("");

    outputText.textContent = translatedText;
    status.textContent = "Translation complete!";

  } catch (error) {
    outputText.textContent = "Translation failed. Try again.";
    status.textContent = error.message;

  } finally {
    translateBtn.disabled = false;
    translateBtn.textContent = "✨ Translate Now";
  }
});
