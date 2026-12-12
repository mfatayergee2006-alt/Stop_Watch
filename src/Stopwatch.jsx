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

  function lapClass(split) {
    if (!showColors) return "lap-item";
    if (split === best) return "lap-item fastest";
    if (split === worst) return "lap-item slowest";
    return "lap-item";
  }

  return (
    <div className="stopwatch">
      <div className="modes">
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
        <p className="phase">{phase === "work" ? "Work" : "Break"}</p>
      )}

      <div className="display">{format_time(shown)}</div>

      <div className="controls">
        <button className="start" onClick={handleStart} disabled={running}>
          START
        </button>
        <button className="stop" onClick={handleStop} disabled={!running}>
          STOP
        </button>
        {!isPomodoro && (
          <button className="lap" onClick={handleLap} disabled={!running}>
            LAP
          </button>
        )}
        <button className="reset" onClick={handleReset}>
          Reset
        </button>
      </div>

      {!isPomodoro && laps.length > 0 && (
        <ul className="laps">
          {laps.map((lap, i) => (
            <li key={i} className={lapClass(lap.split)}>
              <span>Lap {i + 1}</span>
              <span>{format_time(lap.split)}</span>
              <span>{format_time(lap.total)}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
