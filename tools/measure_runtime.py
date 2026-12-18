"""Sample an existing Windows pet process and descendants. Never starts or stops the pet."""
import argparse
import csv
from pathlib import Path
import time

import psutil
import win32pdh as pdh


def measure(parent, seconds, interval):
    query = pdh.OpenQuery()
    counters = [pdh.AddEnglishCounter(query, rf"\GPU Process Memory(*)\{name} Usage")
                for name in ("Dedicated", "Shared")]
    start = time.monotonic()
    try:
        while time.monotonic() - start < seconds and parent.is_running():
            try:
                tree = [parent] + parent.children(recursive=True)
            except psutil.NoSuchProcess:
                break
            memory = {}
            for process in tree:
                try:
                    info = process.memory_info()
                except (psutil.NoSuchProcess, psutil.AccessDenied):
                    continue
                memory[process.pid] = [info.rss, info.private, 0, 0]
            pdh.CollectQueryData(query)
            for column, counter in enumerate(counters, 2):
                for instance, value in pdh.GetFormattedCounterArray(counter, pdh.PDH_FMT_LARGE).items():
                    if instance.startswith("pid_"):
                        pid = int(instance.split("_")[1])
                        if pid in memory:
                            memory[pid][column] += value
            if memory:
                yield [round(time.monotonic() - start, 3), len(memory),
                       *(round(sum(values) / 2**20, 2) for values in zip(*memory.values()))]
            time.sleep(interval)
    finally:
        pdh.CloseQuery(query)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("pid", type=int, help="PID of the desktop's main python.exe or pythonw.exe")
    parser.add_argument("--seconds", default=120, type=float)
    parser.add_argument("--interval", default=.2, type=float)
    parser.add_argument("--output", type=Path, default=Path("runtime.csv"))
    args = parser.parse_args()
    if args.seconds <= 0 or args.interval <= 0:
        parser.error("Use positive seconds and interval")
    parent = psutil.Process(args.pid)
    fields = ["seconds", "processes", "working_set_MiB", "private_MiB", "dedicated_MiB", "shared_MiB"]
    peaks = [0.] * 4
    with args.output.open("x", encoding="utf-8", newline="") as file:
        writer = csv.writer(file)
        writer.writerow(fields)
        for row in measure(parent, args.seconds, args.interval):
            writer.writerow(row)
            peaks = list(map(max, peaks, row[2:]))
    print(dict(zip(fields[2:], peaks)))


if __name__ == "__main__":
    main()
