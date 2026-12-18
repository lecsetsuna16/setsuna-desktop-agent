"""Run the shipped browser handlers against a disconnected socket and fake DOM."""
from pathlib import Path
import shutil
import subprocess
import unittest


class WebReconnectTests(unittest.TestCase):
    @unittest.skipUnless(shutil.which("node"), "Node.js required for web client tests")
    def test_handshake_recovers_controls_without_losing_drafts_or_interrupting_playback(self):
        script = Path(__file__).resolve().parents[1] / "resona_desktop_pet/web_server/static/js/main.js"
        harness = """
const assert = require('node:assert/strict');
const window = { location: { protocol:'http:', host:'localhost' } };
const values = new Map();
const localStorage = {getItem: k => values.get(k), setItem: (k,v) => values.set(k,v)};
const element = () => ({style:{}, options:[], addEventListener(){}, appendChild(){}, focus(){}});
const document = {getElementById: element, createElement: element};
class WebSocket {send(){}}
const setTimeout = () => 0;
"""
        checks = """
const handshake = () => handleMessage({type:'handshake_ack', session_id:'test', config:{active_pack:'A'}});
textInput.value = 'draft';
handshake();
assert.equal(textInput.value, 'draft');
assert.equal(packId, 'default');
requestedPack = 'B';
handleMessage({type:'handshake_ack', session_id:'test', config:{active_pack:'B'}});
assert.equal(localStorage.getItem('resona_pack_id'), 'B');
assert.equal(packId, 'B');
handleMessage({type:'status',state:'thinking'});
assert(textInput.disabled);
socket.onclose();
connect();
handshake();
assert(!textInput.disabled && !sendBtn.disabled && !micBtn.disabled);
assert.equal(textInput.value, '');
isRecording = true;
handleMessage({type:'status',state:'listening',text:'recording'});
handshake();
assert(textInput.disabled && !micBtn.disabled);
isRecording = false;
handleMessage({type:'speak',text:'answer'});
handshake();
assert(textInput.disabled && textInput.value === 'answer');
"""
        result = subprocess.run([shutil.which("node"), "-"], text=True, encoding="utf8",
            input=harness + script.read_text(encoding="utf8") + checks, capture_output=True, timeout=10)
        self.assertEqual(0, result.returncode, result.stderr)
