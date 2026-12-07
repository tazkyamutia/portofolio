"use client";
import { useEffect, useState } from "react";

type Step = { add: string } | { del: number } | { wait: number };

/*
  Rencana ketikan: mengetik kalimat, lalu di kata terakhir sengaja "salah ketik"
  (dua huruf tertukar), berhenti sebentar, menghapusnya, dan memperbaikinya.
  Kesan: ada orang sungguhan yang sedang mengetik.
*/
function plan(text: string): Step[] {
  const cut = text.lastIndexOf(" ") + 1;
  const head = text.slice(0, cut);
  const last = text.slice(cut);
  if (last.length < 5) return [{ add: text }];
  const k = Math.ceil(last.length * 0.5);
  const typo = last.slice(0, k) + last[k + 1] + last[k];
  return [{ add: head + typo }, { wait: 220 }, { del: 2 }, { wait: 90 }, { add: last.slice(k) }];
}

export default function TypedLine({ text, delay = 700, className = "" }: { text: string; delay?: number; className?: string }) {
  const [shown, setShown] = useState("");
  const [done, setDone] = useState(false);

  useEffect(() => {
    let alive = true;
    const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
    (async () => {
      let cur = "";
      await sleep(delay);
      for (const s of plan(text)) {
        if (!alive) return;
        if ("wait" in s) await sleep(s.wait);
        else if ("del" in s) {
          for (let i = 0; i < s.del && alive; i++) {
            cur = cur.slice(0, -1);
            setShown(cur);
            await sleep(45);
          }
        } else {
          for (const ch of s.add) {
            if (!alive) return;
            cur += ch;
            setShown(cur);
            // Ritme manusiawi: sedikit acak, jeda lebih lama setelah spasi
            // Cukup cepat supaya kalimat utama terbaca dalam sekitar satu detik
            await sleep(ch === " " ? 40 : 16 + Math.random() * 20);
          }
        }
      }
      if (alive) setDone(true);
    })();
    return () => {
      alive = false;
    };
  }, [text, delay]);

  return (
    <span className={`relative block ${className}`}>
      <span className="sr-only">{text}</span>
      {/* Teks final tak terlihat untuk mengunci tinggi, jadi isi di bawahnya tidak bergeser */}
      <span aria-hidden className="invisible">
        <span className="typed-box">{text}</span>
        <span className="typed-caret" />
      </span>
      <span aria-hidden className="absolute inset-0">
        {shown ? <span className="typed-box">{shown}</span> : null}
        <span className={`typed-caret ${done ? "is-idle" : ""}`} />
      </span>
    </span>
  );
}
