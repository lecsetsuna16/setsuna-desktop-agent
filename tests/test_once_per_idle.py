"""An idle rule with once_per_idle speaks once while the user is away, then waits for keyboard/mouse input."""
from types import SimpleNamespace
import unittest

from resona_desktop_pet.behavior_monitor import BehaviorMonitor

RULE = {"id": "idle", "logic": "AND", "probability": 1.0, "cooldown": 0, "max_triggers": 9999,
        "once_per_idle": True, "conditions": [{"type": "idle_duration", "sec": 1080}], "actions": [{"type": "speak"}]}


class OncePerIdleTests(unittest.TestCase):
    def setUp(self):
        self.fired = []
        monitor = SimpleNamespace(
            triggers=[dict(RULE)], global_history={}, trigger_counts={}, _idle_latch={}, last_cycle_idle=0.0,
            config=SimpleNamespace(debug_trigger=False, trigger_cooldown=0, disable_actions=False),
            controller=SimpleNamespace(main_window=SimpleNamespace(stats={}), singing_triggers_suppressed=False),
            trigger_matched=SimpleNamespace(emit=self.fired.append),
        )
        monitor._check_recursive_logic = lambda node, win, idle, *a, **k: idle > node["conditions"][0]["sec"]
        self.monitor = monitor

    def tick(self, now, idle):
        BehaviorMonitor._evaluate_rules(self.monitor, now, None, idle, {}, "", {}, False)
        self.monitor.last_cycle_idle = idle

    def test_fires_once_until_input_resets_idle(self):
        self.tick(1000, 1000)           # not idle long enough
        self.tick(1100, 1100)           # fires
        self.tick(2000, 2000)           # still away: stays quiet despite zero cooldown
        self.tick(5000, 5000)
        self.assertEqual(1, len(self.fired))
        self.tick(5001, 0.5)            # mouse moved
        self.tick(6100, 1099)           # away again, not yet 1080s past threshold... just under
        self.tick(6102, 1101)           # fires again
        self.assertEqual(2, len(self.fired))

    def test_rules_without_the_flag_keep_repeating(self):
        self.monitor.triggers[0].pop("once_per_idle")
        for now in (1100, 1200, 1300):
            self.tick(now, now)
        self.assertEqual(3, len(self.fired))


if __name__ == "__main__":
    unittest.main()
