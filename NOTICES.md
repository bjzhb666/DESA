# Notices and sources

## DESA materials

The authors license their original DESA materials under [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/). The [full license](LICENSE) applies to rights the authors hold in this release. Cite Hongbo Zhao et al., *DESA: Delivered-Energy Spectral Allocation for Merging Reinforced Experts*, ICLR 2027, and [link to the project](https://bjzhb666.github.io/DESA/). The items below retain their upstream notices and terms.

## Implementation and project page

The imported method in [desa.py](desa.py) integrates with [MergeKit](https://github.com/arcee-ai/mergekit/tree/add55c029182bbbc6f45b8867eee160ff0195bfe). This file retains its original copyright notice and [LGPL-3.0-only license](licenses/LGPL-3.0-only.txt), with the accompanying [GNU GPL v3](licenses/GPL-3.0.txt). The example adapts the experiment's checkpoint paths for the public model repositories.

The paper and figures are by the authors of DESA. The site includes [DM Sans](docs/assets/dmsans-OFL.txt) and [Newsreader](docs/assets/newsreader-OFL.txt) under the SIL Open Font License.

## Checkpoints

The math expert fine-tunes Qwen2.5-7B-Instruct with GRPO on [DAPO-Math-17k](https://huggingface.co/datasets/BytedTsinghua-SIA/DAPO-Math-17k). DESA-7B modifies the same base by merging five experts. CC BY-NC-SA 4.0 covers the authors' contributions to the checkpoints. Each repository includes a copy of the base model's license in `LICENSE-QWEN`.

| Component | Upstream terms |
| --- | --- |
| [Qwen2.5-7B-Instruct](https://huggingface.co/Qwen/Qwen2.5-7B-Instruct/tree/a09a35458c702b33eeacc393d103063234e8bc28) | [Apache License 2.0](https://huggingface.co/Qwen/Qwen2.5-7B-Instruct/blob/a09a35458c702b33eeacc393d103063234e8bc28/LICENSE), copyright 2024 Alibaba Cloud |
| [ToolRL](https://huggingface.co/emrecanacikgoz/Qwen2.5-7B-Instruct-ToolRL-grpo-cold) | Apache License 2.0 |
| [Table-R1](https://huggingface.co/Table-R1/Table-R1-Zero-7B) | The model repository does not declare a separate license. Check the [authors' project](https://github.com/Table-R1/Table-R1) and applicable terms before reuse. |
| [GiGPO](https://huggingface.co/langfeng01/GiGPO-Qwen2.5-7B-Instruct-ALFWorld) | Apache License 2.0 |
| [AlphaMed](https://huggingface.co/che111/AlphaMed-7B-instruct-rl) | [MIT License](https://opensource.org/license/mit), as declared by the model card |

## Evaluation

The evaluation kit credits the benchmark and code authors in `data_sources.md` and `NOTICE.md`. Individual datasets retain their original terms. Five inputs without an explicit redistribution license in their dataset cards are fetched from their publishers at pinned revisions. The package verifies all 696 input files against their SHA-256 digests.
