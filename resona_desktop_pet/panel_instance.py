"""One controller per installation. A local connection only requests its panel."""
import hashlib
import os
from pathlib import Path

from PySide6.QtCore import QLockFile, QObject, Signal
from PySide6.QtNetwork import QLocalServer, QLocalSocket


class PanelInstance(QObject):
    requested = Signal()

    def __init__(self, root, parent=None):
        super().__init__(parent)
        root = Path(root).resolve()
        key = hashlib.sha256(os.fsencode(os.path.normcase(str(root)))).hexdigest()[:24]
        self.name = "SetsunaPanel-" + key
        self.lock = QLockFile(str(root / "logs" / "desktop.lock"))
        self.lock.setStaleLockTime(0)
        self.server = QLocalServer(self)
        # Allow the same Windows user to activate an already elevated pet.
        self.server.setSocketOptions(QLocalServer.SocketOption.UserAccessOption)
        self.server.newConnection.connect(self._receive)

    def notify(self):
        client = QLocalSocket()
        client.connectToServer(self.name)
        if not client.waitForConnected(300):
            return False
        client.disconnectFromServer()
        return True

    def listen(self):
        # Windows permits multiple listeners on a pipe, so serialize startup.
        if not self.lock.tryLock(0):
            if self.notify():
                return False
            raise RuntimeError("无法获取启动锁，请检查 logs 目录的写入权限或稍后重试。")
        if not self.server.listen(self.name):
            self.lock.unlock()
            raise RuntimeError(self.server.errorString())
        return True

    def _receive(self):
        while self.server.hasPendingConnections():
            client = self.server.nextPendingConnection()
            client.close()
            client.deleteLater()
        self.requested.emit()

    def close(self):
        self.server.close()
        if self.lock.isLocked():
            self.lock.unlock()
