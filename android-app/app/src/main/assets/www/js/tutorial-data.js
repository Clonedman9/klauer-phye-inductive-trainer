/**
 * Structured Tutorial Textbook & Official 10-Lesson Syllabus Data
 * Strictly aligned with Klauer & Phye (1994, 2008) & Klauer, Willmes, & Phye (2002)
 */
(function (global) {
  'use strict';

  const PARADIGMS = {
    GE: {
      code: 'GE',
      name: '概括 / 泛化',
      enName: 'Generalization',
      facet: 'a₁b₁',
      branch: 'attr',
      branchName: '属性分支 b₁ · P(x)',
      operation: 'sim',
      operationName: '求同 a₁（相同点）',
      formula: '∀x ∈ S, P(x)',
      formats: '建构归类（5选3）、类别扩充、归纳共同特征',
      summary: '在一组对象中逐维扫描个体属性，发现所有目标成员唯一共享的不变属性。',
      solveSteps: [
        '任取集合中的两个对象，逐项列出它们的颜色、形状、功能、材质或范畴特征；',
        '保留两者相同的候选属性，排除只在单个对象上出现的偶然特征；',
        '用其余对象逐一核对，锁定能够统摄全部目标成员的唯一共有属性 P。'
      ],
      checkRule: '【反向验算】确认选入同类的每一个对象都具备属性 P，且被排除在外的干扰项无一具备属性 P。',
      commonTrap: '被鲜艳的表层颜色或位置邻近吸引，忽略了真正能统一 3 个对象的深层结构或功能属性。',
      color: '#1d4ed8'
    },
    DI: {
      code: 'DI',
      name: '辨别 / 区分',
      enName: 'Discrimination',
      facet: 'a₂b₁',
      branch: 'attr',
      branchName: '属性分支 b₁ · P(x)',
      operation: 'diff',
      operationName: '求异 a₂（不同点）',
      formula: '∃!z ∈ S : ¬P(z)',
      formats: '异类剔除（Odd-one-out）、概念边界纯化',
      summary: '在看似相似的对象集合中锁定多数成员共享的基准属性，精准剔除唯一破坏该属性的违和项。',
      solveSteps: [
        '扫描全部 5 个对象，先用“求同”找出至少 4 个对象共同遵守的基准属性 P；',
        '逐一核查哪个对象在属性 P 上发生了偏离；',
        '确认不存在第二种能够同时覆盖其余 4 项的竞争性分类标准。'
      ],
      checkRule: '【反向验算】遮住被剔除的异类项后，剩余全部 4 个对象必须构成一个纯粹、无例外的同类集合。',
      commonTrap: '只盯着某两个对象的局部差异草率下结论，没有验证“拿掉它之后其余四项是否完全同类”。',
      color: '#b45309'
    },
    CC: {
      code: 'CC',
      name: '交叉分类',
      enName: 'Cross-Classification',
      facet: 'a₃b₁',
      branch: 'attr',
      branchName: '属性分支 b₁ · P(x)',
      operation: 'both',
      operationName: '同异整合 a₃（相同+不同）',
      formula: 'x_{ij} ∈ P_i ∩ Q_j',
      formats: '四格表（2×2）、六格表、九格表多维归位',
      summary: '同时在两个独立属性维度上执行“同行求同、异行求异；同列求同、异列求异”的正交定位。',
      solveSteps: [
        '横向比较已知行，找出同一行共享、不同行相异的第一维属性 P（行规则）；',
        '纵向比较已知列，找出同一列共享、不同列相异的第二维属性 Q（列规则）；',
        '将空缺格所在行的属性 P_i 与所在列的属性 Q_j 求交集，合成目标对象特征。'
      ],
      checkRule: '【正交双向验算】放入候选解后，横向检查行属性是否一致，纵向检查列属性是否一致，且与对角格两维均不同。',
      commonTrap: '工作记忆只顾及行属性而遗忘列属性（单维退化），落入“只对一半”的高诱惑干扰项。',
      color: '#047857'
    },
    RR: {
      code: 'RR',
      name: '关系识别',
      enName: 'Recognizing Relationships',
      facet: 'a₁b₂',
      branch: 'rel',
      branchName: '关系分支 b₂ · P′(x,y)',
      operation: 'sim',
      operationName: '求同 a₁（相同点）',
      formula: 'R(x₁,x₂) = R(x₂,x₃) = …',
      formats: '序列补全、传递性排序、比例类比 A : B :: C : ?',
      summary: '不再孤立看单物特征，而是提取成对或相邻元素之间恒定重复的变化算子或功能纽带。',
      solveSteps: [
        '成对观察相邻两项（x₁→x₂，x₂→x₃ 或 A→B），记录“什么变了、朝什么方向变、步长是多少”；',
        '检验该二元变换关系 R 在后续相邻对中是否保持恒定（或呈周期交替）；',
        '将同一关系算子 R 施加于序列末项（或类比项 C），推演出未知项。'
      ],
      checkRule: '【全链复算验算】将答案补入序列末端，从第 1 项到最后一项逐段复核，确保每段变换关系 R 完全平滑一致。',
      commonTrap: '把“关系类比”当成“外观相似”——例如在 A:B :: C:? 中直接找长得像 C 的选项，而没对 C 施加 A→B 的变换。',
      color: '#7c3aed'
    },
    DR: {
      code: 'DR',
      name: '关系辨别',
      enName: 'Differentiating Relationships',
      facet: 'a₂b₂',
      branch: 'rel',
      branchName: '关系分支 b₂ · P′(x,y)',
      operation: 'diff',
      operationName: '求异 a₂（不同点）',
      formula: '∃!k : x_k violates R*',
      formats: '受损序列纠错与修复（Disturbed Series）',
      summary: '在有序演进的序列中计算逐段关系步长，揪出唯一破坏整体推进节律的错位元素并予以修正。',
      solveSteps: [
        '逐一计算全部相邻区间（1→2, 2→3, 3→4, 4→5, 5→6）的变化步长或旋转差；',
        '识别大多数区间共同遵守的标准关系节律 R*；',
        '定位导致前后两段区间同时失常（如本应 +3,+3 却变成 +4,+2）的唯一错位项，并算出其正确值。'
      ],
      checkRule: '【修复重跑验算】用修正值替换错位项后，重算整条序列所有相邻区间，确认异常跳变彻底消失。',
      commonTrap: '看到区间 k→k+1 异常时，误判到底是左端第 k 项错了还是右端第 k+1 项错了——必须结合下一段 k+1→k+2 联合锁定！',
      color: '#be123c'
    },
    SC: {
      code: 'SC',
      name: '系统建构',
      enName: 'System Construction',
      facet: 'a₃b₂',
      branch: 'rel',
      branchName: '关系分支 b₂ · P′(x,y)',
      operation: 'both',
      operationName: '同异整合 a₃（相同+不同）',
      formula: 'T_{ij} = R_{row}(T_{i,j-1}) = R_{col}(T_{i-1,j})',
      formats: '关系矩阵推理（2×2 / 3×3 Matrices）、多维系统网络',
      summary: '最高阶归纳范式：同时解析横向演进算子与纵向演进算子，在二维关系系统中推导缺失节点。',
      solveSteps: [
        '在第 1、2 完整行中，从左向右比较相邻格，提取恒定的横向变换算子 R_row（如数量递增、角度旋转）；',
        '在第 1、2 完整列中，从上向下比较相邻格，提取恒定的纵向变换算子 R_col（如形状轮换、填充递变）；',
        '对最后一行/列联合施加 R_row 与 R_col，锁定唯一同时满足双算子的候选解。'
      ],
      checkRule: '【双路径收敛验算】从左邻格按行算子推导出的结果，必须与从上邻格按列算子推导出的结果完全一致！',
      commonTrap: '将 SC（关系矩阵：行内元素在按规律动态递增/旋转）与 CC（静态属性分类表：行内共享静态属性）混淆。',
      color: '#0f766e'
    }
  };

  /**
   * Exact 10-Lesson Curriculum Blueprint from Klauer & Phye (2008, RER, Table 2, p. 91)
   * & Klauer & Phye (1994, p. 6: 10 lessons × 12 items = 120 items; Concrete → Everyday → Symbols)
   */
  const LESSON_BLUEPRINTS = [
    {
      lesson: 1,
      title: '第 1 课 · 朴素直觉探索',
      enTitle: 'Solving the problems naively',
      stage: '阶段 I · 具象图画感知',
      modalityFocus: '具象图画（瓢虫、花朵、时钟、房屋、骨牌）',
      objective: '不引入任何专业术语，在无压力的具象情境中直觉试解全部 6 类基础题，熟悉材料并暴露直觉盲区。',
      protocolMode: 'naive',
      protocolLabel: '朴素模式（直接作答 + 引导自纠）',
      counts: { GE: 2, DI: 2, CC: 2, RR: 2, DR: 2, SC: 2 },
      hasSorting: false,
      socraticScript: [
        { role: '导师', text: '今天我们不记任何名词。请仔细观察画面里的瓢虫、花朵和时钟，凭你的观察找出最合理的一组或缺失的一格。' },
        { role: '学习者', text: '我第一眼觉得选红色的花，但好像花瓣数量也不一样？' },
        { role: '导师', text: '非常棒的发现！当你纠结看颜色还是看花瓣数时，试着每次只固定一个特点去比完所有图，看看哪个特点能把它们严丝合缝地统一起来。' }
      ]
    },
    {
      lesson: 2,
      title: '第 2 课 · 区分「属性」与「关系」',
      enTitle: 'Distinguishing attributes and relationships',
      stage: '阶段 I · 具象图画感知',
      modalityFocus: '具象实物与图画 + 第 1 课题目回溯分拣',
      objective: '引入「单物属性 P(x)」与「多物关系 P′(x,y)」核心区分；每题先判别分支再求解，并在课末将第 1 课题目正确归类分拣。',
      protocolMode: 'split_branch',
      protocolLabel: '一级定类（先判属性/关系 → 再求解 + 课末分拣）',
      counts: { GE: 2, DI: 2, CC: 2, RR: 2, DR: 2, SC: 2 },
      hasSorting: true,
      sortingType: 'branch',
      sortingTitle: '第 2 课专属回溯分拣：将第 1 课代表题归入「属性题」或「关系题」',
      socraticScript: [
        { role: '导师', text: '今天教你第一把金钥匙：如果把别的图都遮住，只看这一张图就能说出的特点（比如“3片花瓣”），叫【属性】；必须把两张图摆在一起比变化（比如“每次多 2 个点”），叫【关系】。' },
        { role: '学习者', text: '那给一排时钟补下一个时间，遮住别的时钟就看不出每次走半小时了，所以这是【关系】！' },
        { role: '导师', text: '完全正确！做完这 12 题后，我们还要把第 1 课见过的题目卡片按“看属性”还是“看关系”分进两个收纳盒里。' }
      ]
    },
    {
      lesson: 3,
      title: '第 3 课 · 识别属性分支三范式',
      enTitle: 'Recognizing the three attribute classes',
      stage: '阶段 I→II · 具象向日常过渡',
      modalityFocus: '具象图画与日常生活物品',
      objective: '专攻属性分支 b₁：学会精准区分概括（GE 求同）、辨别（DI 求异）与交叉分类（CC 同异双维表），并完成属性题分拣。',
      protocolMode: 'classify_attr',
      protocolLabel: '属性三选一定类（GE / DI / CC）→ 求解 + 属性分拣',
      counts: { GE: 4, DI: 4, CC: 4, RR: 0, DR: 0, SC: 0 },
      hasSorting: true,
      sortingType: 'attr_classes',
      sortingTitle: '第 3 课回溯分拣：区分属性三兄弟（GE 求同 / DI 求异 / CC 交叉表）',
      socraticScript: [
        { role: '导师', text: '同样是看单个物体的属性，题目有三种不同问法：找共同一伙的是 GE，抓一个叛徒的是 DI，按行和列两个条件同时卡位的是 CC。' },
        { role: '学习者', text: '窗户放花那道题，左边窗户是不带花盆的，上排窗户是红色的，要同时看“有没有盆”和“颜色”，所以是 CC 交叉分类！' },
        { role: '导师', text: '一针见血！先认准是哪一种属性任务，你就绝不会漏掉第二个维度。' }
      ]
    },
    {
      lesson: 4,
      title: '第 4 课 · 识别关系分支三范式',
      enTitle: 'Recognizing the three relationship classes',
      stage: '阶段 II · 日常情境与结构',
      modalityFocus: '日常规律、时钟骨牌与基础序列 + 属性复习',
      objective: '专攻关系分支 b₂：学会精准区分关系识别（RR 序列/类比）、关系辨别（DR 错位纠错）与系统建构（SC 关系矩阵），并完成关系分拣。',
      protocolMode: 'classify_rel',
      protocolLabel: '关系三选一定类（RR / DR / SC）→ 求解 + 关系分拣',
      counts: { GE: 0, DI: 0, CC: 0, RR: 4, DR: 4, SC: 4 },
      hasSorting: true,
      sortingType: 'rel_classes',
      sortingTitle: '第 4 课回溯分拣：区分关系三范式并复习属性/关系总表',
      socraticScript: [
        { role: '导师', text: '今天进入关系分支：顺着规律往下接龙或做 A:B=C:? 配对的是 RR；队伍里混进一个破坏步长的错项是 DR；横着变、竖着也按规律变的是 SC。' },
        { role: '学习者', text: 'SC 矩阵和上节课的 CC 四格表长得好像，怎么区分？' },
        { role: '导师', text: '看同行是不是“静态共享同一个属性”！如果第一行全是红的、第二行全是蓝的，那是静态分类 CC；如果每一行从左到右都在“顺时针转 90°”或“每次加 1”，那是动态关系系统 SC！' }
      ]
    },
    {
      lesson: 5,
      title: '第 5 课 · 「求同」求解与反向验算规程',
      enTitle: 'Solving and checking procedures with similarity problems',
      stage: '阶段 II · 日常概念与数值',
      modalityFocus: '日常生活概念、功能配对与数值序列',
      objective: '横向打通刻面 a₁（求同）：掌握概括（GE 属性求同）与关系识别（RR 关系求同）的标准逐项求解法与反向代入验算规程。',
      protocolMode: 'solve_check_sim',
      protocolLabel: '求同双范式（GE vs RR）+ 强制反向验算（Check）',
      counts: { GE: 6, DI: 0, CC: 0, RR: 6, DR: 0, SC: 0 },
      hasSorting: false,
      socraticScript: [
        { role: '导师', text: '从第 5 课开始，算出答案只完成了一半——你必须执行【反向验算（Checking）】：把选好的答案放回原题，核对是不是每一项都严丝合缝遵守同一条规则。' },
        { role: '学习者', text: '我选了 32 放进 [2, 4, 8, 16, ?]，验算：2×2=4, 4×2=8, 8×2=16, 16×2=32，每一步倍率都是 ×2，验证通过！' },
        { role: '导师', text: '这就是专业推理者的习惯：用独立验算把粗心和盲猜彻底归零。' }
      ]
    },
    {
      lesson: 6,
      title: '第 6 课 · 「求异」求解与排错验算规程',
      enTitle: 'Solving and checking procedures with difference problems',
      stage: '阶段 II · 日常概念与数值',
      modalityFocus: '日常范畴辨析与数值/图形受损序列',
      objective: '横向打通刻面 a₂（求异）：掌握辨别（DI 异类剔除）与关系辨别（DR 受损序列纠错）的差值定位法与修复重跑验算。',
      protocolMode: 'solve_check_diff',
      protocolLabel: '求异双范式（DI vs DR）+ 修复重跑验算（Check）',
      counts: { GE: 0, DI: 6, CC: 0, RR: 0, DR: 6, SC: 0 },
      hasSorting: false,
      socraticScript: [
        { role: '导师', text: '在 DR 受损序列里，一旦某一个数字错了，它会同时污染它左边和右边两段差值！所以看到连续两段步长不对时，罪魁祸首是谁？' },
        { role: '学习者', text: '是夹在这两段异常中间的那个元素！把它改回正确值，前后两段步长就同时恢复正常了。' },
        { role: '导师', text: '太精准了！每次选完别忘了把修正值代入重算整条链条。' }
      ]
    },
    {
      lesson: 7,
      title: '第 7 课 · 「同异整合」双维求解与正交验算',
      enTitle: 'Solving and checking with similarity and difference problems',
      stage: '阶段 II→III · 多维概念与几何矩阵',
      modalityFocus: '日常多维分类表、数值矩阵与几何变换矩阵',
      objective: '横向打通刻面 a₃（同异兼顾）：攻克算法复杂度最高的交叉分类（CC）与系统建构（SC），执行行列双向正交验算。',
      protocolMode: 'solve_check_both',
      protocolLabel: '双维整合（CC vs SC）+ 行列双向正交验算',
      counts: { GE: 0, DI: 0, CC: 6, RR: 0, DR: 0, SC: 6 },
      hasSorting: false,
      socraticScript: [
        { role: '导师', text: '面对双维高难题，不要试图一口气在脑子里全想清楚。先只盯横行锁死第 1 条规则，排除一半干扰项；再只盯竖列锁死第 2 条规则，精准命中唯一解！' },
        { role: '学习者', text: '原来分两步逐维扫描，九宫格一点也不烧脑了！' }
      ]
    },
    {
      lesson: 8,
      title: '第 8 课 · 属性分支全流程盲测精熟',
      enTitle: 'Repeating and practicing problems of the attribution branch',
      stage: '阶段 III · 抽象符号与概念内化',
      modalityFocus: '抽象几何符号、多属性编码与学科概念',
      objective: '隐去题型提示，在纯抽象与概念材料中自主完成属性分支（GE / DI / CC）的定类、求解与独立验算。',
      protocolMode: 'branch_attr_blind',
      protocolLabel: '盲题型自主闭环（属性分支 GE / DI / CC）',
      counts: { GE: 4, DI: 4, CC: 4, RR: 0, DR: 0, SC: 0 },
      hasSorting: false,
      socraticScript: [
        { role: '导师', text: '从第 8 课起，顶部的题型路标撤掉了，而且图形换成了纯粹的几何符号。请自己在心里默念四步曲：识别 → 定类 → 逐维比较 → 反向验算。' }
      ]
    },
    {
      lesson: 9,
      title: '第 9 课 · 关系分支全流程盲测精熟',
      enTitle: 'Repeating and practicing problems of the relation branch',
      stage: '阶段 III · 纯抽象符号与序列矩阵',
      modalityFocus: '多维几何旋转/递变符号、代数关系链与 3×3 矩阵',
      objective: '隐去题型提示，在高复杂度抽象符号与数值关系中自主完成关系分支（RR / DR / SC）的定类、求解与独立验算。',
      protocolMode: 'branch_rel_blind',
      protocolLabel: '盲题型自主闭环（关系分支 RR / DR / SC）',
      counts: { GE: 0, DI: 0, CC: 0, RR: 4, DR: 4, SC: 4 },
      hasSorting: false,
      socraticScript: [
        { role: '导师', text: '当一个符号同时有外框形状、内部标记、填充纹理和指针角度时，记住局部解析铁律：一次只跟踪一个变量（比如只看指针每次转几度）！' }
      ]
    },
    {
      lesson: 10,
      title: '第 10 课 · 六大范式全混合精熟与远迁移',
      enTitle: 'Mixed repetition of all kinds of problems and procedures',
      stage: '阶段 III · 纯符号综合与跨学科迁移',
      modalityFocus: '纯抽象符号 + 数值 + 科学/语言概念全混合',
      objective: '六大范式随机交错登场，执行完整元认知四步闭环（先判属性/关系 → 再定六范式 → 求解 → 验算），无缝衔接学科远迁移。',
      protocolMode: 'full_mixed_blind',
      protocolLabel: '终极全盲四步闭环（6 范式随机混合 + 自适应渐隐）',
      counts: { GE: 2, DI: 2, CC: 2, RR: 2, DR: 2, SC: 2 },
      hasSorting: false,
      socraticScript: [
        { role: '导师', text: '恭喜来到最后一课！在真实课堂和科学探索中，没有人会提前告诉你“这是一道交叉分类题还是一道受损序列题”。能第一时间识别问题结构并自我验算，你就真正拥有了可迁移的流体推理力。' }
      ]
    }
  ];

  const SUBJECT_TRANSFER_DOMAINS = [
    {
      subject: '生物分类与演化形态学',
      icon: '🧬',
      paradigmsUsed: 'GE · DI · CC',
      howToApply: '面对陌生生物类群标本，用 GE 提取定义性共衍征（如维管束、体节数），用 DI 排除趋同演化的假同类（如鲸与鱼、蝙蝠与鸟），用 CC 构建双生态因子分类矩阵。'
    },
    {
      subject: '数学数列、函数与代数变换',
      icon: '📐',
      paradigmsUsed: 'RR · DR · SC',
      howToApply: '在输入—输出数值表 (x, y) 中用 RR 归纳差分或倍率算子，在实验观测序列中用 DR 定位测量异常点，在多参数坐标系中用 SC 把握两个独立变换的合成。'
    },
    {
      subject: '语言学与外语形态语法',
      icon: '🔤',
      paradigmsUsed: 'GE · DI · CC · RR',
      howToApply: '从外语语料例句中用 CC 构建「人称 × 时态/格」词缀屈折四格表，用 RR 完成规则派生类比（A:B :: C:?），用 DI 单独标记不规则变形词。'
    },
    {
      subject: '地理气候与社会科学比较',
      icon: '🌍',
      paradigmsUsed: 'CC · SC',
      howToApply: '用 CC 构建「热量带 × 大气环流/海陆位置」气候类型归位表，用 SC 分析多变量社会经济指标在时间轴与空间轴上的协同演化。'
    }
  ];

  global.KPTutorialData = {
    PARADIGMS,
    LESSON_BLUEPRINTS,
    SUBJECT_TRANSFER_DOMAINS
  };
})(typeof window !== 'undefined' ? window : globalThis);
