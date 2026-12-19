"""The system prompt keeps stable layers first so Claude's explicit cache and DeepSeek's prefix cache both hit."""
from datetime import datetime
from pathlib import Path
import shutil
from types import SimpleNamespace
import tempfile
import unittest

from resona_desktop_pet.backend.llm_backend import (
    CACHE_BREAK, MEMORY_RULES, ConversationHistory, LLMBackend, _apply_cache_break,
)

SYSTEM = {"role": "system", "content": "STABLE" + CACHE_BREAK + "CLOCK 12:00"}
USER = {"role": "user", "content": "hi"}


class CacheBreakTests(unittest.TestCase):
    def test_claude_gets_a_cached_stable_block(self):
        system = _apply_cache_break([SYSTEM, USER], cache=True)[0]
        self.assertEqual([{"type": "text", "text": "STABLE", "cache_control": {"type": "ephemeral"}},
                          {"type": "text", "text": "CLOCK 12:00"}], system["content"])

    def test_other_providers_get_plain_text_without_the_marker(self):
        resolved = _apply_cache_break([SYSTEM, USER], cache=False)
        self.assertEqual("STABLE\n\nCLOCK 12:00", resolved[0]["content"])
        self.assertIs(USER, resolved[1])

    def test_empty_volatile_part_is_dropped(self):
        message = {"role": "system", "content": "STABLE" + CACHE_BREAK}
        self.assertEqual(1, len(_apply_cache_break([message], cache=True)[0]["content"]))
        self.assertEqual("STABLE", _apply_cache_break([message], cache=False)[0]["content"])

    def test_original_messages_are_not_modified(self):
        _apply_cache_break([SYSTEM], cache=True)
        self.assertIsInstance(SYSTEM["content"], str)


class SystemLayerTests(unittest.TestCase):
    def test_daily_log_goes_after_the_stable_rules(self):
        packs = Path(tempfile.mkdtemp())
        self.addCleanup(shutil.rmtree, packs)
        memory = packs / "demo" / "memory"
        memory.mkdir(parents=True)
        (memory / "MEMORY.txt").write_text("[2026-01-01] 测试事实\n", encoding="utf-8")
        (memory / f"{datetime.now():%Y-%m-%d}.txt").write_text("12:00 今天的提问\n", encoding="utf-8")
        backend = object.__new__(LLMBackend)
        backend.config = SimpleNamespace(pack_manager=SimpleNamespace(packs_dir=packs, active_pack_id="demo"),
                                         get_prompt=lambda pack_id=None: "BASE PROMPT")
        backend.history = ConversationHistory()
        from resona_desktop_pet.backend.memory_store import tool_definitions
        backend._mcp_manager = SimpleNamespace(enabled=True,
                                                get_tools=lambda **kw: tool_definitions())

        stable, volatile = backend._build_system_layers(pack_id="demo", source="desktop")
        self.assertTrue(stable.endswith(MEMORY_RULES))
        self.assertIn("测试事实", stable)
        self.assertNotIn("今天的提问", stable)
        self.assertIn("[Recent Activity]", volatile)


if __name__ == "__main__":
    unittest.main()
