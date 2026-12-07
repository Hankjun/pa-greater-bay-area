const gowld = 'https://www.gowldart.com/zh/art-portfolio-class';
const londonArts = 'https://www.londonarts.edu.hk/en/london-arts-portfolio-academy/';
const guildhall = 'https://www.gsmd.ac.uk/overseas-auditions';
const hongKong = [
  {
    key: 'london-arts-portfolio-academy', name: 'London Arts Portfolio Academy', kind: '机构', focus: '艺术',
    city: '香港', location: '官网列明九龍深水埗教學地點。', status: '官网核对',
    summary: '艺术设计预科、暑期作品集课程与一对一辅导。官网介绍以创作项目推进作品集，并披露导师履历。',
    title: '艺术设计课程与升学服务', source: londonArts, url: londonArts,
    evidence: '官网提供课程咨询入口。课程页面的录取陈述来自机构自身，小红书账号与互动数据待核对。'
  },
  {
    key: 'gowld-art-centre', name: 'Gowld Art Centre', kind: '机构', focus: '艺术',
    city: '香港', location: '官网列明香港鰂魚涌教學地點。', status: '官网核对',
    summary: '面向 12 至 18 岁学生的艺术作品集课程，支持英美港艺术大学申请，公开学生作品、课程安排及导师介绍。',
    title: '艺术作品集课程介绍', source: gowld, url: gowld,
    evidence: '课程页可查看时间、课包与预约入口。小红书账号与互动数据待核对。',
    relation: 'kaisha-woo'
  },
  {
    key: 'kaisha-woo', name: 'Kaisha Woo', kind: '个人老师', focus: '艺术',
    city: '香港', location: 'Gowld Art Centre 官网介绍她在香港从事艺术与教育。', status: '官网核对',
    summary: 'Gowld Art Centre 作品集课程导师。课程页收录公开导师简介与个人作品入口。',
    title: 'Gowld Art Centre 作品集导师介绍', source: gowld, url: gowld,
    evidence: '可从机构课程页查看导师资料和课程安排。个人小红书号、独立接课情况和互动数据待核对。',
    relation: 'gowld-art-centre'
  },
  {
    key: 'sway-music-studio', name: 'S’way Music Studio', kind: '工作室', focus: '音乐',
    city: '香港', location: 'Guildhall 官方试镜公告列明香港尖沙咀地址。', status: '院校公告核对',
    summary: '香港音乐试镜场地。Guildhall School of Music & Drama 将其列为 2027 入学季的香港现场试镜点。',
    title: 'Guildhall 海外音乐试镜公告', source: guildhall, url: guildhall,
    evidence: '公告确认 2026 年 11 月的场地用途。工作室目前的录制、辅导服务和小红书账号待核对。'
  }
];
