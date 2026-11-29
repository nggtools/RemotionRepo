/**
 * CPU and memory facts about the machine a render runs on.
 * Container limits are respected, so the numbers are correct in Codespaces,
 * GitHub Actions runners and Claude Code cloud sessions.
 */
import { execSync } from "node:child_process";
import { readdirSync, readFileSync } from "node:fs";
import os from "node:os";

const MB = 1024 * 1024;

const readNumber = (file) => {
  try {
    const value = Number(readFileSync(file, "utf8").trim());
    return Number.isFinite(value) ? value : null;
  } catch {
    return null;
  }
};

const readStat = (file, key) => {
  try {
    const match = new RegExp(`^${key} (\\d+)$`, "m").exec(
      readFileSync(file, "utf8"),
    );
    return match ? Number(match[1]) : null;
  } catch {
    return null;
  }
};

/** CPU threads this process may use. Matches the limit Remotion enforces. */
export const cpuCount = () => {
  let count = os.availableParallelism();
  try {
    const nproc = parseInt(execSync("nproc", { stdio: "pipe" }).toString(), 10);
    if (Number.isFinite(nproc)) {
      count = Math.min(count, nproc);
    }
  } catch {
    // nproc is unavailable; the Node.js value stands.
  }

  return Math.max(1, count);
};

const meminfoMb = (key) => {
  try {
    const match = new RegExp(`^${key}:\\s+(\\d+) kB`, "m").exec(
      readFileSync("/proc/meminfo", "utf8"),
    );
    return match ? Number(match[1]) / 1024 : null;
  } catch {
    return null;
  }
};

/**
 * Memory that can still be used, in MB: the lower of what the operating
 * system reports as available and what the container limit leaves free.
 */
export const availableMemoryMb = () => {
  const candidates = [meminfoMb("MemAvailable") ?? os.freemem() / MB];

  // Container limit: cgroup v2 first, then cgroup v1. A missing file, "max"
  // or an absurdly large value means there is no limit.
  const limit =
    readNumber("/sys/fs/cgroup/memory.max") ??
    readNumber("/sys/fs/cgroup/memory/memory.limit_in_bytes");
  const used =
    readNumber("/sys/fs/cgroup/memory.current") ??
    readNumber("/sys/fs/cgroup/memory/memory.usage_in_bytes");
  if (limit !== null && used !== null && limit < os.totalmem() * 4) {
    // File cache that the kernel can drop on demand is counted as used by
    // the container; it is not memory a render has to compete for.
    const reclaimable =
      readStat("/sys/fs/cgroup/memory.stat", "inactive_file") ??
      readStat("/sys/fs/cgroup/memory/memory.stat", "total_inactive_file") ??
      0;
    candidates.push((limit - (used - reclaimable)) / MB);
  }

  return Math.max(0, Math.floor(Math.min(...candidates)));
};

/** Proportional memory (PSS) of this process and all its descendants, in MB. */
export const processTreeMemoryMb = () => {
  const parents = new Map();
  for (const entry of readdirSync("/proc")) {
    if (!/^\d+$/.test(entry)) {
      continue;
    }

    try {
      const stat = readFileSync(`/proc/${entry}/stat`, "utf8");
      const fields = stat.slice(stat.lastIndexOf(")") + 2).split(" ");
      parents.set(Number(entry), Number(fields[1]));
    } catch {
      // The process exited while we were reading.
    }
  }

  const isDescendant = (pid) => {
    for (
      let current = pid;
      current && current !== 1;
      current = parents.get(current)
    ) {
      if (current === process.pid) {
        return true;
      }
    }

    return false;
  };

  let totalKb = 0;
  for (const pid of parents.keys()) {
    if (!isDescendant(pid)) {
      continue;
    }

    try {
      const rollup = readFileSync(`/proc/${pid}/smaps_rollup`, "utf8");
      totalKb += Number(/^Pss:\s+(\d+) kB/m.exec(rollup)?.[1] ?? 0);
    } catch {
      // Not readable or already gone.
    }
  }

  return Math.round(totalKb / 1024);
};

/** Samples memory use until `stop()` is called and reports the peak. */
export const trackPeakMemory = (intervalMs = 250) => {
  const startAvailable = availableMemoryMb();
  let peakTree = 0;
  let lowestAvailable = startAvailable;
  const sample = () => {
    peakTree = Math.max(peakTree, processTreeMemoryMb());
    lowestAvailable = Math.min(lowestAvailable, availableMemoryMb());
  };

  const timer = setInterval(sample, intervalMs);
  return {
    stop: () => {
      clearInterval(timer);
      sample();
      return {
        peakTreeMb: peakTree,
        availableDropMb: Math.max(0, startAvailable - lowestAvailable),
      };
    },
  };
};
