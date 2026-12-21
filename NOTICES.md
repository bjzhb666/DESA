# Notices and sources

## Implementation and project page

The DESA merge method integrates with [MergeKit](https://github.com/arcee-ai/mergekit/tree/add55c029182bbbc6f45b8867eee160ff0195bfe). The implementation retains its original copyright notice and LGPL-3.0-only license. See [LICENSE](LICENSE) and the accompanying [GNU GPL v3](COPYING). The example adapts the experiment's checkpoint paths for the public model repositories.

The paper and figures are by the authors of DESA. The site includes [DM Sans](docs/assets/dmsans-OFL.txt) and [Newsreader](docs/assets/newsreader-OFL.txt) under the SIL Open Font License.

## Checkpoints

The math expert fine-tunes Qwen2.5-7B-Instruct with GRPO on [DAPO-Math-17k](https://huggingface.co/datasets/BytedTsinghua-SIA/DAPO-Math-17k). DESA-7B modifies the same base by merging five experts. Each repository includes a copy of the base model's license in `LICENSE-QWEN`. The following references document the upstream terms. The code license above applies to the implementation only.

| Component | Upstream terms |
| --- | --- |
| [Qwen2.5-7B-Instruct](https://huggingface.co/Qwen/Qwen2.5-7B-Instruct/tree/a09a35458c702b33eeacc393d103063234e8bc28) | [Apache License 2.0](https://huggingface.co/Qwen/Qwen2.5-7B-Instruct/blob/a09a35458c702b33eeacc393d103063234e8bc28/LICENSE), copyright 2024 Alibaba Cloud |
| [ToolRL](https://huggingface.co/emrecanacikgoz/Qwen2.5-7B-Instruct-ToolRL-grpo-cold) | Apache License 2.0 |
| [Table-R1](https://huggingface.co/Table-R1/Table-R1-Zero-7B) | The model repository does not declare a separate license. Check the [authors' project](https://github.com/Table-R1/Table-R1) and applicable terms before reuse. |
| [GiGPO](https://huggingface.co/langfeng01/GiGPO-Qwen2.5-7B-Instruct-ALFWorld) | Apache License 2.0 |
| [AlphaMed](https://huggingface.co/che111/AlphaMed-7B-instruct-rl) | [MIT License](https://opensource.org/license/mit), as declared by the model card |

## Evaluation

The evaluation kit credits the benchmark and code authors in `data_sources.md` and `NOTICE.md`. Individual datasets retain their original terms. Five inputs without an explicit redistribution license in their dataset cards are fetched from their publishers at pinned revisions. The package verifies all 696 input files against their SHA-256 digests.
