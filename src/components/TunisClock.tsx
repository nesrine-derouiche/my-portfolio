import { useEffect, useState } from "react";
import { TUNIS_TZ, tunisTime } from "@/lib/tunis-time";

const MINUTE = 60_000;
const currentMinute = () => Math.floor(Date.now() / MINUTE);

/**
 * Lock-screen clock on the hero phone's Overview. It reads the real clock every second, so it is right
 * again within a second after sleep or a throttled background tab; the state is the minute, so React
 * renders once a minute. Not a live region: a screen reader reads it on arrival, never interrupts.
 */
export function TunisClock() {
  const [minute, setMinute] = useState(currentMinute);
  useEffect(() => {
    const id = setInterval(() => setMinute(currentMinute()), 1000);
    return () => clearInterval(id);
  }, []);
  const { time, date } = tunisTime(minute * MINUTE);

  return (
    <div className="phone-clock" data-timezone={TUNIS_TZ}>
      <p>{date}</p>
      <p className="phone-clock-time font-display">
        <time dateTime={time}>{time}</time>
      </p>
      <p>Tunis time</p>
    </div>
  );
}
