// Primary example-word readings for recognition-table cards. The values were
// checked as whole words so polyphonic characters follow the word context.
const GROUP_PINYIN = {
  '箩筐': 'luó kuāng', '杭州': 'háng zhōu', '半亩': 'bàn mǔ', '吩咐': 'fēn fù', '榨油': 'zhà yóu',
  '石榴': 'shí liú', '熟悉': 'shú xī', '雏鸟': 'chú niǎo', '哎哟': 'āi yō', '喀嚓': 'kā cā',
  '嘀嗒': 'dí dā', '抚摸': 'fǔ mō', '陪伴': 'péi bàn', '眼睑': 'yǎn jiǎn', '一泻千里': 'yī xiè qiān lǐ',
  '侵略': 'qīn lüè', '碉堡': 'diāo bǎo', '任姓': 'rén xìng', '山丘': 'shān qiū', '搁置': 'gē zhì',
  '拐弯': 'guǎi wān', '岔道': 'chà dào', '和氏璧': 'hé shì bì', '大臣': 'dà chén', '皇冠': 'huáng guān',
  '冠军': 'guàn jūn', '勉强': 'miǎn qiǎng', '允诺': 'yǔn nuò', '罪证': 'zuì zhèng', '廉洁': 'lián jié',
  '抵御': 'dǐ yù', '辞退': 'cí tuì', '擅自': 'shàn zì', '击缶': 'jī fǒu', '拒绝': 'jù jué',
  '爱卿': 'ài qīng', '削弱': 'xuē ruò', '鸵鸟': 'tuó niǎo', '鹰隼': 'yīng sǔn', '浩瀚': 'hào hàn',
  '长啸': 'cháng xiào', '曼妙': 'màn miào', '敦厚': 'dūn hòu', '弥漫': 'mí màn', '玛瑙': 'mǎ nǎo',
  '剖开': 'pōu kāi', '裸露': 'luǒ lù', '呛水': 'qiāng shuǐ', '游艇': 'yóu tǐng', '秩序': 'zhì xù',
  '嘈杂': 'cáo zá', '祸害': 'huò hài', '殴打': 'ōu dǎ', '岗位': 'gǎng wèi', '主宰': 'zhǔ zǎi',
  '派遣': 'pài qiǎn', '酬谢': 'chóu xiè', '飞禽走兽': 'fēi qín zǒu shòu', '倒塌': 'dào tā', '嫂子': 'sǎo zi',
  '诚恳': 'chéng kěn', '筛选': 'shāi xuǎn', '咧嘴': 'liě zuǐ', '好歹': 'hǎo dǎi', '稀罕': 'xī han',
  '惯例': 'guàn lì', '纱布': 'shā bù', '穿梭': 'chuān suō', '监视': 'jiān shì', '监狱': 'jiān yù',
  '酿酒': 'niàng jiǔ', '瞌睡': 'kē shuì', '丢三落四': 'diū sān là sì', '勤俭': 'qín jiǎn', '依偎': 'yī wēi',
  '珊瑚': 'shān hú', '礁石': 'jiāo shí', '执拗': 'zhí niù', '乃翁': 'nǎi wēng', '官邸': 'guān dǐ',
  '熏陶': 'xūn táo', '己亥': 'jǐ hài', '龚姓': 'gōng xìng', '有恃无恐': 'yǒu shì wú kǒng', '潜力': 'qián lì',
  '深渊': 'shēn yuān', '震惶': 'zhèn huáng', '胎儿': 'tāi ér', '履行': 'lǚ xíng', '边疆': 'biān jiāng',
  '估计': 'gū jì', '玲珑': 'líng lóng', '挑剔': 'tiāo tī', '波澜': 'bō lán', '瑶池': 'yáo chí',
  '灰烬': 'huī jìn', '蓄须': 'xù xū', '剃头': 'tì tóu', '租借': 'zū jiè', '纠正': 'jiū zhèng',
  '需要': 'xū yào', '斩首': 'zhǎn shǒu', '烫伤': 'tàng shāng', '妄想': 'wàng xiǎng', '繁殖': 'fán zhí',
  '煤炭': 'méi tàn', '治疗': 'zhì liáo', '埃及': 'āi jí', '狭窄': 'xiá zhǎi', '甬道': 'yǒng dào',
  '黏土': 'nián tǔ', '长篇': 'cháng piān', '气魄': 'qì pò', '怂恿': 'sǒng yǒng', '压抑': 'yā yì',
  '颓废': 'tuí fèi', '缝纫': 'féng rèn', '噪声': 'zào shēng', '疲惫': 'pí bèi', '衣兜': 'yī dōu',
  '机械': 'jī xiè', '权利': 'quán lì', '蚕茧': 'cán jiǎn', '客栈': 'kè zhàn', '冤枉': 'yuān wang',
  '跷腿': 'qiāo tuǐ', '偏僻': 'piān pì', '启迪': 'qǐ dí', '撩拨': 'liáo bō', '嫁妆': 'jià zhuang',
  '缴费': 'jiǎo fèi', '锡纸': 'xī zhǐ', '嘲笑': 'cháo xiào', '鲁莽': 'lǔ mǎng', '帐篷': 'zhàng peng',
  '涟漪': 'lián yī', '原谅': 'yuán liàng', '铠甲': 'kǎi jiǎ', '肋骨': 'lèi gǔ', '奔赴': 'bēn fù',
  '星辰': 'xīng chén', '凯旋': 'kǎi xuán', '姥姥': 'lǎo lao', '泥淖': 'ní nào', '高尚': 'gāo shàng',
  '遗憾': 'yí hàn', '父慈子孝': 'fù cí zǐ xiào', '比喻': 'bǐ yù', '心浮气躁': 'xīn fú qì zào', '如泣如诉': 'rú qì rú sù',
  '一张一弛': 'yī zhāng yī chí', '不卑不亢': 'bù bēi bù kàng', '诗词歌赋': 'shī cí gē fù', '暝色': 'míng sè', '浣衣': 'huàn yī',
  '痊愈': 'quán yù', '酥油': 'sū yóu', '凛冽': 'lǐn liè', '咯咯': 'gē gē', '吱声': 'zhī shēng',
  '纸屑': 'zhǐ xiè', '瑞雪': 'ruì xuě', '谚语': 'yàn yǔ', '馒头': 'mán tou', '白鹭': 'bái lù',
  '蓑衣': 'suō yī', '镶嵌': 'xiāng qiàn', '镜匣': 'jìng xiá', '嗜好': 'shì hào', '清澄': 'qīng chéng',
  '湘菜': 'xiāng cài', '粤菜': 'yuè cài', '蜀绣': 'shǔ xiù', '沪剧': 'hù jù', '滇剧': 'diān jù',
  '赣江': 'gàn jiāng', '闽江': 'mǐn jiāng', '陕北': 'shǎn běi', '窑洞': 'yáo dòng', '皖南': 'wǎn nán',
  '羞耻': 'xiū chǐ', '默而识之': 'mò ér zhì zhī', '吾辈': 'wú bèi', '相提并论': 'xiāng tí bìng lùn', '足矣': 'zú yǐ',
  '宴会': 'yàn huì', '述说': 'shù shuō', '传记': 'zhuàn jì', '煞费苦心': 'shā fèi kǔ xīn', '日寇': 'rì kòu',
  '贾府': 'jiǎ fǔ', '书刊': 'shū kān', '烦琐': 'fán suǒ', '榜样': 'bǎng yàng', '栩栩如生': 'xǔ xǔ rú shēng',
  '呻吟': 'shēn yín', '某人': 'mǒu rén', '伴侣': 'bàn lǚ', '娱乐': 'yú lè', '一趟': 'yí tàng',
};

export function recognitionGroupPinyinFor(word, char, charPinyin) {
  if (GROUP_PINYIN[word]) return GROUP_PINYIN[word];
  if (word === char) return charPinyin;
  return charPinyin;
}

export { GROUP_PINYIN as RECOGNITION_GROUP_PINYIN };
