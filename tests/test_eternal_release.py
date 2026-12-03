"""Forge as an Eternal fork for Core: the one-time copy of the old "Nexus Mods"
folders (py_modules/legacy_migration.py), the nxm:// handler moving with it, and
no self-update where Core installs and updates the plugin."""
import ast
import asyncio
import json
import os
import sys
import tempfile
import unittest
from pathlib import Path
from unittest import mock

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from test_backend import main, REPO_ROOT  # noqa: E402

sys.path.insert(0, os.path.join(REPO_ROOT, "py_modules"))
import legacy_migration as migration  # noqa: E402


def run(coro):
    return asyncio.new_event_loop().run_until_complete(coro)


class LegacyMigrationTests(unittest.TestCase):
    def setUp(self):
        self.temp = tempfile.TemporaryDirectory()
        self.home = Path(self.temp.name) / "homebrew"
        self.new = {kind: self.home / kind / "eternal-forge" for kind in migration.KINDS}
        self.logs = []

    def tearDown(self):
        self.temp.cleanup()

    def old(self, kind, folder="Nexus Mods"):
        return self.home / kind / folder

    def write(self, path, text="x"):
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_text(text, encoding="utf-8")
        return path

    def seed(self, folder="Nexus Mods"):
        self.write(self.old("settings", folder) / "settings.json", '{"api_key": "secret"}')
        data = self.old("data", folder)
        self.write(data / "forge.json", "{}")
        self.write(data / "stash" / "skyrim" / "a.esp", "mod")
        self.write(data / "restore-points" / "skyrim" / "1.json", "{}")
        self.write(data / "downloads" / "12-34.zip", "archive")
        self.write(data / "downloads" / "extract-12-34" / "a.esp", "scratch")
        self.write(data / "downloads" / "tfc-work" / "x", "scratch")
        self.write(self.old("logs", folder) / "2026-11-01.log", "old")

    def run_migration(self, **kwargs):
        return migration.migrate_legacy_folders(
            str(self.new["settings"]), str(self.new["data"]), str(self.new["logs"]), log=self.logs.append, **kwargs)

    def files(self, root):
        return {p.relative_to(root).as_posix() for p in root.rglob("*") if p.is_file()}

    def test_fresh_install(self):
        self.assertEqual(self.run_migration()["status"], "none")
        marker = json.loads((self.new["settings"] / migration.MARKER_NAME).read_text(encoding="utf-8"))
        self.assertEqual(marker["status"], "none")
        self.assertEqual(self.run_migration()["status"], "already")

    def test_copies_once_skipping_install_scratch(self):
        self.seed()
        before = {str(p): p.read_bytes() for p in self.home.rglob("*") if p.is_file()}
        summary = self.run_migration()
        self.assertEqual(summary["status"], "done")
        self.assertEqual(self.files(self.new["settings"]), {"settings.json", migration.MARKER_NAME})
        self.assertEqual(self.files(self.new["data"]), {
            "forge.json", "stash/skyrim/a.esp", "restore-points/skyrim/1.json", "downloads/12-34.zip"})
        self.assertEqual(self.files(self.new["logs"]), {"2026-11-01.log"})
        after = {str(p): p.read_bytes() for p in self.home.rglob("*") if p.is_file() and "eternal-forge" not in p.parts}
        self.assertEqual(after, before, "the old folders must not change")
        self.assertFalse(any("secret" in line for line in self.logs))
        marker = json.loads((self.new["settings"] / migration.MARKER_NAME).read_text(encoding="utf-8"))
        self.assertEqual(marker["status"], "done")

    def test_newer_settings_are_kept(self):
        self.seed()
        self.write(self.new["settings"] / "settings.json", "new")
        summary = self.run_migration()
        self.assertEqual(summary["skipped"], {"settings": "new folder not empty"})
        self.assertEqual((self.new["settings"] / "settings.json").read_text(encoding="utf-8"), "new")
        self.assertTrue((self.new["data"] / "forge.json").is_file())

    def test_not_enough_space_is_partial_and_retried(self):
        self.seed()
        with mock.patch.object(migration, "MIN_FREE_BYTES", 1 << 62):
            summary = self.run_migration()
        self.assertEqual(summary["status"], "partial")
        self.assertEqual(summary["errors"], {kind: "NotEnoughSpace" for kind in migration.KINDS})
        self.assertFalse((self.new["data"] / "forge.json").exists())
        self.assertEqual(self.run_migration()["status"], "done")
        self.assertTrue((self.new["data"] / "stash" / "skyrim" / "a.esp").is_file())

    def test_module_imports_only_the_standard_library(self):
        have = set(open(os.path.join(HERE, "decky_frozen_stdlib.txt")).read().split()) | set(sys.builtin_module_names)
        tree = ast.parse(open(os.path.join(REPO_ROOT, "py_modules", "legacy_migration.py")).read())
        for node in ast.walk(tree):
            names = [a.name for a in node.names] if isinstance(node, ast.Import) else (
                [node.module] if isinstance(node, ast.ImportFrom) else [])
            for name in names:
                self.assertIn(name.split(".")[0], have)


class CoreManagesUpdates(unittest.TestCase):
    def test_no_update_and_no_network_under_core(self):
        fetch = mock.AsyncMock(return_value={"version": "9.9.9", "hash": "0" * 64, "artifact": "x"})
        with mock.patch.object(main, "_core_manages_updates", return_value=True), \
                mock.patch.object(main, "_fetch_fork_update", fetch):
            answer = run(main.Plugin().get_plugin_update(True))
            reinstall = run(main.Plugin().get_reinstall_target())
            fetched = run(main._fetch_plugin_update(True))
        self.assertEqual(answer["managed_by"], "core")
        self.assertFalse(answer["update_available"])
        self.assertFalse(reinstall["ok"])
        self.assertEqual(reinstall["managed_by"], "core")
        self.assertEqual(fetched, {})
        fetch.assert_not_called()

    def test_without_core_the_fork_channel_is_used_whatever_the_version(self):
        newest = {"version": "9.9.9", "hash": "0" * 64, "artifact": main.FORK_RAW + "Nexus-Mods.zip", "notes": "n"}
        with mock.patch.object(main, "_core_manages_updates", return_value=False), \
                mock.patch.object(main, "_fetch_fork_update", mock.AsyncMock(return_value=newest)):
            fetched = run(main._fetch_plugin_update(True))
        self.assertEqual(fetched["artifact"], newest["artifact"])

    def test_core_is_detected_only_on_windows(self):
        if sys.platform != "win32":
            self.assertFalse(main._core_manages_updates())
        self.assertEqual(main.CORE_UNINSTALL_KEY, r"Software\Microsoft\Windows\CurrentVersion\Uninstall\Playhub")
        self.assertEqual(main.CORE_PUBLISHER, "Eternal")


class NxmHandlerFollowsTheFolder(unittest.TestCase):
    def test_a_handler_in_the_old_folder_is_registered_again(self):
        runtime = main.decky.DECKY_PLUGIN_RUNTIME_DIR
        old = os.path.join(os.path.dirname(os.path.abspath(runtime)), "Nexus Mods", "nxm-relay.ps1")
        plugin = main.Plugin()
        with mock.patch.object(main, "_registered_nxm_command", return_value=f'powershell.exe -File "{old}" "%1"'), \
                mock.patch.object(main.Plugin, "register_nxm_handler", mock.AsyncMock(return_value={"ok": True})) as reg:
            run(main._repoint_legacy_nxm_handler(plugin))
        reg.assert_awaited_once()

    def test_a_handler_in_this_folder_is_left_alone(self):
        runtime = main.decky.DECKY_PLUGIN_RUNTIME_DIR
        plugin = main.Plugin()
        with mock.patch.object(main, "_registered_nxm_command",
                               return_value=f'powershell.exe -File "{os.path.join(runtime, "nxm-relay.ps1")}" "%1"'), \
                mock.patch.object(main.Plugin, "register_nxm_handler", mock.AsyncMock()) as reg:
            run(main._repoint_legacy_nxm_handler(plugin))
        reg.assert_not_awaited()


if __name__ == "__main__":
    unittest.main()
