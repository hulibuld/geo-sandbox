// citations.js —— 界面「公式与出处」用到的文献出处表（单一真源）。
// 计划书硬边界第 2 条：只有公式与已发表文献的公式系数可以进网页，且须标作者、年份、期刊。
// 表里每一项都必须有作者、年份、期刊三要素；查不到三要素的条目不进这张表，界面里也不写出处，
// 对应的系数在界面上一律标「演示设定」。
// 表里每一项另带论文名称（title）与地址（url）：界面上的链接文字就是论文名称，地址只写在 href 里，界面上不显示网址。
// 界面文案的规范写法：出处：作者（年份）期刊，后面跟链接 <a href="地址">论文名称</a>。
// build.mjs 的静态扫描按这张表核对界面文案与产物：
//   1) 表里每一项都要有作者、年份、期刊、论文名称、地址；
//   2) 模块词典里每个「出处」后面必须紧跟一条已登记的规范式；
//   3) 公式与出处里不得出现规范式之外的年份（地址里的数字不算）；
//   4) 词典里每个出处链接的地址与文字都要和登记表一致，链接之外不出现网址；
//   5) 产物里每条已登记的规范式与每个地址至少出现一次。

export const CITATIONS = {
  // 泥石流判据 (a)：沟床坡度阈值 17° 的起动临界条件实验
  yu2025: {
    authors: 'Yu Bin, Peng Qiujian, Chen Long, Yang Zhiyi',
    year: 2025,
    journal: '地球科学',
    title: '底床失稳形成泥石流的起动临界条件实验',
    url: 'https://doi.org/10.3799/dqkx.2025.139',
  },
  // 泥石流判据 (d)：25°–45° 坡度面积比代表浅层滑坡供源能力
  yu2016: {
    authors: '余斌等',
    year: 2016,
    journal: '水科学进展',
    title: '浅层滑坡诱发沟谷泥石流的地形和降雨条件',
    url: 'https://doi.org/10.14042/j.cnki.32.1309.2016.04.008',
  },
  // 泥石流判据 (c)：最小单宽表面流量 q_min = 0.78 · d_M^1.5 / tanθ^1.27
  du2021: {
    authors: 'Du Jun, Fan Zhongjie, Xu Wentao, Dong Linyao',
    year: 2021,
    journal: 'Frontiers in Earth Science',
    title: 'Research Progress of Initial Mechanism on Debris Flow and Related Discrimination Methods: A Review',
    url: 'https://www.frontiersin.org/journals/earth-science/articles/10.3389/feart.2021.629567/full',
  },
  // 泥石流一维流动：曼宁公式与糙率表
  chow1959: {
    authors: 'Chow V.T.',
    year: 1959,
    journal: 'Open-Channel Hydraulics, McGraw-Hill',
    title: 'Open-Channel Hydraulics',
    url: 'https://swatplus.gitbook.io/io-docs/introduction-1/channels/hyd-sed-lte.cha/mann',
  },
  // 泥石流一维流动：临界希尔兹数 0.047（Gessler 对 Shields 图的修正）
  wittler1993: {
    authors: 'Wittler R.J. & Abt S.R.',
    year: 1993,
    journal: 'International Riprap Workshop, USBR PAP-638',
    title: 'Shields Parameter in Low Submergence or Steep Flows',
    url: 'https://usbr.gov/tsc/techreferences/hydraulics_lab/pubs/PAP/PAP-0638.pdf',
  },
  // 泥石流汇水面积：D8 流向算法
  ocallaghan1984: {
    authors: "O'Callaghan J.F. & Mark D.M.",
    year: 1984,
    journal: 'Computer Vision, Graphics, and Image Processing',
    title: 'The extraction of drainage networks from digital elevation data',
    url: 'https://saga-gis.sourceforge.io/saga_tool_doc/9.8.1/ta_hydrology_1.html',
  },
  // 无限边坡法：公式形式（书目）
  skempton1957: {
    authors: 'Skempton A.W. & De Lory F.A.',
    year: 1957,
    journal: 'Proceedings of the 4th International Conference on Soil Mechanics and Foundation Engineering',
    title: 'Stability of natural slopes in London clay',
    url: 'http://www.cv.ic.ac.uk/intranet/Skempton/HDMS/Civils/Skempton/Web/SKEMS014.htm',
  },
  // 无限边坡法：统一式（含孔隙水压）
  jin2003: {
    authors: '靳德武, 牛富俊, 陈志新, 倪万魁',
    year: 2003,
    journal: '地质灾害与环境保护',
    title: '不同渗流条件下无限斜坡稳定性分析方法探讨',
    url: 'https://dzhb.cdut.edu.cn/cn/article/pdf/preview/3d950369-a1ac-4f59-89af-2987d0d73863.pdf',
  },
  // 降雨阈值实验室：I–D 阈值式的参照系数、α = 0.8、有效降雨量公式形式、自定口径的起止规则
  liu2024: {
    authors: '刘谢攀, 殷坤龙, 肖常贵, 陈丽霞, 曾韬睿 等',
    year: 2024,
    journal: '地球科学',
    title: '基于 I-D-R 阈值模型的滑坡气象预警',
    url: 'https://doi.org/10.3799/dqkx.2022.233',
  },
  // 降雨阈值实验室：公开对照的事件切分口径
  huang2022: {
    authors: 'Huang Faming, Chen Jiawu, Fan Xuanmei, Huang Jinsong, Zhou Chuangbing',
    year: 2022,
    journal: '地球科学',
    title: '降雨型滑坡时间概率的逻辑回归拟合及连续概率滑坡危险性建模',
    url: 'https://doi.org/10.3799/dqkx.2021.164',
  },
  // 降雨阈值实验室：分位回归的目标函数
  koenker2001: {
    authors: 'Koenker R. & Hallock K.F.',
    year: 2001,
    journal: 'Journal of Economic Perspectives',
    title: 'Quantile Regression',
    url: 'https://www.aeaweb.org/articles?id=10.1257/jep.15.4.143',
  },
  // 地形实验室：河流功率律的公式形式
  whipple1999: {
    authors: 'Whipple & Tucker',
    year: 1999,
    journal: 'Journal of Geophysical Research',
    title:
      'Dynamics of the stream-power river incision model: Implications for height limits of mountain ranges, landscape response timescales, and research needs',
    url: 'https://www.public.asu.edu/~kwhipple/papers/Whipple_Tucker_1999_JGR.pdf',
  },
  // 城市热岛：典型热岛温差的量级
  cao2017: {
    authors: '曹畅, 李旭辉, 张弥, 刘寿东, 徐家平',
    year: 2017,
    journal: '环境科学',
    title: '中国城市热岛时空特征及其影响因子的分析',
    url: 'https://www.hjkx.ac.cn/hjkx/ch/html/20171001.htm',
  },
};

// cite(id)：规范式「作者（年份）期刊」；没有登记的 id 直接报错，不让它悄悄退化成不完整的出处。
export function cite(id) {
  const c = CITATIONS[id];
  if (!c) throw new Error(`citations.js 里没有登记的出处：${id}`);
  return `${c.authors}（${c.year}）${c.journal}`;
}

// 全部规范式（build.mjs 的静态扫描用）
export const CITATION_TEXTS = Object.keys(CITATIONS).map((id) => cite(id));
