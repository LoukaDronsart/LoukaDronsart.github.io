class VoiceController {
  constructor(onCommand) {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    this.supported = Boolean(SpeechRecognition);
    this.onCommand = onCommand;

    if (this.supported) {
      this.recognition = new SpeechRecognition();
      this.recognition.lang = "fr-FR";
      this.recognition.interimResults = false;

      this.recognition.onresult = (event) => {
        const transcript = event.results[0][0].transcript.toLowerCase().trim();
        this.onCommand(transcript);
      };
    }
  }

  start(onStart, onEnd) {
    if (!this.supported) {
      alert("La reconnaissance vocale n'est pas supportée par ce navigateur (utilisez Chrome/Edge).");
      return;
    }
    this.recognition.onstart = onStart;
    this.recognition.onend = onEnd;
    this.recognition.start();
  }
}