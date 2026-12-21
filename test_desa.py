# SPDX-License-Identifier: CC-BY-NC-SA-4.0

"""Run with python -m unittest -v test_desa. No checkpoints or GPU needed."""

import unittest
from pathlib import Path

import torch
import yaml
from mergekit.config import MergeConfiguration
from mergekit.merge_methods import merge_tensors

from desa import desa_merge


class DesaTest(unittest.TestCase):
    def test_retention_floor(self):
        # Orthogonal updates start with energies 4 and 1. A 75% floor
        # reserves 3 for the first expert and leaves 2 for the second.
        base = torch.ones(2, 2)
        first = base + torch.diag(torch.tensor([2.0, 0.0]))
        second = base + torch.diag(torch.tensor([0.0, 1.0]))
        result = merge_tensors(
            [base, first, second],
            desa_merge,
            base_index=0,
            parameters={"beta": 1.5, "floor": [0.75, 0.0]},
        )
        expected = base + torch.diag(torch.tensor([3.0, 2.0]).sqrt())
        torch.testing.assert_close(result, expected)

    def test_paper_preset(self):
        cfg = yaml.safe_load(Path(__file__).with_name("desa.yml").read_text())
        MergeConfiguration.model_validate(cfg)
        self.assertEqual(cfg["merge_method"], desa_merge.spec.name)
        self.assertEqual(len(cfg["models"]), 5)
        params = cfg["parameters"].copy()
        for key in ("weight", "floor"):
            params[key] = [m["parameters"][key] for m in cfg["models"]]

        # Five equally strong, independent rank-one updates in BF16 should
        # contribute one direction each, scaled by the global coefficient.
        eye = torch.eye(5, dtype=torch.bfloat16)
        experts = [torch.diag(row) for row in eye]
        result = merge_tensors(
            [torch.zeros_like(eye), *experts],
            desa_merge,
            base_index=0,
            parameters=params,
        )
        torch.testing.assert_close(result, eye * params["scaling_coefficient"])


if __name__ == "__main__":
    unittest.main()
