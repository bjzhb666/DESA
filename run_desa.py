# SPDX-License-Identifier: CC-BY-NC-SA-4.0

"""Register DESA with MergeKit for one mergekit-yaml invocation."""

from mergekit.merge_methods import register
from mergekit.scripts.run_yaml import main

from desa import desa_merge

if __name__ == "__main__":
    register(desa_merge)
    main()
