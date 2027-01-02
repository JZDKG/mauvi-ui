import { useEffect, useMemo, useState } from "react";
import { ChatComposer, type ChatComposerProps } from "./components/ChatComposer";

// A scripted microphone for the gallery. An app connects the same props to its speech service.
function useScriptedSpeech(zh: boolean) {
  const words = useMemo(
    () =>
      zh
        ? Array.from("给团队起草一份本周工作进展简报。")
        : "Draft a short update for the team about this week's progress".match(/\S+\s*/g)!,
    [zh],
  );
  const [recording, setRecording] = useState(false);
  const [heard, setHeard] = useState(0);
  const [voiceLevel, setLevel] = useState(0);
  const speaking = recording && heard < words.length;
  useEffect(() => {
    if (!speaking) {
      setLevel(0);
      return;
    }
    const speech = window.setInterval(() => setHeard((n) => n + 1), zh ? 136 : 320);
    const meter = window.setInterval(
      () => setLevel(Math.random() > 0.3 ? 0.2 + Math.random() * 0.8 : 0),
      120,
    );
    return () => {
      clearInterval(speech);
      clearInterval(meter);
    };
  }, [speaking, zh]);
  return {
    dictation: words.slice(0, heard).join(""),
    voiceLevel,
    onVoiceInput(next: boolean) {
      setHeard(0);
      setRecording(next);
    },
  };
}

export default function VoiceDemo(props: ChatComposerProps) {
  return <ChatComposer {...props} {...useScriptedSpeech(props.locale === "zh")} />;
}
