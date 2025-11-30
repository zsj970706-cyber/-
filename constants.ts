import { ProcessStep } from './types';

export const STEPS_CONFIG = [
  {
    id: ProcessStep.IDLE,
    title: "系统就绪 (System Idle)",
    description: "全景监控 | 目标产能: 100吨/天 | 运行模式: 间歇式水解",
    duration: 5000
  },
  {
    id: ProcessStep.FEEDING,
    title: "进料与热回收 (Feeding & Heat Recovery)",
    description: "闪蒸废气回收利用，原料从 20°C 预热至 90°C，搅拌均匀",
    duration: 8000
  },
  {
    id: ProcessStep.REACTION,
    title: "进料水解釜 (Transfer to Hydrolysis)",
    description: "预热物料泵入水解釜 | 锅炉开始供汽加热",
    duration: 6000
  },
  {
    id: ProcessStep.LINKAGE, // Re-purposed as "Holding/Reaction"
    title: "高温水解 (Hydrolysis Reaction)",
    description: "温度 180°C | 压力 1.8MPa | 持续搅拌 | 深度氧化反应",
    duration: 8000
  },
  {
    id: ProcessStep.FLASHING,
    title: "旋风闪蒸 (Flash Discharge)",
    description: "高温流体瞬间分层，二次蒸汽回流至预热釜",
    duration: 6000
  },
  {
    id: ProcessStep.FILTRATION,
    title: "压滤产出 (Filtration)",
    description: "固液分离 | 产出：固态基料 + 液态水溶肥",
    duration: 6000
  }
];