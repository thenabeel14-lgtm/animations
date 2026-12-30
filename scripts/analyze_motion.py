#!/usr/bin/env python3
"""Measure character and camera motion on every source frame of the 0:00-0:15 hooks.

  .venv/bin/python scripts/analyze_motion.py

Reads the original videos (not the sampled JPGs) and writes, per video:
  reference-analysis/data/video_XX_motion.json   per-frame track + summary

Units: px are source pixels (720p). char_step_px has camera motion removed only on
frames that carry cam_zoom; on every other frame it is plain on-screen motion.
"""
import json
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path

import cv2
import numpy as np

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "reference-analysis" / "data"
END = 15.0

# HSV range of the character per video. None = no colour that isolates it.
COLOURS = {
    1: ((18, 120, 120), (32, 255, 255)),
    2: ((3, 120, 60), (17, 255, 255)),
    3: ((3, 120, 90), (17, 255, 255)),
    4: None,
    5: ((3, 120, 90), (17, 255, 255)),
}
# Only these hooks have a background that stays put in the world. Elsewhere the
# only "background" is an animated object, which would read as fake camera moves.
STATIC_BACKGROUND = {1, 5}
STILL_DIFF = 0.004  # share of character pixels that must change to count as a new drawing
JUMP_SCALE = 1.6    # one-frame size jump: a cut, or the character entering frame


def camera_step(prev, cur, prev_mask, cur_mask):
    """Similarity transform of the background between two frames, or None."""
    orb = cv2.ORB_create(1500, fastThreshold=5)
    k1, d1 = orb.detectAndCompute(prev, cv2.bitwise_not(prev_mask))
    k2, d2 = orb.detectAndCompute(cur, cv2.bitwise_not(cur_mask))
    if d1 is None or d2 is None or min(len(k1), len(k2)) < 30:
        return None
    m = cv2.BFMatcher(cv2.NORM_HAMMING, crossCheck=True).match(d1, d2)
    if len(m) < 25:
        return None
    a = np.float32([k1[x.queryIdx].pt for x in m])
    b = np.float32([k2[x.trainIdx].pt for x in m])
    t, inliers = cv2.estimateAffinePartial2D(a, b, ransacReprojThreshold=1.5)
    if t is None or inliers.sum() < 20 or inliers.mean() < 0.5:
        return None
    return t


def analyse(job):
    idx, video = job
    cap = cv2.VideoCapture(str(video))
    fps = cap.get(cv2.CAP_PROP_FPS)
    start = 0.0 if idx == 4 else 1 / fps  # the 23.976 fps files start one frame late
    rows, prev = [], None
    grow = np.ones((9, 9), np.uint8)
    while True:
        t = start + len(rows) / fps
        ok, img = cap.read()
        if not ok or t >= END:
            break
        grey = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
        row = {"f": len(rows) + 1, "t": round(t, 3)}
        if COLOURS[idx]:
            mask = cv2.inRange(cv2.cvtColor(img, cv2.COLOR_BGR2HSV), *COLOURS[idx])
        else:
            mask = ((grey < 90) * 255).astype(np.uint8)
        n = int((mask > 0).sum())
        if n >= 25:
            ys, xs = np.nonzero(mask)
            x0, x1 = np.percentile(xs, [0.5, 99.5])
            y0, y1 = np.percentile(ys, [0.5, 99.5])
            row.update(cx=round(float(xs.mean()), 1), cy=round(float(ys.mean()), 1),
                       w=round(float(x1 - x0), 1), h=round(float(y1 - y0), 1), px=n)
        if prev is not None:
            pmask, pgrey, prow = prev
            changed = (cv2.absdiff(grey, pgrey) > 40)
            row["frame_change_pct"] = round(float(changed.mean() * 100), 3)
            if n >= 25 and "cx" in prow:
                row["char_change"] = round(float((cv2.absdiff(mask, pmask) > 0).sum() / n), 4)
                moved = np.array([prow["cx"], prow["cy"]])
                T = None
                if idx in STATIC_BACKGROUND:
                    T = camera_step(pgrey, grey, cv2.dilate(pmask, grow), cv2.dilate(mask, grow))
                if T is not None:
                    row["cam_zoom"] = round(float(np.hypot(T[0, 0], T[1, 0])), 4)
                    centre = np.array([img.shape[1] / 2, img.shape[0] / 2])
                    row["cam_pan_px"] = [round(float(v), 1) for v in T[:, :2] @ centre + T[:, 2] - centre]
                    moved = T[:, :2] @ moved + T[:, 2]
                d = np.array([row["cx"], row["cy"]]) - moved
                row["char_step_px"] = round(float(np.hypot(*d)), 2)
        rows.append(row)
        prev = (mask, grey, row)
    return idx, video.name, fps, rows


def runs(flags):
    edges = np.flatnonzero(np.diff(np.r_[0, np.array(flags, int), 0]))
    return list(zip(edges[::2], edges[1::2]))


def summarise(fps, rows):
    change = [r.get("char_change") for r in rows]
    known = [c for c in change if c is not None]
    still = [c is not None and c < STILL_DIFF for c in change]
    holds = [(rows[a]["t"], round((b - a) / fps, 2)) for a, b in runs(still) if b - a >= 4]
    jumps = [r["t"] for p, r in zip(rows, rows[1:])
            if "h" in p and "h" in r and p["h"] > 5 and r["h"] > 5
            and max(p["px"] / r["px"], r["px"] / p["px"]) > JUMP_SCALE ** 2]
    return {
        "frames": len(rows), "fps": round(fps, 3),
        "character_visible_frames": sum("cx" in r for r in rows),
        "frames_with_new_drawing_pct": round(100 * float(np.mean([c >= STILL_DIFF for c in known])), 1) if known else None,
        "holds_over_4_frames": [{"t": t, "sec": s} for t, s in holds],
        "size_jumps": jumps,
        "camera_measured_frames": sum("cam_zoom" in r for r in rows),
    }


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    jobs = list(enumerate(sorted((ROOT / "raw_videos").glob("*.mp4")), 1))
    with ProcessPoolExecutor(4) as pool:
        for idx, name, fps, rows in pool.map(analyse, jobs):
            s = summarise(fps, rows)
            body = ",\n".join("    " + json.dumps(r) for r in rows)
            (OUT / f"video_{idx:02d}_motion.json").write_text(
                '{\n  "source": %s,\n  "summary": %s,\n  "track": [\n%s\n  ]\n}\n'
                % (json.dumps(name), json.dumps(s), body))
            print(f"video_{idx:02d}", json.dumps(s))


if __name__ == "__main__":
    main()
