// Simplified Chinese card text. The user's own writing stays exactly as entered.
export const chinese = {
  birthday: {
    title: '生日快乐',
    wishes: ['愿你新的一岁，有人陪你笑，有梦陪你闯。', '愿你日日有惊喜，岁岁皆欢喜。', '今天的蛋糕留给你，最好的祝福也留给你！']
  },
  anniversary: {
    title: '纪念日快乐',
    wishes: ['愿我们一起走过更多个春夏秋冬。', '和你在一起，平凡的日子也闪闪发光。']
  },
  congrats: {
    title: '恭喜你',
    wishes: ['你付出的每一份努力，今天都开花了。真为你高兴！', '愿你一路有光，奔赴下一场精彩。']
  },
  wedding: {
    title: '新婚快乐',
    wishes: ['愿你们相知相守，白头偕老。', '祝你们往后的每一天，都像今天一样甜蜜。']
  },
  thanks: {
    title: '谢谢你',
    wishes: ['谢谢你在我最需要的时候陪在我身边。', '有你真好。你的心意，我一直记在心里。']
  },
  graduation: {
    title: '毕业快乐',
    wishes: ['愿你带着热爱出发，去看更大的世界。', '那些挑灯夜读的日子，终于有了回报。为你骄傲！']
  },
  newyear: {
    title: '新年快乐',
    wishes: ['愿你新的一年，平安喜乐，万事顺遂。', '祝你和家人新年快乐，身体健康，阖家幸福！']
  },
  love: {
    title: '我爱你',
    wishes: ['生活里的小事，我都想第一个讲给你听。', '想和你一起，把平凡的日子过成喜欢的样子。']
  }
}

// Allow extra room for full-width glyphs when deciding whether to open a note.
export function textWidth(text) {
  return text.replace(/[\p{Script=Han}\u3000-\u303f\uff01-\uff60]/gu, 'xx').length
}
