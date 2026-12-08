import runpy
import sys
from pathlib import Path

LIBS = r"E:\本地知识库\my-agent\.tools\python-libs"
script = Path(sys.argv[1]).resolve()
sys.path.insert(0, LIBS)
sys.path.insert(0, str(script.parent))
sys.argv = [str(script)] + sys.argv[2:]
runpy.run_path(str(script), run_name="__main__")
