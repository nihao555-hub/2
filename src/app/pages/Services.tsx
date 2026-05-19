import ServicesStatic from "./ServicesStatic";

/** 前台固定展示完整业务介绍页（含板块介绍 + 交互服务网格）；避免 Puck 仅发布旧版两区块导致页面残缺 */
export default function Services() {
  return <ServicesStatic />;
}
