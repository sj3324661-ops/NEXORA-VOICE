
const micButton = document.getElementById("micButton");
const result = document.getElementById("result");
const statusText = document.getElementById("status");
const language = document.getElementById("language");

const copyButton = document.getElementById("copyButton");
const saveButton = document.getElementById("saveButton");
const clearButton = document.getElementById("clearButton");

const historyList = document.getElementById("historyList");
const clearHistory = document.getElementById("clearHistory");

const SpeechRecognition =
  window.SpeechRecognition ||
  window.webkitSpeechRecognition;

let recognition;
let listening = false;
let savedFinalText = "";
let history = JSON.parse(
  localStorage.getItem("nexoraHistory") || "[]"
);

function saveHistory(text) {
  if (!text.trim()) return;

  history.unshift({
    text: text.trim(),
    date: new Date().toLocaleString("hi-IN")
  });

  history = history.slice(0, 50);

  localStorage.setItem(
    "nexoraHistory",
    JSON.stringify(history)
  );

  showHistory();
}

function showHistory() {
  historyList.innerHTML = "";

  if (history.length === 0) {
    historyList.textContent = "अभी कोई History नहीं है।";
    return;
  }

  history.forEach((item) => {
    const div = document.createElement("div");
    div.className = "history-item";

    const paragraph = document.createElement("p");
    paragraph.textContent = item.text;

    const date = document.createElement("small");
    date.textContent = item.date;

    const button = document.createElement("button");
    button.textContent = "दोबारा खोलें";

    button.addEventListener("click", () => {
      result.value = item.text;
    });

    div.append(paragraph, date, document.createElement("br"), button);
    historyList.appendChild(div);
  });
}

function autoSave() {
  localStorage.setItem(
    "nexoraDraft",
    result.value
  );
}

result.value = localStorage.getItem("nexoraDraft") || "";
showHistory();

if (SpeechRecognition) {
  recognition = new SpeechRecognition();

  recognition.continuous = true;
  recognition.interimResults = true;

  recognition.onstart = () => {
    listening = true;
    statusText.textContent = "🎙️ सुन रहा हूँ...";
    micButton.textContent = "⏹️";
  };

  recognition.onresult = (event) => {
    let finalText = "";
    let interimText = "";

    for (let i = 0; i < event.results.length; i++) {
      const text = event.results[i][0].transcript;

      if (event.results[i].isFinal) {
        finalText += text + " ";
      } else {
        interimText += text;
      }
    }

    result.value = savedFinalText + finalText + interimText;
    autoSave();
  };

  recognition.onerror = (event) => {
    statusText.textContent = "त्रुटि: " + event.error;
  };

  recognition.onend = () => {
    listening = false;
    micButton.textContent = "🎙️";

    if (result.value.trim()) {
      savedFinalText = result.value;
      autoSave();
      saveHistory(result.value);
    }

    statusText.textContent = "बोलने के लिए तैयार";
  };
}

micButton.addEventListener("click", () => {
  if (!recognition) {
    statusText.textContent =
      "Speech Recognition उपलब्ध नहीं है।";
    return;
  }

  if (listening) {
    recognition.stop();
  } else {
    recognition.lang = language.value;
    savedFinalText = result.value.trim()
      ? result.value.trim() + " "
      : "";

    try {
      recognition.start();
    } catch (error) {
      statusText.textContent = "दोबारा कोशिश करें।";
    }
  }
});

result.addEventListener("input", autoSave);

copyButton.addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(result.value);
    statusText.textContent = "कॉपी हो गया!";
  } catch {
    statusText.textContent = "कॉपी नहीं हो पाया।";
  }
});

saveButton.addEventListener("click", () => {
  const blob = new Blob(
    [result.value],
    { type: "text/plain;charset=utf-8" }
  );

  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.href = url;
  link.download = "NEXORA-Hindi-Text.txt";
  link.click();

  URL.revokeObjectURL(url);
  saveHistory(result.value);
});

clearButton.addEventListener("click", () => {
  result.value = "";
  savedFinalText = "";
  autoSave();
  statusText.textContent = "टेक्स्ट साफ हो गया।";
});

clearHistory.addEventListener("click", () => {
  if (confirm("क्या पूरी History हटानी है?")) {
    history = [];
    localStorage.removeItem("nexoraHistory");
    showHistory();
  }
});
