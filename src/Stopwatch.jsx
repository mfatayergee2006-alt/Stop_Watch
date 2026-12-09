import { useState, useEffect } from "react";
import "./Stopwatch.css";

const WORK_TIME = 25 * 60 * 100;
const BREAK_TIME = 5 * 60 * 100;

function pad(n) {
  return String(n).padStart(2, "0");
}

function formatTime(time) {
  const hundredths = time % 100;
  const seconds = Math.floor(time / 100) % 60;
  const minutes = Math.floor(time / 6000) % 60;
  const hours = Math.floor(time / 360000);
  return pad(hours) + ":" + pad(minutes) + ":" + pad(seconds) + "." + pad(hundredths);
}

export default function Stopwatch() {
  const [mode, setMode] = useState("stopwatch");
  const [phase, setPhase] = useState("work");
  const [time, setTime] = useState(0);
  const [running, setRunning] = useState(false);
  const [laps, setLaps] = useState([]);

  const isPomodoro = mode === "pomodoro";
  const limit = phase === "work" ? WORK_TIME : BREAK_TIME;

  useEffect(() => {
    if (!running) return;

    const id = setInterval(() => {
      setTime((t) => t + 1);
    }, 10);

    return () => clearInterval(id);
  }, [running]);

  useEffect(() => {
    if (isPomodoro && time >= limit) {
      setPhase(phase === "work" ? "break" : "work");
      setTime(0);
    }
  }, [time, isPomodoro, limit, phase]);

  function handleLap() {
    setLaps([...laps, time]);
  }

  function handleReset() {
    setRunning(false);
    setTime(0);
    setLaps([]);
    setPhase("work");
  }

  function changeMode(newMode) {
    handleReset();
    setMode(newMode);
  }

  const shown = isPomodoro ? limit - time : time;

  const lapTimes = laps.map((lap, index) => (index === 0 ? lap : lap - laps[index - 1]));
  const fastest = Math.min(...lapTimes);
  const slowest = Math.max(...lapTimes);

  function getLapClass(lapTime) {
    if (laps.length < 2) return "";
    if (lapTime === fastest) return "fast";
    if (lapTime === slowest) return "slow";
    return "";
  }

  return (
    <div className="sw" dir="ltr">
      <div className="sw-modes">
        <button
          className={mode === "stopwatch" ? "tab active" : "tab"}
          onClick={() => changeMode("stopwatch")}
        >
          Stopwatch
        </button>
        <button
          className={isPomodoro ? "tab active" : "tab"}
          onClick={() => changeMode("pomodoro")}
        >
          Pomodoro
        </button>
      </div>

      {isPomodoro && (
        <p className={"sw-phase " + phase}>
          {phase === "work" ? "Work Time" : "Rest Time"}
        </p>
      )}

      <div className="sw-time">{formatTime(shown)}</div>

      <div className="sw-controls">
        <button className="primary" onClick={() => setRunning(!running)}>
          {running ? "Stop" : "Start"}
        </button>

        {!isPomodoro && (
          <button onClick={handleLap} disabled={!running}>
            Lap
          </button>
        )}

        <button onClick={handleReset}>Reset</button>
      </div>

      {!isPomodoro && (
        <ul className="sw-laps">
          {laps.map((lap, index) => (
            <li key={index} className={getLapClass(lapTimes[index])}>
              <span>Lap {index + 1}</span>
              <span>{formatTime(lapTimes[index])}</span>
              <span>{formatTime(lap)}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/*Comments for explain my code:
1. I created a Stopwatch component that can function as both a stopwatch and a Pomodoro timer.
2. I used React's useState and useEffect hooks to manage the state and side effects of the component.
3. The component has two modes: "stopwatch" and "pomodoro", which can be toggled using buttons.
4. In Pomodoro mode, the timer alternates between work and break phases, with predefined durations for each.
5. The time is displayed in a formatted manner, showing hours, minutes, seconds, and hundredths of a second.
6. The component allows users to start, stop, reset the timer, and record lap times in stopwatch mode.
7. Lap times are displayed in a list, with the fastest and slowest laps highlighted for easy identification.
8. The component is styled using an external CSS file (Stopwatch.css) to enhance its visual appearance. 
*/