/* Source-backed history and clearly separated creative memory scenes. */
export const research = {
  verified: true,
  note: '来源说明：Tetris 与 Ravensburger 为官方来源；Breakout 来自 Museum of the Game；其余三项为二手百科，未独立复核原始史料。此处不推断中国玩家的普及比例或统一流行年代。游戏均为原创代码与绘图，不是任何历史作品的官方版本。',
  entries: {
    snake: {
      era: '1976 · 玩法前身',
      scene: '借来家里的按键手机，拇指追着那条越吃越长的小蛇。',
      fact: '贪吃蛇类游戏的历史通常追溯至 Gremlin 于 1976 年推出的街机《Blockade》。后来熟悉的手机贪吃蛇，不是这一玩法的起点。这里重现的是吃食物、身体增长与避开碰撞的经典单人机制。',
      source: 'Wikipedia · Snake（游戏类型，二手资料）',
      url: 'https://en.wikipedia.org/wiki/Snake_(video_game_genre)'
    },
    blocks: {
      era: '1984 · 游戏诞生',
      scene: '掌上游戏机的屏幕里，长条终于来了，却刚好放歪一格。',
      fact: 'Tetris 官方网站记载，这款游戏创作于 1984 年。不断落下的几何方块、填满一行再消除，形成了辨识度很高的玩法。本作以原创绘图和简化规则重新实现，不是官方发行版本。',
      source: 'Tetris 官方网站 · Created in 1984',
      url: 'https://tetris.com/'
    },
    mines: {
      era: '1992 · Windows 3.1',
      scene: '电脑课上盯着一圈数字，鼠标悬在那块不敢点的方格上。',
      fact: '微软扫雷于 1992 年随 Windows 3.1 纳入标准安装。这是该版本的系统发行节点，并不表示所有扫雷玩法都在这一年被发明。本作保留数字推理与插旗机制，并为手机加入显式模式切换。',
      source: 'Wikipedia · Microsoft Minesweeper（二手资料）',
      url: 'https://en.wikipedia.org/wiki/Microsoft_Minesweeper'
    },
    breakout: {
      era: '1976 · 街机玩法',
      scene: '只剩角落最后一块砖，挡板左右追球，手心越来越紧张。',
      fact: 'Atari 的街机《Breakout》发行于 1976 年，核心机制是移动挡板反弹小球、击碎砖块。这里用原创的球场与砖块画面保留这一玩法，并增加适合手机的拖动控制。',
      source: 'Museum of the Game · Breakout',
      url: 'https://www.arcade-museum.com/Videogame/breakout'
    },
    mole: {
      era: '1975 · 实体游乐机',
      scene: '商场游乐区里攥住软锤，左边刚敲下，右边又冒出一只。',
      fact: '日本 TOGO 于 1975 年推出《Mogura Taiji》打地鼠机，需与后来美国市场上的 Whac-A-Mole 版本区分。本作把实体软锤的反应挑战改为触屏点击，采用原创地鼠形象与 30 秒计时规则。',
      source: 'Wikipedia · Whac-A-Mole（二手资料）',
      url: 'https://en.wikipedia.org/wiki/Whac-A-Mole'
    },
    memory: {
      era: '1959 · 纸牌记忆',
      scene: '同桌刚翻过的图案明明记得，再轮到自己，却又认错了位置。',
      fact: 'Ravensburger 官方记载，William H. Hurter 的 memory 记忆配对游戏于 1959 年首次上市。这是一个具体产品的历史，不意味着所有翻牌配对玩法都起源于它。本作把磁带、弹珠与纸飞机等物件变成原创配对卡片。',
      source: 'Ravensburger 官方 · memory 历史',
      url: 'https://www.ravensburger.de/de-DE/produkte/spiele/memory'
    }
  }
};
