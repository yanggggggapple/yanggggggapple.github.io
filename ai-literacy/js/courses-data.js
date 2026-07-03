"use strict";
// ============================================================
//  AI通识·成长营 — 课程数据（3门大课程，各4小课）
// ============================================================
const coursesData = [{
    id: 1,
    code: 'T01',
    icon: '🤖',
    title: 'AI启蒙',
    desc: '通过趣味互动认识AI基本概念，建立对人工智能的认知。从猜谜游戏到AI工具体验，让孩子在玩中理解AI的本质与局限，开启与AI对话的第一课。',
    ageGroup: '5-8',
    career: 'S',
    knowledge: ['AI认知', '提问技巧', 'AI应用', '自主学习'],
    relation: '从认识AI到学会与AI对话，再到发现身边的AI应用，最后用AI辅助学习，形成完整的"认识AI→使用AI→与AI协作"的认知闭环，为后续AI应用课程打下基础。',
    lessons: [
        { num: 1, topic: '认识AI', goal: '通过趣味互动认识AI基本概念，初步建立对人工智能的认知，区分人类智能与人工智能', outcome: 'AI原理启蒙课认知问答笔记' },
        { num: 2, topic: '学会提问', goal: '学习用完整清晰的句子向AI提问，掌握AI高效对话的基本方法，培养准确表达的能力', outcome: '如何得到AI更好的回答对比记录表' },
        { num: 3, topic: 'AI在身边', goal: '认识生活中的AI应用，通过动手体验感受AI的魅力，激发对AI技术的兴趣', outcome: 'AI藏宝图展示作品' },
        { num: 4, topic: 'AI学习搭档', goal: '学会用AI辅助学习，掌握预习、复习、自测等基本学习方法，培养自主学习意识', outcome: '进步记录卡' }
    ]
}, {
    id: 2,
    code: 'T02',
    icon: '🛠️',
    title: 'AI应用',
    desc: '从理解AI思考原理到结构化提示词，从对比评测AI工具到用AI辅助学习，培养与AI高效协作的实践能力，成为真正的AI应用小达人。',
    ageGroup: '9-12',
    career: 'I',
    knowledge: ['结构化提示词', 'AI工具评测', 'AI辅助学习', '项目管理'],
    relation: '在AI启蒙的基础上，深入学习与AI协作的方法论——从理解原理到工具评测，再到学习实战和综合项目，构建完整的"理解AI→使用AI→驾驭AI"能力进阶。',
    lessons: [
        { num: 1, topic: '理解AI', goal: '理解AI的思考原理，学习结构化提示词方法，提升与AI高效协作的能力', outcome: 'AI的核心逻辑对比分析表' },
        { num: 2, topic: '对比评测', goal: '学会对比评测不同AI工具，培养批判性思维和工具选择能力，建立个人AI工具使用体系', outcome: '我的AI使用护照（含评测、提示词、工具评测）' },
        { num: 3, topic: 'AI学霸养成', goal: '掌握AI高效学习方法，学会用AI制定学习计划和多元学习策略，提升学习效率', outcome: '趣味科普改编图文/漫画脚本' },
        { num: 4, topic: '综合实战', goal: '通过完整的AI辅助学习闭环，综合运用所学AI技能，培养项目管理和迭代优化能力', outcome: '一周学习优化方案完整展示' }
    ]
}, {
    id: 3,
    code: 'T03',
    icon: '🎯',
    title: 'AI创造',
    desc: '从批判性看待AI到高级协作，从工具链实战到搭建个性学习智能体，培养创造性解决复杂问题的能力，完成从AI使用者到AI创造者的跃迁。',
    ageGroup: '13+',
    career: 'A',
    knowledge: ['批判性思维', '高级提示词', '工具链整合', '智能体搭建'],
    relation: '在掌握AI应用的基础上，提升到"创造"层面——批判性审视AI、高级协作完成复杂项目、整合工具链产出完整作品、最终搭建个性化AI智能体，实现从使用者到创造者的跃迁。',
    lessons: [
        { num: 1, topic: '批判思维', goal: '培养批判性思维能力，学会识别AI幻觉和数据偏见，建立对AI技术的理性认知', outcome: 'AI的谎言与偏见案例分析报告' },
        { num: 2, topic: '高级协作', goal: '掌握高级提示词技巧，学会分工协作完成复杂项目，提升团队协作和项目执行能力', outcome: '复杂项目分工整合完整作品' },
        { num: 3, topic: '工具链实战', goal: '学会组合使用多种AI工具完成微型项目，培养产品思维和项目展示能力', outcome: '小型综合AI项目完整展示（绘本/音乐专辑/简介）' },
        { num: 4, topic: '个性学习智能体', goal: '学习数据分析和智能体搭建方法，掌握个性化学习诊断和智能体开发能力', outcome: '专属个性化学习智能体（含诊断+规划+趣味转化功能）' }
    ]
}];

// ============================================================
//  提取全部知识点
// ============================================================
const allKnowledge = new Set();
coursesData.forEach(c => c.knowledge.forEach(k => allKnowledge.add(k)));
const sortedKnowledge = Array.from(allKnowledge).sort((a, b) => a.localeCompare(b, 'zh'));

// ============================================================
//  辅助函数
// ============================================================
function getCareerLabel(career) {
    const map = { 'R': '🔧 现实型', 'I': '🔬 研究型', 'A': '🎨 艺术型', 'S': '🤝 社会型', 'E': '📈 企业型', 'C': '📋 常规型' };
    return map[career] || career;
}
function getAgeLabel(age) {
    const map = { '5-8': '5-8岁', '9-12': '9-12岁', '13+': '13岁+' };
    return map[age] || age;
}
function getAgeClass(age) {
    const map = { '5-8': 'age-5-8', '9-12': 'age-9-12', '13+': 'age-13' };
    return map[age] || '';
}
function getCareerClass(career) {
    return 'career-' + career;
}
