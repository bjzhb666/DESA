# DESA: Delivered-Energy Spectral Allocation for Merging Reinforced Experts (ICLR 2027)

**Accepted at ICLR 2027** · 本文已被 ICLR 2027 录用 · [CC BY-NC-SA 4.0](LICENSE)

[Project page · 中文 / English](https://bjzhb666.github.io/DESA/) · [Paper](docs/DESA.pdf) · [BibTeX](docs/DESA.bib) · [Expert models](#expert-models) · [Merge recipe](desa.yml) · [Evaluation](#evaluate-a-checkpoint)

Hongbo Zhao<sup>∗</sup>, Fanhu Zeng<sup>∗</sup>, Mingkun Yang<sup>∗</sup>, Fei Zhu, Zhibo Yang<sup>†</sup>, Shuai Bai, Gaofeng Meng, Zhaoxiang Zhang<sup>†</sup>

<sup>∗</sup> Equal contribution &nbsp; <sup>†</sup> Corresponding authors

DESA combines experts trained with verifiable rewards into a single model. Some experts produce much larger parameter updates than others. DESA adjusts how much energy each expert contributes in a shared spectral frame, while reserving a minimum share for capabilities that are sensitive to this adjustment. The merge requires no additional training.

In the language experiment, merging five Qwen2.5-7B-Instruct experts raises mean accuracy from **43.17% to 68.62%**. The merged model recovers **82.29%** of the specialists' gains on average.

## Models and evaluation

| Release | Contents | Hugging Face | ModelScope |
| --- | --- | --- | --- |
| **DESA-7B** | Five-expert text checkpoint from Table 2, BF16 | [Model](https://huggingface.co/z-hb/DESA-7B) | [模型](https://modelscope.cn/models/zhaohongbo/DESA-7B) |
| **Math-DAPO17k-GRPO-s400** | Math expert at step 400, BF16 | [Model](https://huggingface.co/z-hb/Math-DAPO17k-GRPO-s400) | [模型](https://modelscope.cn/models/zhaohongbo/Math-DAPO17k-GRPO-s400) |
| **DESA-Eval** | Five text tasks, evaluation scripts, benchmark inputs and scores | [Dataset](https://huggingface.co/datasets/z-hb/DESA-Eval) | [评测集](https://modelscope.cn/datasets/zhaohongbo/DESA-Eval) |

## Expert models

All five language experts share the [Qwen2.5-7B-Instruct](https://huggingface.co/Qwen/Qwen2.5-7B-Instruct) base ([revision `a09a3545`](https://huggingface.co/Qwen/Qwen2.5-7B-Instruct/tree/a09a35458c702b33eeacc393d103063234e8bc28)). We trained the math expert on [DAPO-Math-17k](https://huggingface.co/datasets/BytedTsinghua-SIA/DAPO-Math-17k) and used the four other checkpoints as released by their authors. The rows follow the input order in [desa.yml](desa.yml). Table 7 of the [paper](docs/DESA.pdf) describes each expert's training objective.

| Domain | Expert | Hugging Face checkpoint | Revision |
| --- | --- | --- | --- |
| Tool use | ToolRL | [emrecanacikgoz/Qwen2.5-7B-Instruct-ToolRL-grpo-cold](https://huggingface.co/emrecanacikgoz/Qwen2.5-7B-Instruct-ToolRL-grpo-cold) | [`9302d4a3`](https://huggingface.co/emrecanacikgoz/Qwen2.5-7B-Instruct-ToolRL-grpo-cold/tree/9302d4a30879dea4da6781f55bcea76a7bf799ce) |
| Table reasoning | Table-R1 | [Table-R1/Table-R1-Zero-7B](https://huggingface.co/Table-R1/Table-R1-Zero-7B) | [`b3725a31`](https://huggingface.co/Table-R1/Table-R1-Zero-7B/tree/b3725a31c48f2c7fec3178b5276126981b807542) |
| Embodied control | GiGPO | [langfeng01/GiGPO-Qwen2.5-7B-Instruct-ALFWorld](https://huggingface.co/langfeng01/GiGPO-Qwen2.5-7B-Instruct-ALFWorld) | [`895c9fe1`](https://huggingface.co/langfeng01/GiGPO-Qwen2.5-7B-Instruct-ALFWorld/tree/895c9fe1db239ae6140ffec7801a51e157292f83) |
| Math | GRPO, step 400 (ours) | [z-hb/Math-DAPO17k-GRPO-s400](https://huggingface.co/z-hb/Math-DAPO17k-GRPO-s400) | [`34c8668e`](https://huggingface.co/z-hb/Math-DAPO17k-GRPO-s400/tree/34c8668e0c88125d114057f68757904d2f3f1665) |
| Medical QA | AlphaMed | [che111/AlphaMed-7B-instruct-rl](https://huggingface.co/che111/AlphaMed-7B-instruct-rl) | [`008d7837`](https://huggingface.co/che111/AlphaMed-7B-instruct-rl/tree/008d7837ae9110b64a31cbc425b1363dbb27eb5e) |

The separate vision-language experiment in Table 3 starts from **OneThinker-SFT** ([Hugging Face](https://huggingface.co/OneThink/OneThinker-SFT-Qwen3-8B) · [ModelScope](https://modelscope.cn/models/OneThink/OneThinker-SFT-Qwen3-8B)). We trained four GRPO experts for spatial reasoning, video object localization, temporal grounding and multimodal math. This release covers the five language experts above.

## Try DESA-7B

The two checkpoints we release each contain four Safetensors shards and a tokenizer. Install PyTorch, `transformers==4.57.6` and `accelerate` in a Python environment.

```python
from transformers import AutoModelForCausalLM, AutoTokenizer

name = "z-hb/DESA-7B"
tokenizer = AutoTokenizer.from_pretrained(name)
model = AutoModelForCausalLM.from_pretrained(name, dtype="auto", device_map="auto")
messages = [{"role": "user", "content": "Visits rose from 120 to 156. What was the percentage increase?"}]
prompt = tokenizer.apply_chat_template(messages, tokenize=False, add_generation_prompt=True)
inputs = tokenizer(prompt, return_tensors="pt", add_special_tokens=False).to(model.device)
output = model.generate(**inputs, max_new_tokens=256, do_sample=False)
print(tokenizer.decode(output[0, inputs.input_ids.shape[1]:], skip_special_tokens=True))
```

## Merge the five experts

The [implementation](desa.py) registers a merge method with [MergeKit](https://github.com/arcee-ai/mergekit). Use a separate environment with Git, Python 3.10 or later, and a CUDA-compatible build of PyTorch. The two tests use tiny tensors on CPU and require no model downloads.

```bash
git clone https://github.com/bjzhb666/DESA.git
cd DESA
python -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements.txt
python -m unittest -v test_desa
```

[desa.yml](desa.yml) lists the base model and five experts in merge order. MergeKit downloads them from the Hub. To work offline, replace each repository reference, including its revision, with a local checkpoint directory.

```bash
PYTHONHASHSEED=0 python run_desa.py desa.yml ./merged-desa \
  --cuda --read-to-gpu --random-seed 1234 --num-threads 8 --out-shard-size 5B -v
```

The preset uses equal weights, `beta=1.5`, `gate_p=0` and energy preservation. The paper and [desa.yml](desa.yml) set the GiGPO retention floor to `0.88` and the global scale to `1.25`. All other floors are zero. For the full-precision values saved with the evaluated checkpoint, use [mergekit_config.yml](https://huggingface.co/z-hb/DESA-7B/blob/main/mergekit_config.yml).

The original experiment used a modified MergeKit 0.1.4 and Transformers 4.57.6. This release ports the method to the [pinned MergeKit 0.1.5 API](https://github.com/arcee-ai/mergekit/tree/add55c029182bbbc6f45b8867eee160ff0195bfe). The implementation retains the original inverse square root convention, `1 / (sqrt(abs(λ)) + 1e-12)`. For a direct comparison with the paper, use the released checkpoint. Numerical results can vary across libraries and hardware. If you serve a fresh merge with an older Transformers version, check that it reads `rope_theta=1000000`.

## Evaluate a checkpoint

Download `DESA-Eval.zip` from either dataset repository above. The package includes all five scoring pipelines, two CSV files and a checksum manifest. The following commands prepare the exact benchmark inputs and preview the evaluation jobs without running inference.

```bash
unzip DESA-Eval.zip
cd DESA-Eval
python -m pip install huggingface_hub
python prepare_data.py
python prepare_data.py --verify
python 03_eval/recheck_desa.py
```

For a full run, follow `03_eval/README.md` in the archive to install vLLM and the BFCL and ALFWorld environments. Set `MODEL` to your local DESA-7B folder. The released checkpoint carries the base chat template, so its directory can also supply the tokenizer.

```bash
MODEL=/path/to/DESA-7B
python 03_eval/recheck_desa.py --model "$MODEL" --base "$MODEL" --check
python 03_eval/recheck_desa.py --model "$MODEL" --base "$MODEL" --run ./new-results --gpus 0
```

## Reported results

| Language task | Base | Specialist | DESA-7B | Recovery |
| --- | ---: | ---: | ---: | ---: |
| Table reasoning | 63.37 | 78.18 | 74.44 | 74.74% |
| Math | 42.89 | 52.10 | 49.83 | 75.31% |
| Tool use | 47.46 | 61.06 | 57.06 | 70.59% |
| Embodied control | 1.50 | 96.67 | 95.00 | 98.25% |
| Medical QA | 60.62 | 67.26 | 66.76 | 92.54% |
| **Mean** | **43.17** | **71.05** | **68.62** | **82.29%** |

Each row uses the specialist for that domain. Recovery is the fraction of that expert's gain over the base retained by DESA. We compute it separately for each domain, then average the five ratios.

The separate vision-language experiment in Table 3 reports 57.34% mean accuracy and 114.70% mean recovery. The [interactive results](https://bjzhb666.github.io/DESA/#results) cover both pools. The checkpoints and evaluation package here cover the text experiment.

## Citation

```bibtex
@inproceedings{zhao2027desa,
  title     = {{DESA}: Delivered-Energy Spectral Allocation for Merging Reinforced Experts},
  author    = {Hongbo Zhao and Fanhu Zeng and Mingkun Yang and Fei Zhu and
               Zhibo Yang and Shuai Bai and Gaofeng Meng and Zhaoxiang Zhang},
  booktitle = {International Conference on Learning Representations},
  year      = {2027}
}
```

## License

The authors release their original DESA materials under [Creative Commons Attribution-NonCommercial-ShareAlike 4.0 International (CC BY-NC-SA 4.0)](https://creativecommons.org/licenses/by-nc-sa/4.0/). Credit the authors, link to the license, and indicate changes. Use the material only for noncommercial purposes and share adaptations under the same terms.

This covers the authors' original project materials, merge recipe, evaluation results and contributions to the released checkpoints. The imported MergeKit method in [desa.py](desa.py) retains [LGPL-3.0-only](licenses/LGPL-3.0-only.txt). Third-party software, pretrained models, benchmark inputs and fonts retain their own terms. See [notices and sources](NOTICES.md).
