"""Run the my-agent Python unittest suite with an explicit repo path.

Kept outside the vendored Python directory and invoked with -I so that
the interpreter does not pick up modules from the current directory.
"""

import sys
import unittest

ROOT = r"E:\本地知识库\my-agent"
sys.path.insert(0, ROOT)

suite = unittest.defaultTestLoader.discover(
    ROOT + r"\tests", pattern="test_*.py"
)
result = unittest.TextTestRunner(verbosity=2).run(suite)
sys.exit(0 if result.wasSuccessful() else 1)
