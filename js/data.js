/**
 * 自由标价器 · 财富自由需要多少钱 & 现有存款能躺平多少年
 * 核心数据库 (2025–2026 最新统计公报版 · 7大区域板块 × 88个全球与国内坐标)：
 * 1. 国内一线、新一线、宜居二线、躺平小城 + 4档三四线/老家县城权威参考基准
 * 2. 海外热门与小众宝藏旅居地（格鲁吉亚、塞尔维亚、越南岘港、老挝、尼泊尔、墨西哥、希腊、马耳他等）
 * 3. 7大躺平实力段位 & 5大目标野心段位 & 脱口秀微冒犯金句库
 */

window.FREEDOM_DATA = {
  // =========================================================
  // 1. 全球与中国 7 大板块 × 88 个坐标与参考档位（双下拉框联动）
  // =========================================================
  locationGroups: [
    {
      id: "cn_tier1",
      name: "国内一线与港澳台",
      shortDesc: "北上广深及港澳台",
      cities: [
        {
          id: "shanghai",
          name: "上海",
          tag: "商业与医疗资源全国顶尖 · 咖啡与国际化生活成熟",
          monthlyExpense: 7500,
          housePriceWan: 560,
          monthlyRent: 5200,
          childCostWan: 135,
          medicalReserveWan: 60,
          sourceNote: "《2025年上海市国民经济和社会发展统计公报》住户调查",
          yearbookTitle: "上海市统计局《2025–2026上海统计公报》人民生活篇",
          statPerCapita: 4780,
          officialUrl: "https://tjj.sh.gov.cn/"
        },
        {
          id: "beijing",
          name: "北京",
          tag: "教育医疗全国核心 · 核心区置业与学区门槛高",
          monthlyExpense: 7200,
          housePriceWan: 550,
          monthlyRent: 5000,
          childCostWan: 130,
          medicalReserveWan: 60,
          sourceNote: "《2025年北京市国民经济和社会发展统计公报》住户收支",
          yearbookTitle: "北京市统计局《2025–2026北京统计公报》人民生活篇",
          statPerCapita: 4420,
          officialUrl: "https://tjj.beijing.gov.cn/"
        },
        {
          id: "shenzhen",
          name: "深圳",
          tag: "年轻创业搞钱之都 · 商品房高但公寓/城中村租房灵活",
          monthlyExpense: 6800,
          housePriceWan: 500,
          monthlyRent: 4500,
          childCostWan: 120,
          medicalReserveWan: 55,
          sourceNote: "《2025年深圳市国民经济和社会发展统计公报》",
          yearbookTitle: "深圳市统计局《2025–2026深圳统计公报》居民消费表",
          statPerCapita: 4210,
          officialUrl: "http://tjj.sz.gov.cn/"
        },
        {
          id: "guangzhou",
          name: "广州",
          tag: "一线城市生活成本洼地 · 餐饮务实、三甲医疗顶尖",
          monthlyExpense: 5800,
          housePriceWan: 340,
          monthlyRent: 3400,
          childCostWan: 98,
          medicalReserveWan: 50,
          sourceNote: "《2025年广州市国民经济和社会发展统计公报》",
          yearbookTitle: "广州市统计局《2025–2026广州统计公报》住户调查",
          statPerCapita: 4090,
          officialUrl: "https://tjj.gz.gov.cn/"
        },
        {
          id: "hongkong",
          name: "中国香港",
          tag: "低税率高薪资 · 居住空间昂贵、公立医疗兜底强",
          monthlyExpense: 14000,
          housePriceWan: 650,
          monthlyRent: 11500,
          childCostWan: 180,
          medicalReserveWan: 80,
          sourceNote: "香港政府统计处《2025–2026住户开支统计公报》",
          yearbookTitle: "香港特别行政区政府统计处《香港统计年刊2025》",
          statPerCapita: 11500,
          officialUrl: "https://www.censtatd.gov.hk/tc/"
        },
        {
          id: "macau",
          name: "中国澳门",
          tag: "社会福利保障完善 · 餐饮娱乐丰富、房价租金偏高",
          monthlyExpense: 10500,
          housePriceWan: 480,
          monthlyRent: 7500,
          childCostWan: 130,
          medicalReserveWan: 50,
          sourceNote: "澳门统计暨普查局《住户收支调查2025》",
          yearbookTitle: "澳门特别行政区统计暨普查局《2025统计年鉴》",
          statPerCapita: 8900,
          officialUrl: "https://www.dsec.gov.mo/"
        },
        {
          id: "taipei",
          name: "中国台北",
          tag: "全民健保便捷 · 街头美食平价但核心区房价高",
          monthlyExpense: 8500,
          housePriceWan: 460,
          monthlyRent: 4800,
          childCostWan: 110,
          medicalReserveWan: 40,
          sourceNote: "《2025家庭收支调查报告》台北市统计口径",
          yearbookTitle: "《2025家庭收支调查报告》消费支出表",
          statPerCapita: 7200,
          officialUrl: "https://www.stats.gov.cn/"
        }
      ]
    },
    {
      id: "cn_new_tier1",
      name: "国内新一线与省会",
      shortDesc: "省会与新一线城市",
      cities: [
        {
          id: "chengdu",
          name: "成都",
          tag: "西南生活与休闲之都 · 华西医疗兜底、餐饮性价比高",
          monthlyExpense: 4800,
          housePriceWan: 180,
          monthlyRent: 2400,
          childCostWan: 78,
          medicalReserveWan: 40,
          sourceNote: "《2025年成都市国民经济和社会发展统计公报》",
          yearbookTitle: "成都市统计局《2025–2026成都统计公报》人民生活篇",
          statPerCapita: 3260,
          officialUrl: "https://cdstats.chengdu.gov.cn/"
        },
        {
          id: "hangzhou",
          name: "杭州",
          tag: "数字经济与江南宜居名城 · 公共服务优越、房价偏高",
          monthlyExpense: 5800,
          housePriceWan: 310,
          monthlyRent: 3400,
          childCostWan: 95,
          medicalReserveWan: 45,
          sourceNote: "《2025年杭州市国民经济和社会发展统计公报》",
          yearbookTitle: "杭州市统计局《2025–2026杭州统计公报》住户收支",
          statPerCapita: 4050,
          officialUrl: "https://tjj.hangzhou.gov.cn/"
        },
        {
          id: "changsha",
          name: "长沙",
          tag: "全国省会房价收入比最低 · 湘雅医疗与教育资源雄厚",
          monthlyExpense: 4500,
          housePriceWan: 125,
          monthlyRent: 2000,
          childCostWan: 70,
          medicalReserveWan: 40,
          sourceNote: "《2025年长沙市国民经济和社会发展统计公报》",
          yearbookTitle: "长沙市统计局《2025–2026长沙统计公报》人民生活",
          statPerCapita: 3180,
          officialUrl: "http://tjj.changsha.gov.cn/"
        },
        {
          id: "suzhou",
          name: "苏州",
          tag: "沪苏同城化宜居强市 · 园林生态与产业配套兼备",
          monthlyExpense: 5200,
          housePriceWan: 230,
          monthlyRent: 2700,
          childCostWan: 85,
          medicalReserveWan: 45,
          sourceNote: "《2025年苏州市国民经济和社会发展统计公报》",
          yearbookTitle: "苏州市统计局《2025–2026苏州统计公报》人民生活",
          statPerCapita: 3950,
          officialUrl: "https://tjj.suzhou.gov.cn/"
        },
        {
          id: "nanjing",
          name: "南京",
          tag: "长三角科教与医疗重镇 · 高校三甲云集、生活稳健",
          monthlyExpense: 5300,
          housePriceWan: 250,
          monthlyRent: 2800,
          childCostWan: 88,
          medicalReserveWan: 45,
          sourceNote: "《2025年南京市国民经济和社会发展统计公报》",
          yearbookTitle: "南京市统计局《2025–2026南京统计公报》人民生活",
          statPerCapita: 3890,
          officialUrl: "http://tjj.nanjing.gov.cn/"
        },
        {
          id: "wuhan",
          name: "武汉",
          tag: "九省通衢高铁枢纽 · 同济协和顶级医疗、成本适中",
          monthlyExpense: 4600,
          housePriceWan: 160,
          monthlyRent: 2200,
          childCostWan: 74,
          medicalReserveWan: 40,
          sourceNote: "《2025年武汉市国民经济和社会发展统计公报》",
          yearbookTitle: "武汉市统计局《2025–2026武汉统计公报》人民生活",
          statPerCapita: 3290,
          officialUrl: "http://tjj.wuhan.gov.cn/"
        },
        {
          id: "chongqing",
          name: "重庆",
          tag: "山城直辖市 · 居住面积宽敞亲民、火锅餐饮性价比高",
          monthlyExpense: 4400,
          housePriceWan: 135,
          monthlyRent: 1900,
          childCostWan: 70,
          medicalReserveWan: 38,
          sourceNote: "《2025年重庆市国民经济和社会发展统计公报》",
          yearbookTitle: "重庆市统计局《2025–2026重庆统计公报》人民生活",
          statPerCapita: 3040,
          officialUrl: "https://tjj.cq.gov.cn/"
        },
        {
          id: "xian",
          name: "西安",
          tag: "西北科教医疗中心 · 文化底蕴深厚、生活节奏舒缓",
          monthlyExpense: 4300,
          housePriceWan: 150,
          monthlyRent: 2000,
          childCostWan: 70,
          medicalReserveWan: 38,
          sourceNote: "《2025年西安市国民经济和社会发展统计公报》",
          yearbookTitle: "西安市统计局《2025–2026西安统计公报》人民生活",
          statPerCapita: 2960,
          officialUrl: "http://tjj.xa.gov.cn/"
        },
        {
          id: "qingdao",
          name: "青岛",
          tag: "北方海滨宜居名城 · 夏无酷暑、海鲜果蔬丰沛",
          monthlyExpense: 4700,
          housePriceWan: 175,
          monthlyRent: 2200,
          childCostWan: 75,
          medicalReserveWan: 40,
          sourceNote: "《2025年青岛市国民经济和社会发展统计公报》",
          yearbookTitle: "青岛市统计局《2025–2026青岛统计公报》人民生活",
          statPerCapita: 3310,
          officialUrl: "http://qdtj.qingdao.gov.cn/"
        },
        {
          id: "tianjin",
          name: "天津",
          tag: "京津冀直辖市 · 高考优势显著、生活松弛感拉满",
          monthlyExpense: 4800,
          housePriceWan: 185,
          monthlyRent: 2300,
          childCostWan: 78,
          medicalReserveWan: 42,
          sourceNote: "《2025年天津市国民经济和社会发展统计公报》",
          yearbookTitle: "天津市统计局《2025–2026天津统计公报》人民生活",
          statPerCapita: 3380,
          officialUrl: "https://stats.tj.gov.cn/"
        },
        {
          id: "zhengzhou",
          name: "郑州",
          tag: "中原米字高铁核心 · 物价平实、省会医疗集中",
          monthlyExpense: 4200,
          housePriceWan: 135,
          monthlyRent: 1800,
          childCostWan: 66,
          medicalReserveWan: 38,
          sourceNote: "《2025年郑州市国民经济和社会发展统计公报》",
          yearbookTitle: "郑州市统计局《2025–2026郑州统计公报》人民生活",
          statPerCapita: 2890,
          officialUrl: "https://tjj.zhengzhou.gov.cn/"
        },
        {
          id: "hefei",
          name: "合肥",
          tag: "长三角科创省会 · 城市基建新、高铁通达全国",
          monthlyExpense: 4500,
          housePriceWan: 165,
          monthlyRent: 2100,
          childCostWan: 72,
          medicalReserveWan: 40,
          sourceNote: "《2025年合肥市国民经济和社会发展统计公报》",
          yearbookTitle: "合肥市统计局《2025–2026合肥统计公报》人民生活",
          statPerCapita: 3120,
          officialUrl: "https://tjj.hefei.gov.cn/"
        },
        {
          id: "fuzhou",
          name: "福州",
          tag: "有福之州温泉省会 · 空气优良、公园绿道遍布",
          monthlyExpense: 4800,
          housePriceWan: 200,
          monthlyRent: 2400,
          childCostWan: 76,
          medicalReserveWan: 40,
          sourceNote: "《2025年福州市国民经济和社会发展统计公报》",
          yearbookTitle: "福州市统计局《2025–2026福州统计公报》人民生活",
          statPerCapita: 3420,
          officialUrl: "http://tjj.fuzhou.gov.cn/"
        },
        {
          id: "jinan",
          name: "济南",
          tag: "泉城省会 · 齐鲁医疗资源顶尖、生活踏实安稳",
          monthlyExpense: 4500,
          housePriceWan: 160,
          monthlyRent: 2100,
          childCostWan: 72,
          medicalReserveWan: 40,
          sourceNote: "《2025年济南市国民经济和社会发展统计公报》",
          yearbookTitle: "济南市统计局《2025–2026济南统计公报》人民生活",
          statPerCapita: 3190,
          officialUrl: "http://jntj.jinan.gov.cn/"
        },
        {
          id: "shenyang",
          name: "沈阳",
          tag: "东北中心省会 · 盛京医大顶尖医疗、房价物价极具性价比",
          monthlyExpense: 4000,
          housePriceWan: 105,
          monthlyRent: 1600,
          childCostWan: 62,
          medicalReserveWan: 38,
          sourceNote: "《2025年沈阳市国民经济和社会发展统计公报》",
          yearbookTitle: "沈阳市统计局《2025–2026沈阳统计公报》人民生活",
          statPerCapita: 2860,
          officialUrl: "https://tjj.shenyang.gov.cn/"
        },
        {
          id: "dalian",
          name: "大连",
          tag: "浪漫海滨计划单列市 · 气候凉爽、海鲜丰盛",
          monthlyExpense: 4400,
          housePriceWan: 135,
          monthlyRent: 1900,
          childCostWan: 66,
          medicalReserveWan: 38,
          sourceNote: "《2025年大连市国民经济和社会发展统计公报》",
          yearbookTitle: "大连市统计局《2025–2026大连统计公报》人民生活",
          statPerCapita: 3080,
          officialUrl: "https://stats.dl.gov.cn/"
        },
        {
          id: "shijiazhuang",
          name: "石家庄",
          tag: "京津冀南翼省会 · 轨道交通完善、生活节奏与置业压力适中",
          monthlyExpense: 3800,
          housePriceWan: 115,
          monthlyRent: 1700,
          childCostWan: 62,
          medicalReserveWan: 35,
          sourceNote: "《2025年石家庄市国民经济和社会发展统计公报》",
          yearbookTitle: "石家庄市统计局《2025–2026统计公报》人民生活篇",
          statPerCapita: 2740,
          officialUrl: "https://tjj.sjz.gov.cn/"
        },
        {
          id: "taiyuan",
          name: "太原",
          tag: "山西省会 · 汾河沿岸宜居区成熟、面食与基础生活成本低",
          monthlyExpense: 3700,
          housePriceWan: 105,
          monthlyRent: 1650,
          childCostWan: 60,
          medicalReserveWan: 35,
          sourceNote: "《2025年太原市国民经济和社会发展统计公报》",
          yearbookTitle: "太原市统计局《2025–2026太原统计公报》",
          statPerCapita: 2680,
          officialUrl: "https://stats.taiyuan.gov.cn/"
        },
        {
          id: "changchun",
          name: "长春",
          tag: "东北科教汽车名城 · 房价门槛友好、夏季避暑舒适",
          monthlyExpense: 3600,
          housePriceWan: 88,
          monthlyRent: 1500,
          childCostWan: 56,
          medicalReserveWan: 35,
          sourceNote: "《2025年长春市国民经济和社会发展统计公报》",
          yearbookTitle: "长春市统计局《2025–2026长春统计公报》",
          statPerCapita: 2590,
          officialUrl: "https://tjj.changchun.gov.cn/"
        },
        {
          id: "nanchang",
          name: "南昌",
          tag: "赣江省会 · 地铁与高校配套完备、省会置业性价比高",
          monthlyExpense: 3900,
          housePriceWan: 110,
          monthlyRent: 1700,
          childCostWan: 60,
          medicalReserveWan: 35,
          sourceNote: "《2025年南昌市国民经济和社会发展统计公报》",
          yearbookTitle: "南昌市统计局《2025–2026南昌统计公报》",
          statPerCapita: 2810,
          officialUrl: "https://tjj.nc.gov.cn/"
        },
        {
          id: "lanzhou",
          name: "兰州",
          tag: "黄河穿城而过 · 夏季凉爽干燥、西北中心医疗与生活便利",
          monthlyExpense: 3600,
          housePriceWan: 98,
          monthlyRent: 1600,
          childCostWan: 55,
          medicalReserveWan: 35,
          sourceNote: "《2025年兰州市国民经济和社会发展统计公报》",
          yearbookTitle: "兰州市统计局《2025–2026兰州统计公报》",
          statPerCapita: 2560,
          officialUrl: "https://tjj.lanzhou.gov.cn/"
        },
        {
          id: "urumqi",
          name: "乌鲁木齐",
          tag: "丝路枢纽省会 · 瓜果牛羊肉物美价廉、多民族烟火气足",
          monthlyExpense: 3800,
          housePriceWan: 92,
          monthlyRent: 1650,
          childCostWan: 56,
          medicalReserveWan: 35,
          sourceNote: "《2025年乌鲁木齐市国民经济和社会发展统计公报》",
          yearbookTitle: "乌鲁木齐市统计局《2025–2026统计公报》",
          statPerCapita: 2720,
          officialUrl: "https://www.urumqi.gov.cn/"
        },
        {
          id: "hohhot",
          name: "呼和浩特",
          tag: "塞外草原省会 · 空气洁净、牛羊肉与乳品消费性价比高",
          monthlyExpense: 3700,
          housePriceWan: 95,
          monthlyRent: 1600,
          childCostWan: 58,
          medicalReserveWan: 35,
          sourceNote: "《2025年呼和浩特市国民经济和社会发展统计公报》",
          yearbookTitle: "呼和浩特市统计局《2025–2026统计公报》",
          statPerCapita: 2640,
          officialUrl: "https://tjj.huhhot.gov.cn/"
        },
        {
          id: "yinchuan",
          name: "银川",
          tag: "塞上江南省会 · 城市街道宽敞、日照充足、安逸低内卷",
          monthlyExpense: 3500,
          housePriceWan: 82,
          monthlyRent: 1450,
          childCostWan: 52,
          medicalReserveWan: 32,
          sourceNote: "《2025年银川市国民经济和社会发展统计公报》",
          yearbookTitle: "银川市统计局《2025–2026统计公报》",
          statPerCapita: 2520,
          officialUrl: "https://tjj.yinchuan.gov.cn/"
        },
        {
          id: "xining",
          name: "西宁",
          tag: "高原避暑夏都 · 盛夏空调几乎用不上、生活成本克制",
          monthlyExpense: 3400,
          housePriceWan: 80,
          monthlyRent: 1450,
          childCostWan: 50,
          medicalReserveWan: 32,
          sourceNote: "《2025年西宁市国民经济和社会发展统计公报》",
          yearbookTitle: "西宁市统计局《2025–2026统计公报》",
          statPerCapita: 2450,
          officialUrl: "https://tjj.xining.gov.cn/"
        },
        {
          id: "lhasa",
          name: "拉萨",
          tag: "日光雪域高原城 · 文化氛围独特、日常餐饮与高反医疗需额外留意",
          monthlyExpense: 4200,
          housePriceWan: 105,
          monthlyRent: 2100,
          childCostWan: 55,
          medicalReserveWan: 40,
          sourceNote: "《2025年拉萨市国民经济和社会发展统计公报》",
          yearbookTitle: "拉萨市统计局《2025–2026统计公报》",
          statPerCapita: 2890,
          officialUrl: "https://www.lasa.gov.cn/"
        }
      ]
    },
    {
      id: "cn_tier2_cozy",
      name: "国内二三线城市",
      shortDesc: "宜居二三线城市",
      cities: [
        {
          id: "xiamen",
          name: "福建厦门",
          tag: "海滨花园城市 · 气候宜居但岛内房产溢价显著",
          monthlyExpense: 5200,
          housePriceWan: 300,
          monthlyRent: 2800,
          childCostWan: 85,
          medicalReserveWan: 45,
          sourceNote: "《2025年厦门市国民经济和社会发展统计公报》",
          yearbookTitle: "厦门市统计局《2025–2026厦门统计公报》住户调查",
          statPerCapita: 3780,
          officialUrl: "http://tjj.xm.gov.cn/"
        },
        {
          id: "wuxi",
          name: "江苏无锡",
          tag: "太湖明珠人均GDP强市 · 生态环境优美、房价温和",
          monthlyExpense: 5000,
          housePriceWan: 185,
          monthlyRent: 2300,
          childCostWan: 80,
          medicalReserveWan: 42,
          sourceNote: "《2025年无锡市国民经济和社会发展统计公报》",
          yearbookTitle: "无锡市统计局《2025–2026无锡统计公报》人民生活",
          statPerCapita: 3720,
          officialUrl: "https://tj.wuxi.gov.cn/"
        },
        {
          id: "ningbo",
          name: "浙江宁波",
          tag: "东方大港富裕名城 · 公共财政充裕、海鲜美食丰富",
          monthlyExpense: 5200,
          housePriceWan: 220,
          monthlyRent: 2600,
          childCostWan: 84,
          medicalReserveWan: 45,
          sourceNote: "《2025年宁波市国民经济和社会发展统计公报》",
          yearbookTitle: "宁波市统计局《2025–2026宁波统计公报》人民生活",
          statPerCapita: 3820,
          officialUrl: "http://tjj.ningbo.gov.cn/"
        },
        {
          id: "foshan",
          name: "广东佛山",
          tag: "广佛同城美食之都 · 地铁直通广州、房价仅广州一半",
          monthlyExpense: 4700,
          housePriceWan: 155,
          monthlyRent: 2100,
          childCostWan: 75,
          medicalReserveWan: 42,
          sourceNote: "《2025年佛山市国民经济和社会发展统计公报》",
          yearbookTitle: "佛山市统计局《2025–2026佛山统计公报》人民生活",
          statPerCapita: 3480,
          officialUrl: "http://www.foshan.gov.cn/gzjg/stjj/"
        },
        {
          id: "dongguan",
          name: "广东东莞",
          tag: "深莞融城森林城市 · 公园众多、租房与生活性价比高",
          monthlyExpense: 4600,
          housePriceWan: 180,
          monthlyRent: 2100,
          childCostWan: 75,
          medicalReserveWan: 40,
          sourceNote: "《2025年东莞市国民经济和社会发展统计公报》",
          yearbookTitle: "东莞市统计局《2025–2026东莞统计公报》人民生活",
          statPerCapita: 3450,
          officialUrl: "http://tjj.dg.gov.cn/"
        },
        {
          id: "changzhou",
          name: "江苏常州",
          tag: "苏南高性价比宜居城 · 沪宁高铁中点、购房压力小",
          monthlyExpense: 4700,
          housePriceWan: 150,
          monthlyRent: 2000,
          childCostWan: 75,
          medicalReserveWan: 40,
          sourceNote: "《2025年常州市国民经济和社会发展统计公报》",
          yearbookTitle: "常州市统计局《2025–2026常州统计公报》人民生活",
          statPerCapita: 3520,
          officialUrl: "http://tjj.changzhou.gov.cn/"
        },
        {
          id: "nantong",
          name: "江苏南通",
          tag: "沪苏通大桥直连上海 · 教育之乡、生活安逸",
          monthlyExpense: 4400,
          housePriceWan: 140,
          monthlyRent: 1800,
          childCostWan: 70,
          medicalReserveWan: 38,
          sourceNote: "《2025年南通市国民经济和社会发展统计公报》",
          yearbookTitle: "南通市统计局《2025–2026南通统计公报》人民生活",
          statPerCapita: 3210,
          officialUrl: "http://tjj.nantong.gov.cn/"
        },
        {
          id: "jiaxing",
          name: "浙江嘉兴",
          tag: "沪杭半小时高铁圈 · 江南水乡慢生活、同城化便利",
          monthlyExpense: 4500,
          housePriceWan: 145,
          monthlyRent: 1900,
          childCostWan: 72,
          medicalReserveWan: 40,
          sourceNote: "《2025年嘉兴市国民经济和社会发展统计公报》",
          yearbookTitle: "嘉兴市统计局《2025–2026嘉兴统计公报》人民生活",
          statPerCapita: 3390,
          officialUrl: "https://tjj.jiaxing.gov.cn/"
        },
        {
          id: "shaoxing",
          name: "浙江绍兴",
          tag: "杭绍地铁直连 · 历史名城水乡风光、宜居度极高",
          monthlyExpense: 4500,
          housePriceWan: 155,
          monthlyRent: 1900,
          childCostWan: 72,
          medicalReserveWan: 40,
          sourceNote: "《2025年绍兴市国民经济和社会发展统计公报》",
          yearbookTitle: "绍兴市统计局《2025–2026绍兴统计公报》人民生活",
          statPerCapita: 3410,
          officialUrl: "https://tjj.sx.gov.cn/"
        },
        {
          id: "wenzhou",
          name: "浙江温州",
          tag: "东南沿海商贸重镇 · 民营经济活跃、气候温暖",
          monthlyExpense: 4900,
          housePriceWan: 190,
          monthlyRent: 2300,
          childCostWan: 78,
          medicalReserveWan: 42,
          sourceNote: "《2025年温州市国民经济和社会发展统计公报》",
          yearbookTitle: "温州市统计局《2025–2026温州统计公报》人民生活",
          statPerCapita: 3650,
          officialUrl: "https://wztjj.wenzhou.gov.cn/"
        },
        {
          id: "quanzhou",
          name: "福建泉州",
          tag: "世遗烟火古城 · 闽南美食丰富、生活节奏安逸",
          monthlyExpense: 4000,
          housePriceWan: 120,
          monthlyRent: 1600,
          childCostWan: 62,
          medicalReserveWan: 35,
          sourceNote: "《2025年泉州市国民经济和社会发展统计公报》",
          yearbookTitle: "泉州市统计局《2025–2026泉州统计公报》人民生活",
          statPerCapita: 2980,
          officialUrl: "http://tjj.quanzhou.gov.cn/"
        },
        {
          id: "yantai",
          name: "山东烟台",
          tag: "山海仙境葡萄酒城 · 水果海鲜极便宜、四季分明",
          monthlyExpense: 3800,
          housePriceWan: 95,
          monthlyRent: 1400,
          childCostWan: 58,
          medicalReserveWan: 35,
          sourceNote: "《2025年烟台市国民经济和社会发展统计公报》",
          yearbookTitle: "烟台市统计局《2025–2026烟台统计公报》人民生活",
          statPerCapita: 2790,
          officialUrl: "http://tjj.yantai.gov.cn/"
        },
        {
          id: "yangzhou",
          name: "江苏扬州",
          tag: "淮扬早茶与园林慢城 · 早上皮包水、养老宜居典范",
          monthlyExpense: 4000,
          housePriceWan: 120,
          monthlyRent: 1600,
          childCostWan: 62,
          medicalReserveWan: 36,
          sourceNote: "《2025年扬州市国民经济和社会发展统计公报》",
          yearbookTitle: "扬州市统计局《2025–2026扬州统计公报》人民生活",
          statPerCapita: 2950,
          officialUrl: "http://tjj.yangzhou.gov.cn/"
        },
        {
          id: "huizhou",
          name: "广东惠州",
          tag: "大湾区山海慢城 · 毗邻深圳、海景房租金极其白菜",
          monthlyExpense: 3700,
          housePriceWan: 85,
          monthlyRent: 1300,
          childCostWan: 56,
          medicalReserveWan: 35,
          sourceNote: "《2025年惠州市国民经济和社会发展统计公报》",
          yearbookTitle: "惠州市统计局《2025–2026惠州统计公报》人民生活",
          statPerCapita: 2720,
          officialUrl: "http://tjj.huizhou.gov.cn/"
        },
        {
          id: "zhongshan",
          name: "广东中山",
          tag: "深中通道桥头堡 · 粤菜美食遍地、居住性价比极高",
          monthlyExpense: 4100,
          housePriceWan: 110,
          monthlyRent: 1600,
          childCostWan: 62,
          medicalReserveWan: 38,
          sourceNote: "《2025年中山市国民经济和社会发展统计公报》",
          yearbookTitle: "中山市统计局《2025–2026中山统计公报》人民生活",
          statPerCapita: 3080,
          officialUrl: "http://stats.zs.gov.cn/"
        },
        {
          id: "harbin",
          name: "黑龙江哈尔滨",
          tag: "冰城夏都省会 · 欧陆风情浓厚、冬季供暖与物价亲民",
          monthlyExpense: 3800,
          housePriceWan: 92,
          monthlyRent: 1500,
          childCostWan: 56,
          medicalReserveWan: 35,
          sourceNote: "《2025年哈尔滨市国民经济和社会发展统计公报》",
          yearbookTitle: "哈尔滨市统计局《2025–2026哈尔滨统计公报》",
          statPerCapita: 2680,
          officialUrl: "http://www.harbin.gov.cn/"
        },
        {
          id: "guiyang",
          name: "贵州贵阳",
          tag: "中国避暑之都 · 夏季均温23℃、酸汤美食与低房价",
          monthlyExpense: 3800,
          housePriceWan: 95,
          monthlyRent: 1500,
          childCostWan: 56,
          medicalReserveWan: 35,
          sourceNote: "《2025年贵阳市国民经济和社会发展统计公报》",
          yearbookTitle: "贵阳市统计局《2025–2026贵阳统计公报》人民生活",
          statPerCapita: 2710,
          officialUrl: "http://tjj.guiyang.gov.cn/"
        },
        {
          id: "nanning",
          name: "广西南宁",
          tag: "中国绿城省会 · 四季常青实现水果自由、生活节奏慢",
          monthlyExpense: 3700,
          housePriceWan: 95,
          monthlyRent: 1500,
          childCostWan: 55,
          medicalReserveWan: 35,
          sourceNote: "《2025年南宁市国民经济和社会发展统计公报》",
          yearbookTitle: "南宁市统计局《2025–2026南宁统计公报》人民生活",
          statPerCapita: 2650,
          officialUrl: "http://tjj.nanning.gov.cn/"
        },
        {
          id: "haikou",
          name: "海南海口",
          tag: "自贸港省会 · 医疗教育配套优于三亚、冬季温暖宜居",
          monthlyExpense: 4200,
          housePriceWan: 145,
          monthlyRent: 2000,
          childCostWan: 62,
          medicalReserveWan: 38,
          sourceNote: "《2025年海口市国民经济和社会发展统计公报》",
          yearbookTitle: "海口市统计局《2025–2026海口统计公报》人民生活",
          statPerCapita: 2920,
          officialUrl: "http://tjj.haikou.gov.cn/"
        },
        {
          id: "xuzhou",
          name: "江苏徐州",
          tag: "淮海中心城市 · 南北风味兼收、房价稳健且高铁四通八达",
          monthlyExpense: 3700,
          housePriceWan: 105,
          monthlyRent: 1550,
          childCostWan: 62,
          medicalReserveWan: 35,
          sourceNote: "《2025年徐州市国民经济和社会发展统计公报》",
          yearbookTitle: "徐州市统计局《2025–2026徐州统计公报》",
          statPerCapita: 2690,
          officialUrl: "https://tjj.xz.gov.cn/"
        },
        {
          id: "luoyang",
          name: "河南洛阳",
          tag: "千年古都强地级市 · 地铁双线贯通、生活成本亲民",
          monthlyExpense: 3400,
          housePriceWan: 88,
          monthlyRent: 1350,
          childCostWan: 55,
          medicalReserveWan: 32,
          sourceNote: "《2025年洛阳市国民经济和社会发展统计公报》",
          yearbookTitle: "洛阳市统计局《2025–2026洛阳统计公报》",
          statPerCapita: 2460,
          officialUrl: "https://tjj.ly.gov.cn/"
        },
        {
          id: "mianyang",
          name: "四川绵阳",
          tag: "西南科技城 · 教育口碑突出、宜居绿地与物价极友好",
          monthlyExpense: 3600,
          housePriceWan: 85,
          monthlyRent: 1350,
          childCostWan: 58,
          medicalReserveWan: 32,
          sourceNote: "《2025年绵阳市国民经济和社会发展统计公报》",
          yearbookTitle: "绵阳市统计局《2025–2026绵阳统计公报》",
          statPerCapita: 2580,
          officialUrl: "https://tjj.my.gov.cn/"
        },
        {
          id: "baoding",
          name: "河北保定",
          tag: "环京性价比大城 · 医疗教育积淀深、半小时高铁直达北京",
          monthlyExpense: 3400,
          housePriceWan: 92,
          monthlyRent: 1350,
          childCostWan: 56,
          medicalReserveWan: 32,
          sourceNote: "《2025年保定市国民经济和社会发展统计公报》",
          yearbookTitle: "保定市统计局《2025–2026保定统计公报》",
          statPerCapita: 2420,
          officialUrl: "https://tjj.baoding.gov.cn/"
        },
        {
          id: "tangshan",
          name: "河北唐山",
          tag: "华北沿海工业强市 · 工资与存款底盘实、置业门槛友好",
          monthlyExpense: 3600,
          housePriceWan: 96,
          monthlyRent: 1450,
          childCostWan: 58,
          medicalReserveWan: 35,
          sourceNote: "《2025年唐山市国民经济和社会发展统计公报》",
          yearbookTitle: "唐山市统计局《2025–2026唐山统计公报》",
          statPerCapita: 2620,
          officialUrl: "https://tjj.tangshan.gov.cn/"
        },
        {
          id: "weifang",
          name: "山东潍坊",
          tag: "胶东半岛生活名城 · 蔬菜水果富足、房价友好宜养老",
          monthlyExpense: 3300,
          housePriceWan: 78,
          monthlyRent: 1200,
          childCostWan: 54,
          medicalReserveWan: 30,
          sourceNote: "《2025年潍坊市国民经济和社会发展统计公报》",
          yearbookTitle: "潍坊市统计局《2025–2026潍坊统计公报》",
          statPerCapita: 2440,
          officialUrl: "https://tjj.weifang.gov.cn/"
        },
        {
          id: "jinhua",
          name: "浙江金华",
          tag: "浙中商贸交通枢纽 · 配套成熟、居住压力小于杭甬",
          monthlyExpense: 4200,
          housePriceWan: 155,
          monthlyRent: 1850,
          childCostWan: 72,
          medicalReserveWan: 38,
          sourceNote: "《2025年金华市国民经济和社会发展统计公报》",
          yearbookTitle: "金华市统计局《2025–2026金华统计公报》",
          statPerCapita: 3090,
          officialUrl: "https://tjj.jinhua.gov.cn/"
        },
        {
          id: "wuhu",
          name: "安徽芜湖",
          tag: "皖江产业副中心 · 距南京极近、城建整洁物价舒适",
          monthlyExpense: 3700,
          housePriceWan: 102,
          monthlyRent: 1450,
          childCostWan: 58,
          medicalReserveWan: 35,
          sourceNote: "《2025年芜湖市国民经济和社会发展统计公报》",
          yearbookTitle: "芜湖市统计局《2025–2026芜湖统计公报》",
          statPerCapita: 2680,
          officialUrl: "https://tjj.wuhu.gov.cn/"
        }
      ]
    },
    {
      id: "cn_retire_town",
      name: "国内旅居小城",
      shortDesc: "低成本海滨与康养小城",
      cities: [
        {
          id: "dali",
          name: "云南大理",
          tag: "苍山洱海四季如春 · 中国数字游民与自由职业者大本营",
          monthlyExpense: 3600,
          housePriceWan: 90,
          monthlyRent: 1600,
          childCostWan: 52,
          medicalReserveWan: 35,
          sourceNote: "《2025年大理州国民经济和社会发展统计公报》",
          yearbookTitle: "云南省大理州统计局《2025–2026统计公报》住户调查",
          statPerCapita: 2450,
          officialUrl: "http://stats.yn.gov.cn/"
        },
        {
          id: "weihai",
          name: "山东威海",
          tag: "三面环海干净整洁 · 海景房租售比极高、高铁通达",
          monthlyExpense: 3200,
          housePriceWan: 52,
          monthlyRent: 1100,
          childCostWan: 48,
          medicalReserveWan: 30,
          sourceNote: "《2025年威海市国民经济和社会发展统计公报》",
          yearbookTitle: "威海市统计局《2025–2026威海统计公报》人民生活",
          statPerCapita: 2620,
          officialUrl: "http://tjj.weihai.gov.cn/"
        },
        {
          id: "zhuhai",
          name: "广东珠海",
          tag: "大湾区海滨情侣路慢城 · 毗邻港澳与广深医疗圈",
          monthlyExpense: 4600,
          housePriceWan: 185,
          monthlyRent: 2300,
          childCostWan: 76,
          medicalReserveWan: 40,
          sourceNote: "《2025年珠海市国民经济和社会发展统计公报》",
          yearbookTitle: "珠海市统计局《2025–2026珠海统计公报》人民生活",
          statPerCapita: 3490,
          officialUrl: "http://tjj.zhuhai.gov.cn/"
        },
        {
          id: "beihai",
          name: "广西北海",
          tag: "冬季避寒银滩康养地 · 低房价、低海鲜物价",
          monthlyExpense: 3000,
          housePriceWan: 42,
          monthlyRent: 1000,
          childCostWan: 45,
          medicalReserveWan: 30,
          sourceNote: "《2025年北海市国民经济和社会发展统计公报》",
          yearbookTitle: "北海市统计局《2025–2026北海统计公报》人民生活",
          statPerCapita: 2210,
          officialUrl: "http://tjj.gxzf.gov.cn/"
        },
        {
          id: "hegang",
          name: "黑龙江鹤岗",
          tag: "全国极低买房门槛地标 · 暖气充足、外卖物价极低",
          monthlyExpense: 2300,
          housePriceWan: 6,
          monthlyRent: 500,
          childCostWan: 38,
          medicalReserveWan: 25,
          sourceNote: "《2025年鹤岗市国民经济和社会发展统计公报》",
          yearbookTitle: "黑龙江省鹤岗市统计局《2025–2026统计公报》",
          statPerCapita: 1920,
          officialUrl: "http://tjj.hlj.gov.cn/"
        },
        {
          id: "kunming",
          name: "云南昆明",
          tag: "春城省会 · 兼顾云南宜居气候与省会三甲医院配套",
          monthlyExpense: 3900,
          housePriceWan: 110,
          monthlyRent: 1700,
          childCostWan: 58,
          medicalReserveWan: 35,
          sourceNote: "《2025年昆明市国民经济和社会发展统计公报》",
          yearbookTitle: "昆明市统计局《2025–2026昆明统计公报》人民生活",
          statPerCapita: 2820,
          officialUrl: "http://tjj.km.gov.cn/"
        },
        {
          id: "sanya",
          name: "海南三亚/陵水",
          tag: "热带海岛度假天花板 · 冬季气候全国独一档",
          monthlyExpense: 5000,
          housePriceWan: 220,
          monthlyRent: 2800,
          childCostWan: 68,
          medicalReserveWan: 40,
          sourceNote: "《2025年三亚市国民经济和社会发展统计公报》",
          yearbookTitle: "三亚市统计局《2025–2026三亚统计公报》人民生活",
          statPerCapita: 3180,
          officialUrl: "https://stats.hainan.gov.cn/"
        },
        {
          id: "leshan",
          name: "四川乐山/眉山",
          tag: "成都1小时高铁圈 · 宇宙级美食之都、房价物价极其温和",
          monthlyExpense: 3100,
          housePriceWan: 55,
          monthlyRent: 1100,
          childCostWan: 46,
          medicalReserveWan: 30,
          sourceNote: "《2025年乐山市国民经济和社会发展统计公报》",
          yearbookTitle: "乐山市统计局《2025–2026乐山统计公报》人民生活",
          statPerCapita: 2280,
          officialUrl: "http://tjj.sc.gov.cn/"
        },
        {
          id: "panzhihua",
          name: "四川攀枝花/西昌",
          tag: "冬季阳光康养圣地 · 冬季20℃暖阳、实现芒果自由",
          monthlyExpense: 3100,
          housePriceWan: 58,
          monthlyRent: 1100,
          childCostWan: 46,
          medicalReserveWan: 30,
          sourceNote: "《2025年攀枝花市国民经济和社会发展统计公报》",
          yearbookTitle: "攀枝花市统计局《2025–2026统计公报》人民生活",
          statPerCapita: 2350,
          officialUrl: "http://tjj.sc.gov.cn/"
        },
        {
          id: "xishuangbanna",
          name: "云南西双版纳/芒市",
          tag: "东南亚风情热带小城 · 冬季避寒、果蔬夜市极其便宜",
          monthlyExpense: 3200,
          housePriceWan: 62,
          monthlyRent: 1200,
          childCostWan: 46,
          medicalReserveWan: 30,
          sourceNote: "《2025年西双版纳州国民经济和社会发展统计公报》",
          yearbookTitle: "云南省统计局《2025–2026州市统计公报》",
          statPerCapita: 2240,
          officialUrl: "http://stats.yn.gov.cn/"
        },
        {
          id: "yangjiang",
          name: "广东阳江/湛江",
          tag: "粤西海陵岛避寒胜地 · 几百块租海景房、海鲜自由",
          monthlyExpense: 3000,
          housePriceWan: 50,
          monthlyRent: 1000,
          childCostWan: 45,
          medicalReserveWan: 30,
          sourceNote: "《2025年阳江市国民经济和社会发展统计公报》",
          yearbookTitle: "广东省统计局《2025–2026地市统计公报》",
          statPerCapita: 2190,
          officialUrl: "http://stats.gd.gov.cn/"
        },
        {
          id: "anji",
          name: "浙江安吉/莫干山/湖州",
          tag: "江浙沪后花园竹海小城 · 生态环境绝佳、距杭沪极近",
          monthlyExpense: 3800,
          housePriceWan: 105,
          monthlyRent: 1600,
          childCostWan: 60,
          medicalReserveWan: 35,
          sourceNote: "《2025年湖州市国民经济和社会发展统计公报》",
          yearbookTitle: "湖州市统计局《2025–2026湖州统计公报》人民生活",
          statPerCapita: 2980,
          officialUrl: "http://tjj.huzhou.gov.cn/"
        },
        {
          id: "guilin",
          name: "广西桂林",
          tag: "山水甲天下慢城 · 高校与老牌旅游配套成熟、房租极为友好",
          monthlyExpense: 3000,
          housePriceWan: 68,
          monthlyRent: 1150,
          childCostWan: 46,
          medicalReserveWan: 30,
          sourceNote: "《2025年桂林市国民经济和社会发展统计公报》",
          yearbookTitle: "桂林市统计局《2025–2026桂林统计公报》",
          statPerCapita: 2210,
          officialUrl: "https://tjj.guilin.gov.cn/"
        },
        {
          id: "jingdezhen",
          name: "江西景德镇",
          tag: "全国景漂手艺人聚集地 · 文艺市集活跃、老厂区改造租住成本低",
          monthlyExpense: 3100,
          housePriceWan: 66,
          monthlyRent: 1200,
          childCostWan: 46,
          medicalReserveWan: 30,
          sourceNote: "《2025年景德镇市国民经济和社会发展统计公报》",
          yearbookTitle: "景德镇市统计局《2025–2026统计公报》",
          statPerCapita: 2260,
          officialUrl: "https://tjj.jdz.gov.cn/"
        },
        {
          id: "huangshan",
          name: "安徽黄山",
          tag: "徽州山居旅居小城 · 高铁直达杭沪、村落与城区切换自在",
          monthlyExpense: 3200,
          housePriceWan: 72,
          monthlyRent: 1250,
          childCostWan: 48,
          medicalReserveWan: 30,
          sourceNote: "《2025年黄山市国民经济和社会发展统计公报》",
          yearbookTitle: "黄山市统计局《2025–2026黄山统计公报》",
          statPerCapita: 2340,
          officialUrl: "https://tjj.huangshan.gov.cn/"
        },
        {
          id: "yanji",
          name: "吉林延吉",
          tag: "东北美食网红边城 · 咖啡店密度全国前列、夏季避暑舒适",
          monthlyExpense: 3300,
          housePriceWan: 62,
          monthlyRent: 1300,
          childCostWan: 48,
          medicalReserveWan: 30,
          sourceNote: "《2025年延边州国民经济和社会发展统计公报》",
          yearbookTitle: "延边州统计局《2025–2026统计公报》",
          statPerCapita: 2390,
          officialUrl: "https://www.yanbian.gov.cn/"
        }
      ]
    },
    {
      id: "asia_nomad",
      name: "亚洲周边旅居",
      shortDesc: "东南亚、日韩与中亚",
      cities: [
        {
          id: "chiangmai",
          name: "泰国 · 清迈",
          tag: "全球数字游民首都 · 满街精品咖啡、泳池公寓月租 ¥1,800，支持DTV数字游民5年签",
          monthlyExpense: 4200,
          housePriceWan: 75,
          monthlyRent: 1800,
          childCostWan: 70,
          medicalReserveWan: 35,
          sourceNote: "泰国国家统计局 (NSO) 2025–2026 住户调查公报",
          yearbookTitle: "National Statistical Office of Thailand - 2025 Household Survey",
          statPerCapita: 3500,
          officialUrl: "https://www.nso.go.th/"
        },
        {
          id: "danang",
          name: "越南 · 岘港 / 芽庄（小众海滨黑马）",
          tag: "全球六大美滩之一 · 一线海景公寓月租 ¥1,400，法棍咖啡与海鲜物价极低",
          monthlyExpense: 3200,
          housePriceWan: 65,
          monthlyRent: 1400,
          childCostWan: 55,
          medicalReserveWan: 30,
          sourceNote: "越南统计总局 (GSO) 2025 居民生活水平调查 · Numbeo 岘港样本",
          yearbookTitle: "General Statistics Office of Vietnam - Living Standards Survey 2025",
          statPerCapita: 2400,
          officialUrl: "https://www.gso.gov.vn/"
        },
        {
          id: "luangprabang",
          name: "老挝 · 琅勃拉邦 / 万象（高铁直达慢城）",
          tag: "昆明坐中老铁路直达 · 湄公河畔法式慢生活，清晨布施与咖啡馆发呆圣地",
          monthlyExpense: 2900,
          housePriceWan: 50,
          monthlyRent: 1100,
          childCostWan: 48,
          medicalReserveWan: 30,
          sourceNote: "老挝国家统计局 (LSB) 住户消费数据 · 湄公河旅居样本",
          yearbookTitle: "Lao Statistics Bureau - Expenditure & Consumption Survey 2025",
          statPerCapita: 2100,
          officialUrl: "https://www.lsb.gov.la/"
        },
        {
          id: "pokhara",
          name: "尼泊尔 · 博卡拉（雪山徒步隐居地）",
          tag: "安纳普尔纳雪山与费瓦湖畔 · 全球生活成本最低的背包客与冥想旅居天堂",
          monthlyExpense: 2500,
          housePriceWan: 45,
          monthlyRent: 900,
          childCostWan: 45,
          medicalReserveWan: 30,
          sourceNote: "尼泊尔国家统计局 (NSO Nepal) 住户生活水准调查",
          yearbookTitle: "National Statistics Office Nepal - Living Standards Survey 2025",
          statPerCapita: 1800,
          officialUrl: "https://nsonepal.gov.np/"
        },
        {
          id: "galle",
          name: "斯里兰卡 · 加勒 / 科伦坡（暖冬海岛）",
          tag: "印度洋上的眼泪 · 荷兰古堡海浪、锡兰红茶与冲浪数字游民社区",
          monthlyExpense: 3400,
          housePriceWan: 60,
          monthlyRent: 1400,
          childCostWan: 52,
          medicalReserveWan: 32,
          sourceNote: "斯里兰卡人口普查与统计局 (DCS) 2025 家庭收支报告",
          yearbookTitle: "Department of Census and Statistics Sri Lanka - HIES 2025",
          statPerCapita: 2500,
          officialUrl: "http://www.statistics.gov.lk/"
        },
        {
          id: "almaty",
          name: "哈萨克斯坦 · 阿拉木图（免签中亚雪山城）",
          tag: "对中国免签30天 · 抬头即是天山雪山，俄式歌剧院与牛羊肉车厘子自由",
          monthlyExpense: 4600,
          housePriceWan: 95,
          monthlyRent: 2400,
          childCostWan: 68,
          medicalReserveWan: 35,
          sourceNote: "哈萨克斯坦国家统计局 (QazStat) 2025 阿拉木图家庭支出",
          yearbookTitle: "Bureau of National Statistics of Kazakhstan - Household Survey 2025",
          statPerCapita: 3800,
          officialUrl: "https://stat.gov.kz/"
        },
        {
          id: "bangkok",
          name: "泰国 · 曼谷 / 普吉岛",
          tag: "东南亚国际化大都会 · 顶楼无边泳池公寓与JCI私立国际医院极发达",
          monthlyExpense: 5800,
          housePriceWan: 135,
          monthlyRent: 3000,
          childCostWan: 90,
          medicalReserveWan: 40,
          sourceNote: "泰国国家统计局 (NSO) 大曼谷区 2025 家庭支出公报",
          yearbookTitle: "NSO Thailand - Bangkok Metropolis Household Expenditure 2025",
          statPerCapita: 4800,
          officialUrl: "https://www.nso.go.th/"
        },
        {
          id: "penang",
          name: "马来西亚 · 槟城 / 吉隆坡",
          tag: "粤语闽南语无缝衔接 · 第二家园(MM2H)移居与英联邦双语教育跳板",
          monthlyExpense: 4800,
          housePriceWan: 120,
          monthlyRent: 2400,
          childCostWan: 75,
          medicalReserveWan: 35,
          sourceNote: "马来西亚统计局 (DOSM) 《2025家庭支出调查报告》",
          yearbookTitle: "Department of Statistics Malaysia - HES Report 2025",
          statPerCapita: 4100,
          officialUrl: "https://www.dosm.gov.my/"
        },
        {
          id: "bali",
          name: "印尼 · 巴厘岛 (Canggu/Ubud)",
          tag: "全球远程办公与冲浪圣地 · 稻田泳池Villa与欧美数字游民社交圈",
          monthlyExpense: 5000,
          housePriceWan: 110,
          monthlyRent: 2800,
          childCostWan: 75,
          medicalReserveWan: 35,
          sourceNote: "印尼中央统计局 (BPS) 2025 巴厘省消费调查",
          yearbookTitle: "Statistics Indonesia (BPS) - Household Consumption 2025",
          statPerCapita: 3900,
          officialUrl: "https://www.bps.go.id/"
        },
        {
          id: "osaka",
          name: "日本 · 大阪 / 福冈",
          tag: "关西与九州高性价比名城 · 国民健康保险高额疗养费封顶兜底",
          monthlyExpense: 7200,
          housePriceWan: 180,
          monthlyRent: 3400,
          childCostWan: 95,
          medicalReserveWan: 25,
          sourceNote: "日本总务省统计局《2025家计调查年报》关西圈数据",
          yearbookTitle: "日本総務省統計局『2025年家計調査年報』",
          statPerCapita: 6800,
          officialUrl: "https://www.stat.go.jp/data/kakei/"
        },
        {
          id: "okinawa",
          name: "日本 · 冲绳 / 北海道札幌（小众慢生活）",
          tag: "日本海岛避寒与北国粉雪之都 · 房价租金远低于东京，生活极度治愈",
          monthlyExpense: 6200,
          housePriceWan: 135,
          monthlyRent: 2600,
          childCostWan: 82,
          medicalReserveWan: 25,
          sourceNote: "日本总务省统计局《2025家计调查》北海道与冲绳县数据",
          yearbookTitle: "日本総務省統計局『2025年家計調査』地方都市編",
          statPerCapita: 5600,
          officialUrl: "https://www.stat.go.jp/data/kakei/"
        },
        {
          id: "tokyo",
          name: "日本 · 东京",
          tag: "亚洲顶级大都市 · 极致治安与公共服务、米其林餐厅云集",
          monthlyExpense: 9500,
          housePriceWan: 320,
          monthlyRent: 5200,
          childCostWan: 115,
          medicalReserveWan: 30,
          sourceNote: "日本总务省统计局《2025家计调查》东京都特别区数据",
          yearbookTitle: "日本総務省統計局『2025年家計調査』東京都区部",
          statPerCapita: 8600,
          officialUrl: "https://www.stat.go.jp/data/kakei/"
        },
        {
          id: "singapore",
          name: "新加坡",
          tag: "零资本利得税富豪中心 · 全球治安榜首但私宅与租房成本极高",
          monthlyExpense: 16000,
          housePriceWan: 620,
          monthlyRent: 13500,
          childCostWan: 190,
          medicalReserveWan: 65,
          sourceNote: "新加坡统计局 (SingStat) 《2025住户开支调查报告》",
          yearbookTitle: "Singapore Department of Statistics - HES 2025",
          statPerCapita: 14200,
          officialUrl: "https://www.singstat.gov.sg/"
        }
      ]
    },
    {
      id: "europe_med",
      name: "欧洲与高加索",
      shortDesc: "免签国与地中海移居",
      cities: [
        {
          id: "tbilisi",
          name: "格鲁吉亚 · 第比利斯 / 巴统（免签黑马）",
          tag: "对中国免签 · 全球数字游民税务天堂(个体户仅1%税率)，黑海与雪山红酒慢生活",
          monthlyExpense: 4500,
          housePriceWan: 68,
          monthlyRent: 2200,
          childCostWan: 65,
          medicalReserveWan: 30,
          sourceNote: "格鲁吉亚国家统计局 (Geostat) 2025 住户调查与游民样本",
          yearbookTitle: "National Statistics Office of Georgia (Geostat) - Household Survey 2025",
          statPerCapita: 3600,
          officialUrl: "https://www.geostat.ge/en"
        },
        {
          id: "belgrade",
          name: "塞尔维亚 · 贝尔格莱德 / 诺维萨德（免签欧洲）",
          tag: "欧洲对中国免签第一站 · 多瑙河畔慢节奏咖啡馆文化，购房即可申请居留",
          monthlyExpense: 5200,
          housePriceWan: 110,
          monthlyRent: 2600,
          childCostWan: 72,
          medicalReserveWan: 30,
          sourceNote: "塞尔维亚共和国统计局 (SORS) 2025 家庭消费调查",
          yearbookTitle: "Statistical Office of the Republic of Serbia - HBS 2025",
          statPerCapita: 4200,
          officialUrl: "https://www.stat.gov.rs/en-US/"
        },
        {
          id: "antalya",
          name: "土耳其 · 安塔利亚 / 伊斯坦布尔",
          tag: "地中海蔚蓝海岸 · 气候温暖物价亲民，横跨欧亚的历史与度假胜地",
          monthlyExpense: 4800,
          housePriceWan: 95,
          monthlyRent: 2300,
          childCostWan: 68,
          medicalReserveWan: 30,
          sourceNote: "土耳其统计局 (TurkStat) 2025 住户消费支出公报",
          yearbookTitle: "Turkish Statistical Institute (TurkStat) - Household Consumption 2025",
          statPerCapita: 3900,
          officialUrl: "https://www.tuik.gov.tr/"
        },
        {
          id: "budapest",
          name: "匈牙利 · 布达佩斯（多瑙河明珠）",
          tag: "欧盟申根国高性价比之选 · 温泉与古典音乐之都，华人社区极为成熟",
          monthlyExpense: 7200,
          housePriceWan: 165,
          monthlyRent: 3800,
          childCostWan: 85,
          medicalReserveWan: 30,
          sourceNote: "匈牙利中央统计局 (KSH) 2025 家庭预算与生活条件调查",
          yearbookTitle: "Hungarian Central Statistical Office (KSH) - Household Budget 2025",
          statPerCapita: 6100,
          officialUrl: "https://www.ksh.hu/"
        },
        {
          id: "athens",
          name: "希腊 · 雅典 / 克里特岛（爱琴海黄金签）",
          tag: "欧洲黄金居留经典地 · 爱琴海岛阳光、橄榄油地中海饮食与慢节奏养老",
          monthlyExpense: 8200,
          housePriceWan: 185,
          monthlyRent: 4200,
          childCostWan: 88,
          medicalReserveWan: 28,
          sourceNote: "希腊统计局 (ELSTAT) 2025 家庭预算调查报告",
          yearbookTitle: "Hellenic Statistical Authority (ELSTAT) - Household Budget Survey 2025",
          statPerCapita: 7100,
          officialUrl: "https://www.statistics.gr/en/home"
        },
        {
          id: "valletta",
          name: "马耳他 · 瓦莱塔 / 斯利马（英语申根岛）",
          tag: "地中海心脏英语国度 · 欧盟+申根+欧元+英联邦四位一体，全年阳光充沛",
          monthlyExpense: 9800,
          housePriceWan: 220,
          monthlyRent: 5200,
          childCostWan: 95,
          medicalReserveWan: 28,
          sourceNote: "马耳他国家统计局 (NSO Malta) 住户开支报告",
          yearbookTitle: "National Statistics Office Malta - Household Budgetary Survey 2025",
          statPerCapita: 8500,
          officialUrl: "https://nso.gov.mt/"
        },
        {
          id: "cyprus",
          name: "塞浦路斯 · 帕福斯 / 利马索尔",
          tag: "全年320天晴天的地中海长寿岛 · 英式教育普及、企业与退休税制友好",
          monthlyExpense: 9200,
          housePriceWan: 210,
          monthlyRent: 4800,
          childCostWan: 92,
          medicalReserveWan: 28,
          sourceNote: "塞浦路斯统计局 (CYSTAT) 2025 家庭消费报告",
          yearbookTitle: "Statistical Service of Cyprus (CYSTAT) - Household Survey 2025",
          statPerCapita: 8000,
          officialUrl: "https://www.cystat.gov.cy/"
        },
        {
          id: "lisbon",
          name: "葡萄牙里斯本 / 西班牙瓦伦西亚",
          tag: "西欧阳光海岸 · D7被动收入签证热门地，公费医疗与宜人气候兼备",
          monthlyExpense: 11000,
          housePriceWan: 230,
          monthlyRent: 5800,
          childCostWan: 90,
          medicalReserveWan: 25,
          sourceNote: "欧盟统计局 (Eurostat) 2025 南欧家庭消费支出报告",
          yearbookTitle: "Eurostat - Household Budget Survey (2025 Edition)",
          statPerCapita: 9800,
          officialUrl: "https://ec.europa.eu/eurostat"
        },
        {
          id: "berlin",
          name: "德国柏林 / 慕尼黑",
          tag: "公立教育至大学免学费 · 法定医保全面兜底、人文艺术氛围浓厚",
          monthlyExpense: 15000,
          housePriceWan: 290,
          monthlyRent: 7200,
          childCostWan: 110,
          medicalReserveWan: 28,
          sourceNote: "德国联邦统计局 (Destatis) 2025 家庭收支公报",
          yearbookTitle: "Statistisches Bundesamt (Destatis) - 2025 Report",
          statPerCapita: 13500,
          officialUrl: "https://www.destatis.de/"
        },
        {
          id: "london",
          name: "英国伦敦",
          tag: "全球文化金融中心 · NHS免费医疗但核心区居住与育儿成本高昂",
          monthlyExpense: 18500,
          housePriceWan: 520,
          monthlyRent: 11500,
          childCostWan: 165,
          medicalReserveWan: 35,
          sourceNote: "英国国家统计局 (ONS) 《2025家庭支出报告》",
          yearbookTitle: "UK Office for National Statistics - Family Spending 2025",
          statPerCapita: 16200,
          officialUrl: "https://www.ons.gov.uk/"
        }
      ]
    },
    {
      id: "americas_global",
      name: "美洲与澳新",
      shortDesc: "拉美慢城与美加澳新",
      cities: [
        {
          id: "merida",
          name: "墨西哥 · 梅里达 / 墨西哥城（北美后花园）",
          tag: "全球远程工作者圣地 · 治安极佳的殖民风情白城，临时居留卡(RT)门槛友好",
          monthlyExpense: 5500,
          housePriceWan: 115,
          monthlyRent: 2800,
          childCostWan: 75,
          medicalReserveWan: 32,
          sourceNote: "墨西哥国家统计与地理局 (INEGI) 2025 家庭收支调查 (ENIGH)",
          yearbookTitle: "INEGI Mexico - Encuesta Nacional de Ingresos y Gastos 2025",
          statPerCapita: 4500,
          officialUrl: "https://www.inegi.org.mx/"
        },
        {
          id: "costarica",
          name: "哥斯达黎加 · 圣何塞（Pura Vida养老国）",
          tag: "全球幸福指数榜首 · 废除军队的永久中立国，热带雨林与太平洋海岸退休圣地",
          monthlyExpense: 6200,
          housePriceWan: 130,
          monthlyRent: 3100,
          childCostWan: 78,
          medicalReserveWan: 30,
          sourceNote: "哥斯达黎加国家统计与普查局 (INEC) 住户收支报告",
          yearbookTitle: "INEC Costa Rica - Encuesta Nacional de Ingresos y Gastos 2025",
          statPerCapita: 5100,
          officialUrl: "https://inec.cr/"
        },
        {
          id: "buenosaires",
          name: "阿根廷 · 布宜诺斯艾利斯（南美巴黎）",
          tag: "持美签/申根可电子签 · 欧式林荫大道、探戈书店，顶级安格斯牛排与红酒自由",
          monthlyExpense: 4200,
          housePriceWan: 80,
          monthlyRent: 1900,
          childCostWan: 60,
          medicalReserveWan: 30,
          sourceNote: "阿根廷国家统计与普查局 (INDEC) 2025 住户支出数据",
          yearbookTitle: "INDEC Argentina - Encuesta Nacional de Gastos de los Hogares 2025",
          statPerCapita: 3400,
          officialUrl: "https://www.indec.gob.ar/"
        },
        {
          id: "morocco_mauritius",
          name: "摩洛哥卡萨布兰卡 / 毛里求斯（免签海岛）",
          tag: "对中国免签 · 北非大西洋彩色海岸与印度洋法语花园岛国，退休签证零税友好",
          monthlyExpense: 4500,
          housePriceWan: 95,
          monthlyRent: 2100,
          childCostWan: 65,
          medicalReserveWan: 32,
          sourceNote: "毛里求斯统计局 (Statistics Mauritius) 2025 住户预算调查",
          yearbookTitle: "Statistics Mauritius - Household Budget Survey 2025",
          statPerCapita: 3700,
          officialUrl: "https://statsmauritius.govmu.org/"
        },
        {
          id: "vancouver",
          name: "加拿大 · 温哥华 / 多伦多",
          tag: "华人生活无缝衔接 · 全民免费医保但房产与综合税负较高",
          monthlyExpense: 16500,
          housePriceWan: 480,
          monthlyRent: 9800,
          childCostWan: 135,
          medicalReserveWan: 35,
          sourceNote: "加拿大统计局 (StatCan) 2025 住户支出抽样调查",
          yearbookTitle: "Statistics Canada - Survey of Household Spending 2025",
          statPerCapita: 14800,
          officialUrl: "https://www.statcan.gc.ca/"
        },
        {
          id: "melbourne",
          name: "澳大利亚 · 墨尔本 / 悉尼",
          tag: "气候温和与国内时差仅2小时 · Medicare医保与Super养老金成熟",
          monthlyExpense: 16500,
          housePriceWan: 410,
          monthlyRent: 9200,
          childCostWan: 140,
          medicalReserveWan: 40,
          sourceNote: "澳大利亚统计局 (ABS) 2025 家庭支出与住房报告",
          yearbookTitle: "Australian Bureau of Statistics - HES 2025",
          statPerCapita: 14900,
          officialUrl: "https://www.abs.gov.au/"
        },
        {
          id: "auckland",
          name: "新西兰 · 奥克兰 / 皇后镇",
          tag: "全球唯一永久回头签(IRRV)国度 · 纯净自然慢生活与免费公立医疗",
          monthlyExpense: 15000,
          housePriceWan: 370,
          monthlyRent: 8200,
          childCostWan: 125,
          medicalReserveWan: 35,
          sourceNote: "新西兰统计局 (Stats NZ) 2025 家庭经济调查",
          yearbookTitle: "Stats NZ - Household Economic Survey 2025",
          statPerCapita: 13400,
          officialUrl: "https://www.stats.govt.nz/"
        },
        {
          id: "us_texas",
          name: "美国 · 德州奥斯汀 / 佛州（零州税阳光州）",
          tag: "免征州个人所得税 · 独栋House空间宽敞，美股FIRE族内部搬迁首选地",
          monthlyExpense: 19500,
          housePriceWan: 270,
          monthlyRent: 10500,
          childCostWan: 185,
          medicalReserveWan: 105,
          sourceNote: "美国劳工统计局 (BLS) 2025 南部阳光带消费调查",
          yearbookTitle: "U.S. Bureau of Labor Statistics - Consumer Expenditure South 2025",
          statPerCapita: 17500,
          officialUrl: "https://www.bls.gov/cex/"
        },
        {
          id: "us_suburb",
          name: "美国 · 加州湾区 / 纽约都市圈",
          tag: "全球科技与金融高薪中心 · 美股高回报支撑，但房产税、医保与大学极贵",
          monthlyExpense: 26000,
          housePriceWan: 520,
          monthlyRent: 15500,
          childCostWan: 240,
          medicalReserveWan: 120,
          sourceNote: "美国劳工统计局 (BLS) 2025 消费调查 · Fidelity 退休医疗报告",
          yearbookTitle: "U.S. Bureau of Labor Statistics - Consumer Expenditure 2025",
          statPerCapita: 23000,
          officialUrl: "https://www.bls.gov/cex/"
        }
      ]
    },
    {
      id: "cn_tier_fallback",
      name: "全国地级市与县城通用基准",
      shortDesc: "搜不到城市时直接按能级代入",
      cities: [
        {
          id: "tier_strong_23",
          name: "强二三线地级市通用基准",
          tag: "适用于人口百万级地级市 / 经济强市（可替代列表未收录的同类城市）",
          monthlyExpense: 3800,
          housePriceWan: 105,
          monthlyRent: 1600,
          childCostWan: 62,
          medicalReserveWan: 35,
          sourceNote: "国家统计局《中国统计年鉴》地级市住户调查均值基准",
          yearbookTitle: "国家统计局地级市分档参考均值 (2025–2026)",
          statPerCapita: 2780,
          officialUrl: "https://www.stats.gov.cn/"
        },
        {
          id: "tier_normal_34",
          name: "普通三四线城市通用基准",
          tag: "适用于大部分地级市城区 · 商业与三甲医疗够用、房价压力轻",
          monthlyExpense: 3100,
          housePriceWan: 72,
          monthlyRent: 1200,
          childCostWan: 52,
          medicalReserveWan: 30,
          sourceNote: "国家统计局三四线城镇住户调查均值基准",
          yearbookTitle: "国家统计局三四线城镇参考均值 (2025–2026)",
          statPerCapita: 2280,
          officialUrl: "https://www.stats.gov.cn/"
        },
        {
          id: "tier_county_cn",
          name: "全国县城 / 百强县通用基准",
          tag: "适用于县级市与小县城 · 熟人社会、通勤近、物价与房租克制",
          monthlyExpense: 2400,
          housePriceWan: 48,
          monthlyRent: 850,
          childCostWan: 42,
          medicalReserveWan: 25,
          sourceNote: "国家统计局县域城镇居民消费支出基准",
          yearbookTitle: "国家统计局县城居民生活基准 (2025–2026)",
          statPerCapita: 1850,
          officialUrl: "https://www.stats.gov.cn/"
        },
        {
          id: "tier_town_rural",
          name: "乡镇与低物价老家通用基准",
          tag: "适用于乡镇自建房或低物价老家 · 基本自给与极低现金开销",
          monthlyExpense: 1600,
          housePriceWan: 20,
          monthlyRent: 500,
          childCostWan: 32,
          medicalReserveWan: 20,
          sourceNote: "国家统计局农村及乡镇住户收支调查基准",
          yearbookTitle: "国家统计局农村及乡镇住户参考均值 (2025–2026)",
          statPerCapita: 1420,
          officialUrl: "https://www.stats.gov.cn/"
        }
      ]
    }
  ],

  dataMeta: {
    yearLabel: "2025–2026",
    lastUpdated: "2026-12-14",
    cpiAdjustmentFactor: 1.0
  },

  // =========================================================
  // 2. 五大典型人生模板（明确标出适用人数与核心场景）
  // =========================================================
  personas: [
    {
      id: "minimal_baseline",
      name: "极简温饱",
      peopleLabel: "1人独居",
      sceneDesc: "威海自有房 · 月花¥2,990",
      badge: "144万",
      config: {
        groupId: "cn_retire_town",
        cityId: "weihai",
        householdType: "solo",
        monthlyExpense: 2990,
        housingMode: "own_paid",
        housePriceWan: 0,
        monthlyRent: 0,
        childCount: 0,
        childCostWan: 50,
        medicalReserveWan: 0,
        currentAge: 30,
        lifeExpectancy: 85,
        formulaMode: "xiaolin_480"
      }
    },
    {
      id: "cozy_single",
      name: "独居白领",
      peopleLabel: "1人独居",
      sceneDesc: "成都自有房 · 月花¥5,000",
      badge: "280万",
      config: {
        groupId: "cn_new_tier1",
        cityId: "chengdu",
        householdType: "solo",
        monthlyExpense: 5000,
        housingMode: "own_paid",
        housePriceWan: 0,
        monthlyRent: 2400,
        childCount: 0,
        childCostWan: 65,
        medicalReserveWan: 40,
        currentAge: 30,
        lifeExpectancy: 85,
        formulaMode: "xiaolin_480"
      }
    },
    {
      id: "nomad_couple",
      name: "旅居丁克",
      peopleLabel: "2人无孩",
      sceneDesc: "清迈长租 · 2人共花¥6,500",
      badge: "500万",
      config: {
        groupId: "asia_nomad",
        cityId: "chiangmai",
        householdType: "couple",
        monthlyExpense: 6500,
        housingMode: "rent",
        housePriceWan: 75,
        monthlyRent: 2400,
        childCount: 0,
        childCostWan: 70,
        medicalReserveWan: 35,
        currentAge: 32,
        lifeExpectancy: 85,
        formulaMode: "xiaolin_480"
      }
    },
    {
      id: "middle_family",
      name: "省会家庭",
      peopleLabel: "一家三口",
      sceneDesc: "成都买房 · 全家月花¥8,000",
      badge: "686万",
      config: {
        groupId: "cn_new_tier1",
        cityId: "chengdu",
        householdType: "couple",
        monthlyExpense: 8000,
        housingMode: "buy",
        housePriceWan: 200,
        monthlyRent: 3000,
        childCount: 1,
        childCostWan: 62,
        medicalReserveWan: 40,
        currentAge: 35,
        lifeExpectancy: 85,
        formulaMode: "xiaolin_480"
      }
    },
    {
      id: "tier1_elite",
      name: "一线高配",
      peopleLabel: "四口之家",
      sceneDesc: "上海买房 · 全家月花¥1.5万",
      badge: "1,870万",
      config: {
        groupId: "cn_tier1",
        cityId: "shanghai",
        householdType: "couple",
        monthlyExpense: 15000,
        housingMode: "buy",
        housePriceWan: 700,
        monthlyRent: 8000,
        childCount: 2,
        childCostWan: 150,
        medicalReserveWan: 150,
        currentAge: 38,
        lifeExpectancy: 88,
        formulaMode: "xiaolin_480"
      }
    }
  ],

  // =========================================================
  // 3. 全量程科学档位（覆盖极简至高净值顶配，5 等分网格对齐）
  // =========================================================
  expensePresets: [
    { label: "¥2,500 极简", value: 2500 },
    { label: "¥5,000 舒适", value: 5000 },
    { label: "¥10,000 品质", value: 10000 },
    { label: "¥25,000 优渥", value: 25000 },
    { label: "¥60,000 奢享", value: 60000 }
  ],

  housePresets: [
    { label: "60万 小城", value: 60 },
    { label: "180万 省会", value: 180 },
    { label: "400万 改善", value: 400 },
    { label: "800万 一线", value: 800 },
    { label: "2,000万 豪宅", value: 2000 }
  ],

  rentPresets: [
    { label: "¥1,500 小城", value: 1500 },
    { label: "¥3,000 省会", value: 3000 },
    { label: "¥6,000 一线", value: 6000 },
    { label: "¥15,000 大平层", value: 15000 },
    { label: "¥30,000 顶配", value: 30000 }
  ],

  childCostPresets: [
    { label: "45万 基础公立", value: 45 },
    { label: "68万 全国均值", value: 68 },
    { label: "120万 一线均值", value: 120 },
    { label: "200万 双语精英", value: 200 },
    { label: "400万 海外藤校", value: 400 }
  ],

  medicalPresets: [
    { label: "0万 不单列", value: 0 },
    { label: "30万 基础兜底", value: 30 },
    { label: "80万 稳健储备", value: 80 },
    { label: "300万 私立顶配", value: 300 },
    { label: "1,000万 千万长寿", value: 1000 }
  ],

  savingsPresets: [
    { label: "20万 刚起步", value: 20 },
    { label: "50万 小有积蓄", value: 50 },
    { label: "100万 百万存款", value: 100 },
    { label: "300万 稳健中产", value: 300 },
    { label: "800万 准自由", value: 800 }
  ],

  // =========================================================
  // 4. 7大「躺平实力段位」与「目标野心段位」（用于主看板+段位页+病毒海报）
  // =========================================================
  runwayRanks: [
    {
      level: "Lv.1",
      maxYears: 0.6,
      title: "脆皮打工人 · 闹钟全勤奴隶",
      shortTag: "闹钟奴隶",
      desc: "存款撑不过半年。老板画的饼再硬你也得含泪咽下去，建议今晚早点睡，明天还要打卡。"
    },
    {
      level: "Lv.2",
      maxYears: 2.0,
      title: "带薪喘气选手 · 裸辞体验卡持有者",
      shortTag: "裸辞体验卡",
      desc: "拥有随时拍桌子走人的底气，但最多只能在家里硬气一年半，属于“间歇性硬气、持续性看招聘软件”。"
    },
    {
      level: "Lv.3",
      maxYears: 5.0,
      title: "反内卷先锋 · 鹤岗荣誉防空洞主",
      shortTag: "反卷先锋",
      desc: "只要你的欲望降得足够快，消费主义的镰刀就追不上你的脚后跟。省着点花已经能休完一个大学本科。"
    },
    {
      level: "Lv.4",
      maxYears: 12.0,
      title: "大理数字散仙 · 精神股东预备役",
      shortTag: "洱海散仙",
      desc: "手头粮草充裕，写字楼已经困不住你。随时可以去洱海边或清迈晒五六年太阳，看心情决定要不要复出。"
    },
    {
      level: "Lv.5",
      maxYears: 25.0,
      title: "省会隐形富豪 · 菜市场车厘子掌门",
      shortTag: "隐形富豪",
      desc: "可躺平十几年到二十几年！周一上午十点能穿着睡衣在公园溜达，去超市买酸奶再也不用舔瓶盖。"
    },
    {
      level: "Lv.6",
      maxYears: 999,
      title: "半永久躺平大师 · 全生命周期通关者",
      shortTag: "半永久躺平",
      desc: "连本带息已经够你一路花到预期寿命终点！现在去上班纯粹是为了给社会做慈善、顺便蹭公司空调。"
    },
    {
      level: "Lv.7",
      maxYears: Infinity,
      title: "利息永动机真神 · 资本主义野生股东",
      shortTag: "永续真神",
      desc: "本金一分不动，光靠每月理财利息就完全覆盖开销！建议立即卸载所有闹钟App，你已经正式买断了人生。"
    }
  ],

  targetAmbitionRanks: [
    {
      maxWan: 200,
      title: "清心寡欲 · 苦行僧温饱局",
      roast: "物欲低到令资本家绝望，拼多多看到你都得连夜开会研究怎么赚你五块钱。"
    },
    {
      maxWan: 450,
      title: "人间清醒 · 独善其身舒适局",
      roast: "不买溢价房、不卷天价鸡娃，把每一分钱都花在自己身上，你是懂怎么给自己松绑的。"
    },
    {
      maxWan: 900,
      title: "新中产标配 · 既要又要体面局",
      roast: "有房有娃有医保有生活品质，看似平平无奇，实则把普通人一辈子的主线任务全点满了。"
    },
    {
      maxWan: 2000,
      title: "高配人生 · 一线钞能力精英局",
      roast: "核心城市房产加上精英教育，你勾勒的不是退休计划，你这是准备在家族族谱上单开一页。"
    },
    {
      maxWan: Infinity,
      title: "爽文男女主 · 欲望天花板顶配局",
      roast: "好消息：你的审美已经完全达到了顶级财阀水准；坏消息：连财阀看完你的账单都得先点根烟冷静一下。"
    }
  ],

  // =========================================================
  // 5. 图块化通俗解释词典（3秒看懂，零大段文字）
  // =========================================================
  glossary: {
    strict_freedom: {
      tag: "功能一 · 算目标本金",
      title: "什么叫「财富自由」？",
      headline: "不上班、只花理财利息，本金一辈子不减少，也不怕物价上涨。",
      formulaBlocks: [
        { label: "你的存款本金", val: "480 万" },
        { op: "×" },
        { label: "抗通胀净利息", val: "2.5% / 年" },
        { op: "=" },
        { label: "每年白拿生活费", val: "12 万 (月均1万)", highlight: true }
      ],
      compareCards: [
        { title: "不伤本金", desc: "只花每年产生的利息，480 万本金永远都在" },
        { title: "不怕涨价", desc: "已留出每年 2% 收益自动抵消物价上涨" },
        { title: "随时停工", desc: "被动收入完全覆盖开销，工作变成可选项" }
      ]
    },
    runway_days: {
      tag: "功能二 · 算能躺平多少年",
      title: "「现有存款能躺平多少年」是怎么算的？",
      headline: "假设你今天辞职，把手头的钱边稳健理财边花，算能撑到你几岁。",
      formulaBlocks: [
        { label: "现有存款本金", val: "手头可支配资金" },
        { op: "÷" },
        { label: "每月净消耗", val: "月开销 − 理财月息" },
        { op: "=" },
        { label: "可躺平总年数", val: "精确到年与天", highlight: true }
      ],
      compareCards: [
        { title: "如果利息 ≥ 月花销", desc: "本金永远花不完，直接晋升「Lv.7 利息永动机真神（永久躺平）」" },
        { title: "如果可躺年数 ≥ 剩余寿命", desc: "虽会消耗本金，但足够支撑到你预期寿命终点，实现「全生命周期自由」" }
      ]
    },
    multiplier_480: {
      tag: "核心公式",
      title: "为什么月开销默认乘以 480 倍？",
      headline: "简单记：以后每个月想白拿 1 块钱，现在就要存 480 块钱。",
      formulaBlocks: [
        { label: "稳健理财年收益", val: "4.5%" },
        { op: "−" },
        { label: "每年物价上涨", val: "2.0%" },
        { op: "=" },
        { label: "到手真利息", val: "2.5% / 年", highlight: true }
      ],
      compareCards: [
        { title: "存 144 万", desc: "每月稳拿 ¥3,000 利息（够单人基础温饱）" },
        { title: "存 240 万", desc: "每月稳拿 ¥5,000 利息（够单人舒适生活）" },
        { title: "存 480 万", desc: "每月稳拿 ¥10,000 利息（够品质生活）" }
      ]
    },
    destination_mode: {
      tag: "可选参考",
      title: "「城市参考」有什么用？不选可以吗？",
      headline: "纯属可选参考！选城市只是帮你快速带入当地物价均值，你完全可以跳过并在下方直接改数字。",
      formulaBlocks: [
        { label: "选个参考城市", val: "自动填入当地均值" },
        { op: "→" },
        { label: "第 1~4 步自由微调", val: "按你个人实际改" },
        { op: "→" },
        { label: "算出专属自由线", val: "完全由你做主", highlight: true }
      ],
      compareCards: [
        { title: "可以直接跳过吗？", desc: "完全可以！无论你在哪个城市或老家，后面每一项花销、买房或租房都可以按你自己的真实情况拉动设置" },
        { title: "跨城旅居对比", desc: "如果你想看看去大理、威海、清迈或格鲁吉亚能省多少钱，切换城市即可一键对比" }
      ]
    },
    monthly_expense: {
      tag: "第 1 项",
      title: "「日常开销」包含哪些花销？",
      headline: "每月吃穿用度与休闲娱乐（自有住房的物业水电费也算在这里）。",
      formulaBlocks: [
        { label: "每月日常花销", val: "¥6,000" },
        { op: "÷" },
        { label: "每月 30 天", val: "30" },
        { op: "=" },
        { label: "每天可花预算", val: "¥200 / 天", highlight: true }
      ],
      compareCards: [
        { title: "包含在内", desc: "餐饮买菜、物业水电费、衣物日用、交通通讯、日常旅游" },
        { title: "单独另算", desc: "买房或房租（第2项）、养娃教育与婚嫁（第3项）、大病医疗（第4项）" }
      ]
    },
    housing_mode: {
      tag: "第 2 项",
      title: "买房 vs 长期租房，是怎么算的？",
      headline: "买房是一次性计入房价；租房是按「从现在住到预期寿命还要租多少个月」计算！",
      formulaBlocks: [
        { label: "每月房租", val: "¥3,000" },
        { op: "×" },
        { label: "还要租住月数", val: "余生年数 × 12个月" },
        { op: "=" },
        { label: "余生租房总预算", val: "住多久算多久", highlight: true }
      ],
      compareCards: [
        { title: "自有住房（+0万）", desc: "已有无贷住房或住老家，日常物业水电已含在第1项开销中" },
        { title: "计划买房（直接加总价）", desc: "一次性计入购房款，买完后不再产生月租支出" },
        { title: "长期租房（按实际租住月数）", desc: "根据你在第5步设定的「当前年龄→预期寿命」剩余月数计算，也可切换边理财边付租折现" }
      ]
    },
    child_cost: {
      tag: "第 3 项",
      title: "养娃成本算到18岁还是大学毕业？含买房彩礼嫁妆吗？",
      headline: "可选「至18岁成人」或「至22岁大学毕业」，并可自由选配「男孩买房/彩礼、女孩嫁妆」延展项。",
      formulaBlocks: [
        { label: "0-18岁成人均值", val: "约 53.8 万" },
        { op: "+" },
        { label: "18-22岁大学四年", val: "约 14.2 万" },
        { op: "+" },
        { label: "婚嫁/买房/彩礼/嫁妆", val: "可选 (可设为0)", highlight: true }
      ],
      compareCards: [
        { title: "教育口径自由切换", desc: "《中国生育成本报告》全国0-17岁均值53.8万，加大学本科四年共约68万，可在面板一键切换" },
        { title: "可选延展：买房/彩礼/嫁妆支持", desc: "无论是给男孩准备婚房首付/全款与彩礼，还是给女孩准备嫁妆/陪嫁，均可按当地城市标准一键带入或设为 0" }
      ]
    },
    medical_reserve: {
      tag: "第 4 项",
      title: "有医保，为什么还要单留「医疗储备」？",
      headline: "医保管基础看病，这笔钱管「进口药、好病房、晚年请护工」。",
      formulaBlocks: [
        { label: "国家基础医保", val: "报销常规住院" },
        { op: "+" },
        { label: "独立医疗安全垫", val: "20~120 万" },
        { op: "=" },
        { label: "大病不伤生活费", val: "安心兜底", highlight: true }
      ],
      compareCards: [
        { title: "独立安全垫", desc: "平时放在国债/稳健账户里增值，防止突发大病掏空生活费本金" },
        { title: "参考标准", desc: "全国人均一生自费医疗约 20 万；城市家庭建议预留 40万~120万元" }
      ]
    },
    life_span: {
      tag: "第 5 项 · 年龄与预期寿命",
      title: "设定「当前年龄与预期寿命」有什么用？",
      headline: "帮你算清：1. 现有存款能躺到几岁；2. 如果不留遗产能少攒多少钱。",
      formulaBlocks: [
        { label: "预期寿命 85岁", val: "85 岁" },
        { op: "−" },
        { label: "当前年龄 30岁", val: "30 岁" },
        { op: "=" },
        { label: "剩余人生跨度", val: "55 年 (356倍)", highlight: true }
      ],
      compareCards: [
        { title: "算你能躺到几岁", desc: "比如你30岁，存款能躺12年，意味着可以一路潇洒休息到42岁" },
        { title: "算「花光清零」能省多少", desc: "如果不要求本金永流传，而是到预期寿命刚好花光，目标本金可立减25%~40%" }
      ]
    },
    die_with_zero: {
      tag: "第 6 项 · 计算标准",
      title: "「480倍永续」和「活到预期寿命清零」怎么选？",
      headline: "看你想不想在百年之后，把几百万本金原封不动留给后代。",
      formulaBlocks: [
        { label: "480倍 · 本金永续", val: "只花利息，本金全留" },
        { op: "vs" },
        { label: "寿命清零模式", val: "连本带息到寿终花完", highlight: true }
      ],
      compareCards: [
        { title: "480倍 · 永续模式", desc: "活到 120 岁本金也一分不少，适合有资产传承需求的人" },
        { title: "预期寿命清零模式", desc: "根据你在第5项设定的当前年龄与预期寿命，连本带息刚好花完，大幅降低门槛" }
      ]
    },
    hurun_benchmark: {
      tag: "段位参考",
      title: "为什么胡润财富自由门槛动辄几千万？",
      headline: "商业榜单算的是「顶配豪宅 + 多孩留学」，而普通人可以自定义生活。",
      formulaBlocks: [
        { label: "统计局温饱自由", val: "144 万" },
        { op: "→" },
        { label: "省会舒适自由", val: "280~680 万" },
        { op: "→" },
        { label: "胡润一线门槛", val: "1,900 万", highlight: true }
      ],
      compareCards: [
        { title: "胡润标准（600万~1900万）", desc: "默认包含一线120平以上房产、2辆车、全家海外度假与国际教育" },
        { title: "个人真实自由线", desc: "只要你的被动收益能覆盖自己的真实欲望，几百万同样能提前自由" }
      ]
    }
  },

  // =========================================================
  // 6. 官方权威报告与原始统计表库（2025–2026最新公报口径）
  // =========================================================
  authoritativeReports: [
    {
      id: "nbs_consumption",
      institution: "中华人民共和国国家统计局 & 各省市统计局",
      reportTitle: "《2025年国民经济和社会发展统计公报》（2026年2月发布）及住户收支调查",
      docCode: "国统字〔2026〕最新年度统计公报",
      year: "2025–2026 最新官方数据",
      coreMetrics: [
        { label: "全国居民人均可支配收入 / 消费", val: "收入 ¥41,314/年 · 消费 ¥2,352/月 (城镇 ¥2,880/月)" },
        { label: "上海 / 北京 / 深圳城镇人均月消费", val: "¥4,780 / ¥4,420 / ¥4,210 / 月" },
        { label: "成都 / 长沙 / 威海城镇人均月消费", val: "¥3,260 / ¥3,180 / ¥2,620 / 月" }
      ],
      summary: "国家统计局最新公报基于全国16万户城乡居民家庭全年逐日记账数据。消费支出由八大类构成：食品烟酒(29.8%)、居住水电物业(24.4%)、交通通信(13.6%)、教育文化娱乐(10.8%)、医疗保健(9.2%)、衣着(5.4%)、生活用品及服务(5.3%)、其他(1.5%)。",
      tableHeaders: ["支出类别（国家统计局八大项口径）", "全国城镇人均月支", "一线城市(京沪深)参考", "省会/新一线参考", "占总消费比重"],
      tableRows: [
        ["1. 食品烟酒（买菜、日常餐饮、水果饮品）", "¥858 / 月", "¥1,390 / 月", "¥980 / 月", "29.8%"],
        ["2. 居住相关（物业管理费、水电燃气、取暖维修）", "¥703 / 月", "¥1,150 / 月", "¥760 / 月", "24.4%"],
        ["3. 交通通信（地铁公交、网费话费、日常出行）", "¥392 / 月", "¥630 / 月", "¥440 / 月", "13.6%"],
        ["4. 教育文化娱乐（休闲旅游、运动健身、影音书刊）", "¥311 / 月", "¥570 / 月", "¥370 / 月", "10.8%"],
        ["5. 日常医疗保健（门诊购药、基础体检保健）", "¥265 / 月", "¥420 / 月", "¥300 / 月", "9.2%"],
        ["6. 衣着与生活日用及其他服务", "¥351 / 月", "¥580 / 月", "¥380 / 月", "12.2%"],
        ["合计（统计局人均基础线 vs 舒适独居推荐线）", "¥2,880 / 月", "¥4,740~¥7,500 / 月", "¥3,230~¥5,000 / 月", "100.0%"]
      ],
      officialUrl: "https://www.stats.gov.cn/sj/zxfb/"
    },
    {
      id: "ssf_returns",
      institution: "全国社会保障基金理事会 & 人力资源和社会保障部",
      reportTitle: "《全国社会保障基金年度报告》《全国企业年金基金业务数据摘要》",
      docCode: "社保基金长周期审计公报",
      year: "2000–2025 长周期实证",
      coreMetrics: [
        { label: "全国社保基金成立以来年均投资收益率", val: "7.36% ~ 7.40% / 年" },
        { label: "全国企业年金长周期年均投资收益率", val: "6.15% / 年" },
        { label: "个人稳健组合扣除通胀(2%)后安全提取率", val: "2.50% / 年 (对应月开支 × 480倍)" }
      ],
      summary: "为什么财富自由本金默认用「月开销 × 480倍」？因为长期稳健理财组合（国债+红利低波+固收+全球指数）名义年化约 4.5%，扣除 2.0% 长期温和通胀后，每年可动用的实际净收益率为 2.5%。12个月 ÷ 2.5% = 480倍。",
      tableHeaders: ["资产配置/参考基准", "名义年化收益率", "扣除长期通胀(2.0%)", "对应生息倍数(12÷净收益)", "风险与适用人群"],
      tableRows: [
        ["全国社保基金长周期均值 (2000–2025)", "7.38%", "5.38%", "223 倍", "国家级长线跨周期配置基准"],
        ["全国企业年金长周期均值 (2007–2025)", "6.15%", "4.15%", "289 倍", "机构养老金稳健配置基准"],
        ["4% 法则 (Trinity Study 美股60/40组合)", "6.00%~7.00%", "4.00%", "300 倍", "支撑30年退休周期，波动较高"],
        ["本工具默认：国内个人稳健组合 (国债+红利+存款)", "4.50%", "2.50%", "480 倍", "只花净利息、本金永不缩水"],
        ["极度保守：纯国债/大额存单组合", "2.50%~3.00%", "1.00%~1.50%", "800 ~ 1200 倍", "零波动偏好，需极高本金"]
      ],
      officialUrl: "http://www.ssf.gov.cn/"
    },
    {
      id: "yuwa_child",
      institution: "育娲人口研究智库 (YuWa Population Research)",
      reportTitle: "《中国生育成本报告（2025最新修订版）》分省市0-17岁及大学抚养成本核算",
      docCode: "人口与家庭经济学专题研究报告",
      year: "2025–2026 最新全国31省市数据",
      coreMetrics: [
        { label: "全国 0–17 岁抚养一个孩子平均成本", val: "53.8 万元 (培养至本科毕业约 68 万元)" },
        { label: "上海 / 北京 0–17 岁平均抚养成本", val: "101.0 万 ~ 108.0 万元 (含大学约 135 万+)" },
        { label: "城镇家庭 vs 三四线小城单孩总投入", val: "城镇均值 66.7 万 / 小城均值 42 万~55 万" }
      ],
      summary: "该报告基于国家统计局住户调查数据进行分年龄段、分省市测算，涵盖孕期分娩、奶粉尿布、日常饮食衣着、医疗、公办教育、课外素质辅导及大学四年学费生活费。",
      tableHeaders: ["成长阶段", "基础公立路线", "一二线城市品质路线", "国际学校+海外留学路线", "主要支出构成"],
      tableRows: [
        ["0–2岁（婴幼儿期）", "4.5 万", "9.0 万", "15.0 万", "分娩月子、奶粉辅食、疫苗早教、育儿嫂"],
        ["3–5岁（幼儿园3年）", "4.5 万", "12.0 万", "30.0 万", "普惠/民办双语幼儿园保教费、启蒙兴趣班"],
        ["6–14岁（小学+初中9年）", "16.0 万", "42.0 万", "110.0 万", "日常吃穿、素质学科拓展、国内外游学"],
        ["15–17岁（高中3年）", "8.0 万", "22.0 万", "65.0 万", "高中学杂费、住宿营养、国际课程/备考"],
        ["18–22岁（大学本科4年）", "12.0 万", "35.0 万", "180.0 万", "大学学费、住宿费、月均生活费或海外留学"],
        ["单孩 0–22岁累计总计", "45.0 万元", "120.0 万元", "400.0 万元", "可在计算器第3项自由滑动或输入"]
      ],
      officialUrl: "https://www.stats.gov.cn/"
    },
    {
      id: "nhc_medical",
      institution: "国家卫生健康委员会 & 国家医疗保障局",
      reportTitle: "《2025全国医疗保障事业发展统计公报》《中国卫生健康统计年鉴》",
      docCode: "医保发〔2025〕统计公报",
      year: "2025–2026 最新统计公报",
      coreMetrics: [
        { label: "全国人均一生累计医疗卫生总支出", val: "约 20.0 万 ~ 28.0 万元" },
        { label: "重大疾病院外特药、ICU与长期护工自费缺口", val: "30.0 万 ~ 120.0 万元" },
        { label: "60岁以后医疗支出占一生医疗总花费比例", val: "超过 70%" }
      ],
      summary: "基本医保可报销政策内住院费用的 60%~85%，但靶向原研药、质子重离子治疗、三甲特需病房及失能老人长期护工费（月均 ¥5,000~¥8,000）需个人自付。单列医疗安全垫可确保大病不冲击日常生活费本金。",
      tableHeaders: ["医疗储备档位", "建议预留金额", "保障覆盖范围", "适用家庭画像"],
      tableRows: [
        ["基础医保兜底档", "20 万元", "常规住院医保自付部分 + 基础慢病门诊用药", "年轻独居、已配齐百万医疗险人群"],
        ["城市稳健储备档", "50 万元", "覆盖一次重大疾病院外特药 + 3年康复休养期", "一二线城市单人或双人家庭推荐基准"],
        ["家庭充裕护航档", "120 万元", "覆盖夫妻双方重疾特需医疗 + 晚年5~8年专业护工", "有老人或计划高品质养老的中产家庭"],
        ["私立与海外医疗顶配", "300 万元", "三甲国际部/私立医院直付 + 海外重症就医储备", "高净值家庭独立医疗基金"]
      ],
      officialUrl: "http://www.nhc.gov.cn/guihuaxxs/s3586s/new_list.shtml"
    },
    {
      id: "global_macro",
      institution: "海外各国官方统计局 & Numbeo 2025–2026 全球旅居物价库",
      reportTitle: "格鲁吉亚/塞尔维亚/东南亚免签地 · 日本总务省 · 欧盟Eurostat · 美国BLS",
      docCode: "Global Cost of Living & Nomad Benchmark 2025–2026",
      year: "2025–2026 全球跨国对比基准",
      coreMetrics: [
        { label: "格鲁吉亚 / 塞尔维亚（免签欧洲与高加索）", val: "月支 ¥4,500~¥5,200 · 购房 68万~110万" },
        { label: "越南岘港 / 老挝 / 清迈（东南亚慢城）", val: "月支 ¥2,900~¥4,200 · 海景或泳池公寓 ¥1,100~¥1,800/月" },
        { label: "日本冲绳 / 大阪 / 希腊雅典 / 墨西哥梅里达", val: "月支 ¥5,500~¥8,200 · 兼具公共医疗与宜人气候" }
      ],
      summary: "跨国地理套利是缩短财富自由时间的核心杠杆：在一线城市或高薪地区积累本金，前往国内宜居小城（大理/威海）或东南亚、高加索、地中海低成本国家旅居，所需总本金可降低 50%~75%。",
      tableHeaders: ["代表国家/城市", "旅居/签证玩法亮点", "单人舒适月开销(RMB)", "两居室购房基准", "一居室长租基准"],
      tableRows: [
        ["越南 · 岘港/芽庄", "海景公寓极白菜、咖啡海鲜自由", "¥3,200 / 月", "65 万元", "¥1,400 / 月"],
        ["泰国 · 清迈", "DTV 5年数字游民签、国际医院完善", "¥4,200 / 月", "75 万元", "¥1,800 / 月"],
        ["格鲁吉亚 · 第比利斯/巴统", "对中国免签、个体户1%超低税率", "¥4,500 / 月", "68 万元", "¥2,200 / 月"],
        ["塞尔维亚 · 贝尔格莱德", "对中国免签、欧洲多瑙河慢生活", "¥5,200 / 月", "110 万元", "¥2,600 / 月"],
        ["墨西哥 · 梅里达", "北美后花园、RT临时绿卡门槛友好", "¥5,500 / 月", "115 万元", "¥2,800 / 月"],
        ["日本 · 冲绳/福冈/大阪", "国民医保高额疗养费封顶、治安极佳", "¥6,200~¥7,200 / 月", "135~180 万元", "¥2,600~¥3,400 / 月"],
        ["希腊 · 雅典 / 葡萄牙 · 里斯本", "欧洲黄金居留/D7被动收入签", "¥8,200~¥11,000 / 月", "185~230 万元", "¥4,200~¥5,800 / 月"]
      ],
      officialUrl: "https://www.numbeo.com/cost-of-living/"
    }
  ],

  benchmarks: [
    { amountWan: 143.5, label: "全国城镇温饱自由线", tag: "统计局人均基准" },
    { amountWan: 280.0, label: "新一线单身舒适自由线", tag: "成都/长沙独居基准" },
    { amountWan: 480.0, label: "月花万元单人自由线", tag: "480 × 1万元" },
    { amountWan: 600.0, label: "三线城市财富自由门槛", tag: "胡润财富报告" },
    { amountWan: 1200.0, label: "二线城市财富自由门槛", tag: "胡润财富报告" },
    { amountWan: 1900.0, label: "一线城市财富自由门槛", tag: "胡润财富报告" }
  ]
};
