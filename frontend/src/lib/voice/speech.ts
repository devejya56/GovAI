export const startSTT = (onResult: (text: string) => void, onEnd: () => void, onError: (err: string) => void, lang: string = 'en-IN') => {
  const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
  
  if (!SpeechRecognition) {
    alert("Speech recognition is not supported in this browser. Please use Chrome or Edge.");
    return null;
  }

  // Explicitly stop any existing instance
  if ((window as any)._stt_instance) {
    try { (window as any)._stt_instance.abort(); } catch(e) {}
  }

  const recognition = new SpeechRecognition();
  (window as any)._stt_instance = recognition;
  
  recognition.lang = lang;
  recognition.interimResults = true;
  recognition.continuous = false;
  recognition.maxAlternatives = 1;

  recognition.onresult = (event: any) => {
    let transcript = '';
    for (let i = 0; i < event.results.length; i++) {
        transcript += event.results[i][0].transcript;
    }
    onResult(transcript);
  };

  recognition.onend = () => {
    onEnd();
    (window as any)._stt_instance = null;
  };

  recognition.onerror = (event: any) => {
    const error = event.error;
    console.error('STT Error Occurred:', error);
    onError(error);
    onEnd();
  };

  try {
    recognition.start();
  } catch (e) {
    console.error("STT Start Failed:", e);
    onEnd();
  }

  return recognition;
};

export const speakText = (text: string, onEnd?: () => void) => {
  if (!window.speechSynthesis) {
    console.error("Speech synthesis not supported.");
    return;
  }

  // Cancel any ongoing speech
  window.speechSynthesis.cancel();

  const utterance = new SpeechSynthesisUtterance(text);
  
  // Try to find an Indian English voice or similar
  const voices = window.speechSynthesis.getVoices();
  const preferredVoice = voices.find(v => v.lang.includes('en-IN') || v.lang.includes('en-GB'));
  if (preferredVoice) utterance.voice = preferredVoice;

  utterance.rate = 1.0;
  utterance.pitch = 1.0;

  if (onEnd) {
    utterance.onend = onEnd;
    utterance.onerror = onEnd; // Handle errors by resetting UI state too
  }

  window.speechSynthesis.speak(utterance);
};

export const stopSpeech = () => {
  if (window.speechSynthesis) {
    window.speechSynthesis.cancel();
  }
};
