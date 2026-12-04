export type EvidenceBranchId = 'question' | 'method' | 'results' | 'ablation' | 'limits'

export type EvidenceSource = {
  anchor: string
  label: string
  /** optional quote row locator, only if verified header context */
  rowLabel?: string
}

export type EvidenceNode = {
  id: string
  title: string
  summary: string
  context?: string
  /** optional compact values as label/value, keep reported precision/uncertainties where key */
  metrics?: ReadonlyArray<{ label: string; value: string }>
  sources: ReadonlyArray<EvidenceSource>
}

export type EvidenceBranch = {
  id: EvidenceBranchId
  nodes: ReadonlyArray<EvidenceNode>
}

export type EvidenceExample = {
  arxivId: string
  title: string
  branches: ReadonlyArray<EvidenceBranch>
  /** reviewed HTML rendition, e.g. 2406.09246v1 */
  version: string
}

// Static evidence cards checked against the pinned arXiv HTML editions.
export const EVIDENCE_EXAMPLES: ReadonlyArray<EvidenceExample> = [
  {
    arxivId: '2406.09246',
    title: 'OpenVLA: An Open-Source Vision-Language-Action Model',
    version: '2406.09246v3',
    branches: [
      {
        id: 'question',
        nodes: [
          {
            id: 'openvla-question',
            title: '机器人操作策略能否泛化？',
            summary: '预训练视觉语言模型能否帮助机器人应对训练中未见的物体、场景和任务指令？',
            sources: [{ anchor: '#S1', label: '§1 引言' }],
          },
        ],
      },
      {
        id: 'method',
        nodes: [
          {
            id: 'openvla-method',
            title: '用动作词元微调视觉语言模型',
            summary: '模型融合 DINOv2 与 SigLIP 的视觉特征，由 Llama 2 根据图像和文字指令预测机器人动作。每个动作维度离散为 256 档。',
            sources: [
              { anchor: '#S3.F2', label: '图 2 · 模型架构' },
              { anchor: '#S3.SS2', label: '§3.2 训练方法' },
            ],
          },
        ],
      },
      {
        id: 'results',
        nodes: [
          {
            id: 'openvla-direct-evaluation',
            title: '两种机器人上的直接评测',
            summary: 'OpenVLA 在 WidowX 上的总体成功率高于 RT-2-X，但语义泛化类别例外；在 Google 机器人上，两者总体表现相近。',
            context: '未针对评测任务额外微调。每种方法在 WidowX 上执行 170 次、在 Google 机器人上执行 60 次；数值为平均成功率 ± 标准误。',
            metrics: [
              { label: 'WidowX · OpenVLA', value: '70.6 ± 3.2%' },
              { label: 'WidowX · RT-2-X', value: '50.6 ± 3.5%' },
              { label: 'Google 机器人 · OpenVLA', value: '85.0 ± 4.6%' },
              { label: 'Google 机器人 · RT-2-X', value: '78.3 ± 5.4%' },
            ],
            sources: [
              { anchor: '#S5.F3', label: '图 3 · WidowX 评测' },
              { anchor: '#S5.F4', label: '图 4 · Google 机器人评测' },
              { anchor: '#S5.SS1', label: '§5.1 直接评测' },
              { anchor: '#A2.T4', label: '表 4 · WidowX 明细', rowLabel: 'Mean Success Rate' },
              { anchor: '#A2.T6', label: '表 6 · Google 机器人明细', rowLabel: 'Mean Success Rate' },
            ],
          },
        ],
      },
      {
        id: 'ablation',
        nodes: [
          {
            id: 'openvla-data-and-vision-ablation',
            title: '训练数据与视觉编码器消融',
            summary: '训练数据从 OpenX 混合数据改为仅 BridgeData V2 后，平均成功率下降；在相同 BridgeData V2 条件下，再移除 DINOv2、仅保留 SigLIP，成功率进一步下降。',
            context: 'BridgeData V2 的 WidowX 评测子集：8 项代表任务，每项 10 次试验。',
            metrics: [
              { label: 'OpenVLA · OpenX 混合数据', value: '76.3 ± 4.8%' },
              { label: 'OpenVLA-Bridge · 仅 BridgeData V2', value: '45.6 ± 5.6%' },
              { label: 'OpenVLA-Bridge-SigLIP · 再移除 DINOv2', value: '40.6 ± 5.5%' },
            ],
            sources: [
              { anchor: '#A4.T9', label: '表 9 · WidowX 消融结果', rowLabel: 'Mean Success Rate' },
              { anchor: '#A4.SS1', label: '§D.1 OpenX 数据消融' },
              { anchor: '#A4.SS2', label: '§D.2 双编码器与单编码器' },
            ],
          },
        ],
      },
      {
        id: 'limits',
        nodes: [
          {
            id: 'openvla-limits',
            title: '观察输入与控制频率仍受限',
            summary: '当前模型只支持单张观测图像；要用于高频控制，仍需提高推理吞吐。作者也指出，所测任务的成功率通常低于 90%。',
            sources: [{ anchor: '#S6', label: '§6 讨论与局限' }],
          },
        ],
      },
    ],
  },
  {
    arxivId: '2503.14476',
    title: 'DAPO: An Open-Source LLM Reinforcement Learning System at Scale',
    version: '2503.14476v1',
    branches: [
      {
        id: 'question',
        nodes: [
          {
            id: 'dapo-question',
            title: '大规模推理强化学习如何复现？',
            summary: '作者研究长推理链强化学习中的策略熵塌缩、奖励噪声与训练不稳定，并公开算法、训练代码和数据。',
            sources: [{ anchor: '#S1', label: '§1 引言' }],
          },
        ],
      },
      {
        id: 'method',
        nodes: [
          {
            id: 'dapo-method',
            title: '分离裁剪上下限并动态采样',
            summary: '提高重要性比率的裁剪上限以保留探索空间；动态采样剔除回答全对或全错的题组。训练还使用词元级损失和超长回答奖励塑形。',
            sources: [
              { anchor: '#S3', label: '§3 DAPO 算法' },
              { anchor: '#S3.SS2', label: '§3.2 动态采样' },
            ],
          },
        ],
      },
      {
        id: 'results',
        nodes: [
          {
            id: 'dapo-aime-results',
            title: 'AIME 2024 平均准确率达到 50%',
            summary: 'DAPO 从 Qwen2.5-32B 基座训练。论文报告，其准确率超过图中的 DeepSeek-R1-Zero-Qwen-32B，训练步数约为后者的一半。',
            context: 'AIME 2024 评测重复 32 次取平均（avg@32），采样温度为 1.0、top-p 为 0.7。训练步数比例不是算力或耗时比例。',
            metrics: [
              { label: 'DAPO · AIME 2024 avg@32', value: '50%' },
              { label: 'DeepSeek-R1-Zero-Qwen-32B · 表中对照', value: '47%' },
            ],
            sources: [
              { anchor: '#S4.SS2', label: '§4.2 主要结果' },
              { anchor: '#S0.F1', label: '图 1 · 训练步数与准确率' },
              { anchor: '#S4.SS1', label: '§4.1 评测设置' },
            ],
          },
        ],
      },
      {
        id: 'ablation',
        nodes: [
          {
            id: 'dapo-progressive-ablation',
            title: '逐项加入训练改动',
            summary: '表 1 从朴素 GRPO 起逐项叠加五项改动；在前四项已启用的配置上，再加入动态采样，准确率从 42% 升至 50%。',
            context: 'AIME 2024 avg@32。表中为累积配置，各项增益不等于单独使用该改动的效果。',
            metrics: [
              { label: '朴素 GRPO', value: '30%' },
              { label: '加入超长过滤', value: '36%' },
              { label: '再加入 Clip-Higher', value: '38%' },
              { label: '再加入超长软惩罚', value: '41%' },
              { label: '再加入词元级损失', value: '42%' },
              { label: '再加入动态采样（DAPO）', value: '50%' },
            ],
            sources: [{ anchor: '#S4.T1', label: '表 1 · 逐项叠加结果' }],
          },
        ],
      },
      {
        id: 'limits',
        nodes: [
          {
            id: 'dapo-limits',
            title: '实验聚焦数学任务',
            summary: '论文用数学任务评估训练方法；这里的 AIME 准确率不能说明该方法在其他类型任务上的表现。',
            sources: [{ anchor: '#S4.SS1', label: '§4.1 实验范围' }],
          },
        ],
      },
    ],
  },
  {
    arxivId: '2410.24164',
    title: 'π0: A Vision-Language-Action Flow Model for General Robot Control',
    version: '2410.24164v1',
    branches: [
      {
        id: 'question',
        nodes: [
          {
            id: 'pi0-question',
            title: '同一模型能否控制不同机器人？',
            summary: '作者探索能否用一个预训练模型控制不同配置的机器人，并通过后训练学习复杂、多阶段的灵巧操作。',
            sources: [{ anchor: '#S1', label: '§I 引言' }],
          },
        ],
      },
      {
        id: 'method',
        nodes: [
          {
            id: 'pi0-method',
            title: '用条件流匹配预测连续动作序列',
            summary: '视觉语言主干用 PaliGemma 初始化，动作专家处理机器人自身状态与动作；模型用条件流匹配预测接下来的一段连续动作。',
            metrics: [{ label: '每个动作块的长度', value: '50 个动作时间步' }],
            sources: [
              { anchor: '#S4', label: '§IV 模型' },
              { anchor: '#S2.F3', label: '图 3 · 训练与模型结构' },
            ],
          },
        ],
      },
      {
        id: 'results',
        nodes: [
          {
            id: 'pi0-zero-shot-results',
            title: '预训练模型的零样本评测',
            summary: '不做后训练时，完整 π0 在五项任务的归一化得分均高于论文内的对照方法；折衬衫和简单清桌的得分接近满分。',
            context: '还评测了困难清桌、杂货装袋和从烤面包机取吐司。每种方法对每项任务做 10 次试验；部分完成可得分。',
            metrics: [
              { label: '归一化满分', value: '1.0' },
              { label: '完整 π0 预训练步数', value: '700,000 步' },
              { label: '步数对照版 π0 预训练步数', value: '160,000 步' },
            ],
            sources: [
              { anchor: '#S6.F7', label: '图 7 · 零样本评测结果' },
              { anchor: '#S6.SS1', label: '§VI-A 基座模型评测' },
            ],
          },
        ],
      },
      {
        id: 'ablation',
        nodes: [
          {
            id: 'pi0-pretraining-ablation',
            title: '机器人预训练与从头训练对照',
            summary: '在新任务上，论文比较从 π0 的机器人预训练权重微调与在目标任务上从头训练。预训练的收益通常在更接近预训练任务的新任务上更大。',
            context: '图 11 比较多种微调数据量，每项任务取 10 次试验的平均；“约 2 倍”是论文报告的部分条件下的表现，不是跨任务平均。',
            metrics: [{ label: '部分条件下的得分（预训练／从头训练）', value: '约 2 倍' }],
            sources: [
              { anchor: '#S6.F11', label: '图 11 · 不同数据量下的微调结果' },
              { anchor: '#S6.SS3', label: '§VI-C 新灵巧任务评测' },
            ],
          },
        ],
      },
      {
        id: 'limits',
        nodes: [
          {
            id: 'pi0-limits',
            title: '数据配比与任务可靠性仍不明确',
            summary: '并非所有测试任务都能稳定完成；还不知道哪些预训练数据最有帮助、如何分配权重，以及怎样预测接近满分所需的数据量。',
            sources: [{ anchor: '#S7', label: '§VII 讨论与局限' }],
          },
        ],
      },
    ],
  },
]
