# Bundle decoded scene loops for direct file:// playback.
import base64, json
from pathlib import Path
shop = Path(__file__).resolve().parents[1]
sounds = shop / 'sounds'
import re
files = dict(re.findall(r"(\w+):\s*'sounds/([^']+)'", (shop / 'sketch.js').read_text()))
data = {key: 'data:audio/wav;base64,' + base64.b64encode((sounds / name).read_bytes()).decode() for key, name in files.items()}
(shop / 'assets' / 'file-audio.js').write_text('window.SEROTONIN_FILE_AUDIO=' + json.dumps(data, separators=(',', ':')) + ';\n')
