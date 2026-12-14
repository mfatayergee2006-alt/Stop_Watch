import { useState, useEffect } from "react";
import "./Stopwatch.css";

const WORK_TIME = 25 * 60 * 100;
const BREAK_TIME = 5 * 60 * 100;

function format_time(total) {
  const hundredths = total % 100;
  const secs = Math.floor(total / 100);
  const s = secs % 60;
  const m = Math.floor(secs / 60) % 60;
  const h = Math.floor(secs / 3600);
  const two = (n) => (n < 10 ? "0" + n : "" + n);
  return two(h) + ":" + two(m) + ":" + two(s) + "." + two(hundredths);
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
    const id = setInterval(() => setTime((t) => t + 1), 10);
    return () => clearInterval(id);
  }, [running]);

  useEffect(() => {
    if (isPomodoro && time >= limit) {
      setPhase(phase === "work" ? "break" : "work");
      setTime(0);
    }
  }, [time, isPomodoro, limit, phase]);

  function handleStart() {
    setRunning(true);
  }

  function handleStop() {
    setRunning(false);
  }

  function handleLap() {
    if (!running || isPomodoro) return;
    const prevTotal = laps.length ? laps[laps.length - 1].total : 0;
    setLaps([...laps, { total: time, split: time - prevTotal }]);
  }

  function handleBreak() {
    setTime(0);
    setPhase(phase === "work" ? "break" : "work");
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

  const splits = laps.map((l) => l.split);
  const best = splits.length ? Math.min(...splits) : null;
  const worst = splits.length ? Math.max(...splits) : null;
  const showColors = splits.length > 1 && best !== worst;

  function swlapClass(split) {
    if (!showColors) return "sw-lap-item";
    if (split === best) return "sw-lap-item fastest";
    if (split === worst) return "sw-lap-item slowest";
    return "sw-lap-item";
  }

  return (
    <>
      <div className="sw">
        <div className="sw-modes">
          <button
            className={mode === "stopwatch" ? "sw-tab active" : "sw-tab"}
            onClick={() => changeMode("stopwatch")}
          >
            Stopwatch
          </button>
          <button
            className={isPomodoro ? "sw-tab active" : "sw-tab"}
            onClick={() => changeMode("pomodoro")}
          >
            Pomodoro
          </button>
        </div>

        {isPomodoro && (
          <p className={phase === "work" ? "sw-phase work" : "sw-phase break"}>
            {phase === "work" ? "Work" : "Break"}
          </p>
        )}

        <div className="sw-time">{format_time(shown)}</div>

        <div className="sw-controls">
          <button className="sw-start" onClick={handleStart} disabled={running}>
            START
          </button>
          <button className="sw-stop" onClick={handleStop} disabled={!running}>
            STOP
          </button>
          {!isPomodoro && (
            <button className="sw-lap" onClick={handleLap} disabled={!running}>
              LAP
            </button>
          )}
          {isPomodoro && (
            <button className="sw-break" onClick={handleBreak}>
              {phase === "work" ? "BREAK" : "WORK"}
            </button>
          )}
          <button className="sw-reset" onClick={handleReset}>
            Reset
          </button>
        </div>
      </div>

      {laps.length > 0 && (
        <ul className="sw-laps">
          {laps.map((l, i) => (
            <li key={i} className={swlapClass(l.split)}>
              <span>Lap {i + 1}</span>
              <span>{format_time(l.split)}</span>
              <span>{format_time(l.total)}</span>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
