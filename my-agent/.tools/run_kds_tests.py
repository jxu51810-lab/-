import sys
import unittest
from pathlib import Path

LIBS = r"E:\本地知识库\my-agent\.tools\python-libs"
SCRIPTS = Path(r"E:\本地知识库\KDS\05-scripts")
sys.path.insert(0, LIBS)
sys.path.insert(0, str(SCRIPTS))
suite = unittest.defaultTestLoader.discover(
    str(SCRIPTS), pattern="test_*.py", top_level_dir=str(SCRIPTS)
)
result = unittest.TextTestRunner(verbosity=1).run(suite)
sys.exit(0 if result.wasSuccessful() else 1)
