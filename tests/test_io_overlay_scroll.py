"""Replies longer than the dialogue box scroll instead of being cut off."""
import os
import unittest
os.environ.setdefault("QT_QPA_PLATFORM", "offscreen")
from PySide6.QtCore import QPoint, QPointF, Qt, QRect
from PySide6.QtGui import QWheelEvent
from PySide6.QtWidgets import QApplication
from resona_desktop_pet.ui.luna.io_overlay import IOOverlay

LONG_REPLY = "ご主人、今日はね、スーパーで玉ねぎがとっても安かったんだ。" * 20


class OverlayScrollTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.app = QApplication.instance() or QApplication([])

    def setUp(self):
        self.overlay = IOOverlay()
        self.overlay.set_bounds(QRect(0, 0, 360, 120))
        self.overlay.show()
        self.bar = self.overlay.body.verticalScrollBar()

    def tearDown(self):
        self.overlay.deleteLater()

    def wheel(self, widget, delta):
        point = QPointF(10, 10)
        event = QWheelEvent(point, widget.mapToGlobal(QPoint(10, 10)), QPoint(), QPoint(0, delta),
                            Qt.MouseButton.NoButton, Qt.KeyboardModifier.NoModifier, Qt.ScrollPhase.NoScrollPhase, False)
        QApplication.sendEvent(widget, event)

    def type_all(self):
        while self.overlay.typing_timer.isActive():
            self.overlay._type_next_char()

    def test_long_reply_can_be_scrolled_with_the_wheel(self):
        self.overlay.to_output(LONG_REPLY)
        self.assertGreater(self.bar.maximum(), 0)
        self.assertEqual(LONG_REPLY, self.overlay.body.toPlainText())
        self.wheel(self.overlay.body.viewport(), -120)
        self.assertGreater(self.bar.value(), 0)

    def test_typing_follows_the_newest_line(self):
        self.overlay.to_output(LONG_REPLY, animate=True)
        self.type_all()
        self.assertEqual(self.bar.maximum(), self.bar.value())

    def test_scrolling_up_stops_the_follow(self):
        self.overlay.to_output(LONG_REPLY, animate=True)
        for _ in range(len(LONG_REPLY) // 2):
            self.overlay._type_next_char()
        self.bar.setValue(0)
        self.type_all()
        self.assertEqual(0, self.bar.value())

    def test_new_reply_starts_from_the_top(self):
        self.overlay.to_output(LONG_REPLY)
        self.bar.setValue(self.bar.maximum())
        self.overlay.to_output("短い返事")
        self.assertEqual(0, self.bar.value())


if __name__ == "__main__":
    unittest.main()
