import ast
import unittest
from pathlib import Path
from types import SimpleNamespace

from resona_desktop_pet.live2d import laugh_hold

LAUGH_TEXT = 'あはは……もう、そんなに見たいなら特別だよ。'


def steps(*runs):
    """runs of (seconds, level) -> per-20 ms levels"""
    return [level for seconds, level in runs for _ in range(round(seconds / laugh_hold.STEP_S))]


class LaughHoldTests(unittest.TestCase):
    def test_laugh_prefix(self):
        for text in ('あはは……', 'ははっ、', 'ふふっ', 'えへへ', 'アハハ！', '哈哈……真是的', '「あはは」'):
            self.assertTrue(laugh_hold.starts_with_laugh(text), text)
        for text in ('はい、そうです', 'もう！', '', None):
            self.assertFalse(laugh_hold.starts_with_laugh(text), text)

    def test_hold_ends_in_the_first_pause_after_the_laugh(self):
        # silence, three laugh syllables 0.1 s apart, a 0.5 s pause, then speech
        levels = steps((.36, 0), (.1, .6), (.1, 0), (.1, .6), (.1, 0), (.2, .6), (.5, 0), (1, .5))
        self.assertAlmostEqual(laugh_hold.hold_seconds(LAUGH_TEXT, levels), .96 + laugh_hold.AFTER_GAP_S)

    def test_a_short_blip_before_the_laugh_is_not_the_laugh(self):
        # 0.06 s blip, 0.4 s silence, laugh until 1.26 s, then the 「……」 pause (shaped like a real SoVITS clip)
        levels = steps((.06, 0), (.06, .1), (.4, 0), (.06, .6), (.1, 0), (.06, .6), (.14, 0), (.2, .6),
                       (.12, 0), (.06, .6), (.72, 0), (1, .5))
        self.assertAlmostEqual(laugh_hold.hold_seconds(LAUGH_TEXT, levels), 1.26 + laugh_hold.AFTER_GAP_S)

    def test_a_long_gap_inside_the_laugh_does_not_end_it(self):
        # 「あ」, 0.24 s gap, four 「は」 until 0.96 s, then the 「……」 pause (a real SoVITS clip)
        levels = steps((.06, 0), (.16, .6), (.24, 0), (.06, .6), (.08, 0), (.06, .6), (.08, 0), (.06, .6),
                       (.1, 0), (.06, .6), (1.06, 0), (1, .5))
        self.assertAlmostEqual(laugh_hold.hold_seconds(LAUGH_TEXT, levels), .96 + laugh_hold.AFTER_GAP_S)

    def test_a_short_pause_before_speech_ends_the_laugh(self):
        # a blip, silence, the laugh at 2.16-2.58 s, only 0.14 s before speech (a real SoVITS clip)
        levels = steps((.4, 0), (.08, .6), (1.68, 0), (.42, .6), (.14, 0), (.38, .5), (.1, 0), (1, .5))
        self.assertAlmostEqual(laugh_hold.hold_seconds(LAUGH_TEXT, levels), 2.58 + laugh_hold.AFTER_GAP_S)

    def test_long_silence_before_the_laugh(self):
        # a blip, ~1.8 s of silence, the laugh at 1.94-2.44 s, then the pause (a real SoVITS clip)
        levels = steps((.14, 0), (.02, .1), (1.78, 0), (.5, .6), (.44, 0), (1, .5))
        self.assertAlmostEqual(laugh_hold.hold_seconds(LAUGH_TEXT, levels), 2.44 + laugh_hold.AFTER_GAP_S)

    def test_limits(self):
        self.assertEqual(laugh_hold.hold_seconds('もう、見たいの？', steps((3, .5))), laugh_hold.NO_LAUGH_S)
        # laugh runs into speech without a pause: cut 1.2 s after its first sound
        self.assertAlmostEqual(laugh_hold.hold_seconds(LAUGH_TEXT, steps((1.5, 0), (3, .5))), 1.5 + laugh_hold.MAX_LAUGH_S)
        self.assertEqual(laugh_hold.hold_seconds(LAUGH_TEXT, steps((.2, .6), (.5, 0), (2, .5))), laugh_hold.MIN_S)
        self.assertEqual(laugh_hold.hold_seconds(LAUGH_TEXT, []), laugh_hold.NO_LAUGH_S)
        self.assertEqual(laugh_hold.hold_seconds(LAUGH_TEXT, steps((4, 0))), laugh_hold.NO_LAUGH_S)


class ControllerLaughHoldTests(unittest.TestCase):
    def setUp(self):
        # Load the two controller methods without starting the application.
        tree = ast.parse((Path(__file__).resolve().parents[1] / 'main.py').read_text(encoding='utf-8'))
        controller = next(n for n in tree.body if isinstance(n, ast.ClassDef) and n.name == 'ApplicationController')
        methods = [n for n in controller.body if isinstance(n, ast.FunctionDef) and n.name in ('_start_laugh_hold', '_end_laugh_hold')]
        self.timers, self.settings, self.position = [], {'laugh_hold': True}, None
        scope = {'laugh_hold': SimpleNamespace(file_levels=lambda path: steps((.2, 0), (.6, .6), (.4, 0), (1, .5)),
                                               hold_seconds=laugh_hold.hold_seconds),
                 'live2d_settings': lambda config: ('setsuna', self.settings),
                 'QTimer': SimpleNamespace(singleShot=lambda ms, fn: self.timers.append((ms, fn))),
                 'log': lambda message: None}
        exec(compile(ast.Module(body=methods, type_ignores=[]), 'laugh_hold_methods', 'exec'), scope)
        self.shown = []
        character = SimpleNamespace(live2d_enabled=True, current_emotion='<E:laugh>')
        window = SimpleNamespace(character=character, set_emotion=self.shown.append)
        player = SimpleNamespace(source='reply.wav', voice_position_ms=lambda: self.position)
        self.owner = SimpleNamespace(main_window=window, config=None, audio_player=player,
                                     _reply_voice_text=LAUGH_TEXT, _laugh_hold_id=0,
                                     _end_laugh_hold=lambda *a: scope['_end_laugh_hold'](self.owner, *a))
        self.start = lambda emotion: scope['_start_laugh_hold'](self.owner, emotion)

    def test_laugh_switches_to_smile_in_the_pause(self):
        self.start('<E:laugh>')
        self.assertEqual([ms for ms, _ in self.timers], [900])
        self.timers[0][1]()
        self.assertEqual(self.shown, ['<E:smile>'])

    def test_the_switch_waits_until_the_voice_has_played_that_long(self):
        # the voice starts 0.3-0.7 s after PlayingState, so at the first timer it has not reached 900 ms
        self.position = 600
        self.start('<E:laugh>')
        self.timers[0][1]()
        self.assertEqual((self.shown, self.timers[1][0]), ([], 300))
        self.position = 905
        self.timers[1][1]()
        self.assertEqual(self.shown, ['<E:smile>'])

    def test_only_laugh_on_models_that_enable_it(self):
        self.start('<E:smile_closed>')
        self.start(None)
        self.settings['laugh_hold'] = False
        self.start('<E:laugh>')
        self.settings['laugh_hold'] = True
        self.owner.main_window.character.live2d_enabled = False
        self.start('<E:laugh>')
        self.assertEqual(self.timers, [])

    def test_a_newer_reply_or_emotion_cancels_the_switch(self):
        self.start('<E:laugh>')
        self.start('<E:laugh>')
        self.timers[0][1]()
        self.owner.main_window.character.current_emotion = '<E:thinking>'
        self.timers[1][1]()
        self.assertEqual(self.shown, [])


if __name__ == '__main__':
    unittest.main()
