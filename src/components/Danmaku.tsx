import { useState, useEffect, useCallback, useRef } from "react";
import type { DanmakuMsg } from "@/types";

const COLORS = ["#FF6B6B", "#4ECDC4", "#45B7D1", "#96CEB4", "#FFEAA7", "#DDA0DD", "#FFA07A"];
const SAMPLE_MSGS = [
  "愿你早日找到家人 ❤️",
  "希望平安归来 🙏",
  "心有所念 终能相见",
  "请大家帮忙转发扩散",
  "愿天下无拐",
  "每一个孩子都是天使",
  "回家的路，我们帮你找",
  "多一次转发，多一份希望",
  "愿所有走失的人都能回家",
  "加油，不要放弃希望",
  "人间有爱，温暖常在",
  "用爱照亮回家的路",
];

export default function Danmaku({ paused }: { paused?: boolean }) {
  const [msgs, setMsgs] = useState<DanmakuMsg[]>([]);
  const idRef = useRef(0);

  const addMsg = useCallback(() => {
    const text = SAMPLE_MSGS[Math.floor(Math.random() * SAMPLE_MSGS.length)];
    const color = COLORS[Math.floor(Math.random() * COLORS.length)];
    const msg: DanmakuMsg = {
      id: idRef.current++,
      text,
      color,
      speed: 8 + Math.random() * 12,
      top: Math.random() * 85,
      fontSize: 14 + Math.random() * 18,
    };
    setMsgs((prev) => [...prev.slice(-30), msg]);
    setTimeout(() => {
      setMsgs((prev) => prev.filter((m) => m.id !== msg.id));
    }, msg.speed * 1000 + 2000);
  }, []);

  useEffect(() => {
    const interval = setInterval(addMsg, 2000 + Math.random() * 3000);
    for (let i = 0; i < 5; i++) setTimeout(addMsg, i * 500);
    return () => clearInterval(interval);
  }, [addMsg]);

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none z-10" style={{ background: "transparent" }}>
      {msgs.map((msg) => (
        <div
          key={msg.id}
          className={`danmaku-item pointer-events-auto ${paused ? "danmaku-paused" : ""}`}
          style={{
            top: `${msg.top}%`,
            color: msg.color,
            fontSize: `${msg.fontSize}px`,
            animationDuration: `${msg.speed}s`,
          }}
        >
          {msg.text}
        </div>
      ))}
    </div>
  );
}
