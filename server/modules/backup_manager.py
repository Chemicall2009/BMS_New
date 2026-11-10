"""Backup manager for critical BoWSys JSON state.

Creates timestamped snapshots of settings, tariffs, stats/revenue, lane snapshot,
tournament, club records, messages and registry into data/backups/<ts>-<reason>/.
Keeps the last `keep` snapshots (rotates oldest out) and can restore a primary
file from the newest backup if it disappeared or got corrupted.
"""
import logging
import shutil
import time
from pathlib import Path
from typing import List, Optional

logger = logging.getLogger("BoWSys.Backup")

CRITICAL_FILES = [
    "data/settings.json",
    "data/tariffs.json",
    "data/stats.json",
    "data/lanes_snapshot.json",
    "data/tournament.json",
    "data/club_records.json",
    "data/messages.json",
    "registry/lanes.json",
    "registry/registry.json",
]

# калибровки камер и грабель (по всем дорожкам)
EXTRA_GLOBS = [
    "data/lane*_calibration.json",
    "data/lane*_homography.npy",
    "data/lane*_rake.json",
]


class BackupManager:
    def __init__(self, root: str = ".", backup_dir: str = "data/backups", keep: int = 30):
        self.root = Path(root)
        self.dir = self.root / backup_dir
        self.keep = keep

    def create(self, reason: str = "auto") -> Optional[str]:
        stamp = time.strftime("%Y%m%d-%H%M%S")
        dest = self.dir / f"{stamp}-{reason}"
        try:
            dest.mkdir(parents=True, exist_ok=True)
            copied = 0
            extra = []
            for pattern in EXTRA_GLOBS:
                extra.extend(sorted(self.root.glob(pattern)))
            for rel in CRITICAL_FILES:
                src = self.root / rel
                if src.is_file():
                    target = dest / rel
                    target.parent.mkdir(parents=True, exist_ok=True)
                    shutil.copy2(src, target)
                    copied += 1
            for src in extra:
                try:
                    rel = src.relative_to(self.root)
                    target = dest / rel
                    target.parent.mkdir(parents=True, exist_ok=True)
                    shutil.copy2(src, target)
                    copied += 1
                except Exception:
                    pass
            (dest / "MANIFEST.txt").write_text(
                f"reason={reason}\ntime={stamp}\nfiles={copied}\n", encoding="utf-8")
            self._rotate()
            logger.info("Backup created: %s (%d files)", dest, copied)
            return str(dest)
        except Exception as e:
            logger.warning("Backup failed (%s): %s", reason, e)
            return None

    def _rotate(self):
        try:
            dirs = sorted([d for d in self.dir.iterdir() if d.is_dir()], key=lambda d: d.name)
            if self.keep > 0:
                for old in dirs[:-self.keep]:
                    shutil.rmtree(old, ignore_errors=True)
                    logger.info("Backup rotated out: %s", old.name)
        except Exception as e:
            logger.debug("Backup rotation error: %s", e)

    def list_backups(self) -> List[str]:
        try:
            return sorted([d.name for d in self.dir.iterdir() if d.is_dir()], reverse=True)
        except Exception:
            return []

    def ensure_critical_files(self) -> List[str]:
        """Восстанавливает отсутствующие/битые критические файлы из свежих бэкапов."""
        import json
        restored: List[str] = []
        for rel in CRITICAL_FILES:
            path = self.root / rel
            ok = path.is_file()
            if ok and rel.endswith(".json"):
                try:
                    with open(path, "r", encoding="utf-8") as f:
                        json.load(f)
                except Exception:
                    ok = False
            if not ok:
                if self.restore_file(rel):
                    restored.append(rel)
                    logger.warning("Recovered missing/corrupt file from backup: %s", rel)
        return restored

    def restore_backup(self, name: str) -> int:
        """Полностью восстанавливает файлы из указанного бэкапа. Возвращает число файлов."""
        src_dir = self.dir / name
        if not src_dir.is_dir():
            raise FileNotFoundError(name)
        copied = 0
        for src in src_dir.rglob("*"):
            if not src.is_file() or src.name == "MANIFEST.txt":
                continue
            rel = src.relative_to(src_dir)
            target = self.root / rel
            target.parent.mkdir(parents=True, exist_ok=True)
            shutil.copy2(src, target)
            copied += 1
        logger.warning("Restored %d file(s) from backup %s", copied, name)
        return copied

    def restore_file(self, rel: str) -> Optional[str]:
        """Restore a primary file from the newest backup that contains it."""
        for name in self.list_backups():
            candidate = self.dir / name / rel
            if candidate.is_file():
                target = self.root / rel
                target.parent.mkdir(parents=True, exist_ok=True)
                shutil.copy2(candidate, target)
                logger.warning("Restored %s from backup %s", rel, name)
                return str(candidate)
        return None
