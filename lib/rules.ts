import type { Locale } from "@/lib/site-i18n";

type Section =
  | { kind: "list"; title: string; intro: string; blocks: { title: string; body: string | null }[] }
  | { kind: "prose"; title: string; paragraphs: string[] };
type Group = { title: string; intro: string | null; sections: Record<string, Section> };
type Rules = { title: string; trading: Group; community: Group; closingNote: string };

// Restored from the final bundled translations. See docs/rules.md for source and review boundaries.
export const rules: Record<Locale, Rules> = {
  en: {
    title: "PopOut Rules",
    trading: {
      title: "Trading rules",
      intro: null,
      sections: {
        legalRestricted: {
          kind: "list",
          title: "Things the law restricts",
          intro:
            "Some things cannot be traded legally, or need an age check or a licence that a neighbourhood marketplace cannot carry out.",
          blocks: [
            {
              title: "Alcohol and tobacco",
              body: "Any alcoholic drink, cigarettes, vapes and e-cigarettes, and anything else that needs an ID check to buy.",
            },
            {
              title: "Prescription medicines and medical devices",
              body: "Anything a doctor has to prescribe, and specialist medical equipment such as prescription glasses and hearing aids.",
            },
            {
              title: "Weapons and dangerous goods",
              body: "Firearms, ammunition, tactical knives, fireworks, flammable liquids and toxic chemicals.",
            },
            {
              title: "Fakes and pirated copies",
              body: "Replica designer goods, pirated software, bootleg films and music, and unauthorised copies of anything.",
            },
          ],
        },
        healthRisk: {
          kind: "list",
          title: "Things that put someone's health at risk",
          intro: "Neighbours are buying these to use at home, often for their children.",
          blocks: [
            {
              title: "Opened or perishable food",
              body: "Food that has been opened, food past its use-by date, and anything needing careful temperature control to stay safe.",
            },
            {
              title: "Recalled products",
              body: "Anything subject to an Australian product recall, such as faulty electronics or a recalled pram. Product Safety Australia lists current recalls if you are unsure.",
            },
          ],
        },
        neighbourToNeighbour: {
          kind: "list",
          title: "Keeping this a neighbour-to-neighbour market",
          intro:
            "PopOut Market is people selling their own things to people nearby. These rules protect that.",
          blocks: [
            {
              title: "Businesses posing as individuals",
              body: "Traders and businesses presenting themselves as private sellers clearing out their own belongings.",
            },
            {
              title: "Items you do not own yet",
              body: "Listings whose photos show the item still on a shop's shelves, racks or sales floor. If you have not bought it, you cannot sell it here.",
            },
            {
              title: "Postage-only listings",
              body: "Selling here means meeting a neighbour. A listing that only ever offers to post the item is not a local trade.",
            },
            {
              title: "Financial items",
              body: "Tickets, game accounts, cryptocurrency, shares and cash.",
            },
            {
              title: "The same item listed twice",
              body: "One listing per item. If the same thing is up more than once at the same time, the extra copies come down and one stays up. Listing it again after the first one sold or expired is fine, and so are separate items that happen to be the same model.",
            },
          ],
        },
        animalsPlants: {
          kind: "list",
          title: "Animals, plants and wildlife",
          intro:
            "To prevent illegal trade, ecological harm, and the ethical problems that come with treating a living thing as stock.",
          blocks: [
            {
              title: "Live animals",
              body: "Dogs, cats, exotic pets and livestock. Rehoming an animal is tightly regulated and does not belong on a marketplace.",
            },
            {
              title: "Restricted plants and seeds",
              body: "Declared weeds, invasive plants and their seeds if moving them is prohibited at the pickup location or destination.",
            },
          ],
        },
        governmentProperty: {
          kind: "list",
          title: "Government and public property",
          intro: "These are either stolen goods or tools for pretending to be someone official.",
          blocks: [
            {
              title: "Official uniforms and badges",
              body: "Police, military, Australia Post and airline crew uniforms and insignia.",
            },
            {
              title: "Government ID and documents",
              body: "Passports, driver licences, birth certificates and vehicle number plates.",
            },
            {
              title: "Travel and concession cards",
              body: "Active myki cards used on public transport in Victoria, toll tags such as e-TAG, and government concession or benefit cards.",
            },
          ],
        },
        digitalGoods: {
          kind: "list",
          title: "Digital goods and virtual property",
          intro:
            "These cannot be checked when you meet, which makes them the easiest thing on the app to be scammed with.",
          blocks: [
            {
              title: "Streaming and subscription logins",
              body: "Shared Netflix, Spotify or software accounts and their passwords.",
            },
            {
              title: "In-game items and currency",
              body: "Skins, characters and in-game gold. Trading these usually breaks the game's own rules.",
            },
            {
              title: "Digital codes and keys",
              body: "Unused game keys, Windows activation codes, and gift card codes. This covers gift cards traded between members. The gift cards you buy with your coins from PopOut Market's own rewards shop are a different thing and are unaffected.",
            },
          ],
        },
      },
    },
    community: {
      title: "Community rules",
      intro:
        "Community is where neighbours ask questions and share what is happening where they live. Buying and selling belongs in the Marketplace.\n\nThese rules are about how you treat people, and they apply everywhere in PopOut Market. Not only in Community. Safety, privacy, and being who you say you are hold the same in a listing, in a chat, and in the feed. The rules above cover what you may sell; these cover how you behave while you do it.\n\nEverything below comes from one idea: these are your actual neighbours. On most apps, the person you argue with lives on the other side of the world. Here, they might live on your street. Post accordingly.",
      sections: {
        safety: {
          kind: "list",
          title: "Safety",
          intro: "Treat people like neighbours.",
          blocks: [
            {
              title: "No hateful conduct",
              body: "No harassment, threats, or contempt. No attacking someone for their race, nationality, visa status, religion, gender, sexuality, disability, or the way they speak. Disagreement is fine. Hate is not.",
            },
            {
              title: "Nothing illegal",
              body: "Do not offer, ask for, or arrange anything against Australian law.",
            },
            {
              title: "Nothing harmful",
              body: "No sexual content. Nothing involving minors. Nothing violent. Nothing that encourages self-harm.",
            },
          ],
        },
        privacy: {
          kind: "list",
          title: "Privacy",
          intro:
            "Your post shows your suburb. That is a small area. Think about what a stranger could work out about you before you post.",
          blocks: [
            {
              title: "Do not expose other people",
              body: "Never share anyone's address, phone number, workplace, or photo without their permission. Do not post private conversations.",
            },
            {
              title: "Name businesses, not individuals",
              body: "If you had a bad experience, describe what happened, not who the person is.",
            },
            {
              title: "Stay out of other people's accounts",
              body: "Never use someone else's password, phone, or unlocked device to open their PopOut account or change anything in it.",
            },
          ],
        },
        authenticity: {
          kind: "list",
          title: "Authenticity",
          intro: "Be who you say you are.",
          blocks: [
            {
              title: "One person, one account",
              body: null,
            },
            {
              title: "Do not deceive people",
              body: "No scams, no upfront payments, no fake jobs or rooms.",
            },
            {
              title: "Do not present yourself as a professional you are not",
              body: "Especially about visas, law, money, or health.",
            },
            {
              title: "Do not use the feed as a channel",
              body: "No advertising, no spam, no repeat posts. No phone numbers, chat IDs, or QR codes inside photos.",
            },
          ],
        },
        howWeApply: {
          kind: "prose",
          title: "How we apply this",
          paragraphs: [
            "These rules are short on purpose. They describe the spirit of a problem, not every version of it. We use judgment, and we explain our reasoning when we act.",
            "We review the original post or comment in the language it was written in. We consider the context, who was targeted, the risk of harm and any previous incidents. We don’t assume you meant to break a rule.",
            "We will not remove a post just because it is negative, blunt, an opinion you disagree with, or written in a language you do not read.",
          ],
        },
        whatHappens: {
          kind: "prose",
          title: "What happens",
          paragraphs: [
            "If a post or comment breaks the rules, we can hide it. We tell the author why we restricted their post. Repeated violations may lead to further restrictions.",
            "We can hide content immediately without warning in serious cases such as scams, threats, sharing intimate images or putting a child at risk.",
            "If we restrict your Community post, you can appeal once for that restriction from the post itself. If we accept your appeal, we restore the post. If we decline it, the restriction stays in place.",
          ],
        },
        reporting: {
          kind: "prose",
          title: "Reporting",
          paragraphs: [
            "Use the report button on any post, comment, or profile. If someone is in immediate danger, call 000 first.",
          ],
        },
      },
    },
    closingNote:
      "Published in every language PopOut supports. If the versions differ, the English version applies.",
  },
  "zh-Hans": {
    title: "PopOut 规则",
    trading: {
      title: "交易规则",
      intro: null,
      sections: {
        legalRestricted: {
          kind: "list",
          title: "法律限制的物品",
          intro:
            "有些东西在法律上不能交易，或者需要年龄核验、需要相应资质，而这些是社区二手市场无法完成的。",
          blocks: [
            {
              title: "酒类和烟草",
              body: "任何酒精饮料、香烟、电子烟和雾化设备，以及其他任何购买时需要核验身份证件的商品。",
            },
            {
              title: "处方药和医疗器械",
              body: "任何需要医生开处方的药品，以及验光配镜、助听器等专业医疗设备。",
            },
            {
              title: "武器和危险品",
              body: "枪支、弹药、战术刀具、烟花爆竹、易燃液体和有毒化学品。",
            },
            {
              title: "仿冒品和盗版",
              body: "仿冒名牌商品、盗版软件、盗版影视和音乐，以及任何未经授权的复制品。",
            },
          ],
        },
        healthRisk: {
          kind: "list",
          title: "可能危害他人健康的物品",
          intro: "邻居买回去是要在家里用的，很多时候是给孩子用的。",
          blocks: [
            {
              title: "开封或易变质的食品",
              body: "已经开封的食品、过了保质期的食品，以及任何需要严格控温才能保证安全的东西。",
            },
            {
              title: "被召回的商品",
              body: "任何被澳大利亚官方召回的商品，比如有缺陷的电器或被召回的婴儿车。如果不确定，可以在 Product Safety Australia 查询当前的召回清单。",
            },
          ],
        },
        neighbourToNeighbour: {
          kind: "list",
          title: "让这里保持邻里之间的交易",
          intro: "PopOut Market 是让大家把自己的东西卖给附近的邻居。以下规则就是为了守住这一点。",
          blocks: [
            {
              title: "商家伪装成个人",
              body: "商贩和商家把自己包装成清理自家闲置物品的个人卖家。",
            },
            {
              title: "还不属于你的物品",
              body: "照片里商品还摆在店铺货架、衣架或卖场上的帖子。还没买下来，就不能在这里卖。",
            },
            {
              title: "只邮寄的帖子",
              body: "在这里卖东西，意味着和邻居见面。只提供邮寄的帖子，不算本地交易。",
            },
            {
              title: "金融类物品",
              body: "门票、游戏账号、加密货币、股票和现金。",
            },
            {
              title: "同一件物品重复发布",
              body: "一件物品一条信息。如果同一件物品同时发布了多条，多余的会被下架，保留一条。先前那条已售出或已过期后再次发布没有问题；同款但确实是不同的物品，也可以分别发布。",
            },
          ],
        },
        animalsPlants: {
          kind: "list",
          title: "动物、植物和野生物种",
          intro: "为了防止非法交易和生态破坏，也因为把活的生命当成货品本身就存在伦理问题。",
          blocks: [
            {
              title: "活体动物",
              body: "狗、猫、异宠和家畜。动物的转让和领养受到严格监管，不适合放在二手市场上。",
            },
            {
              title: "受管制的植物和种子",
              body: "在取货地或目的地禁止转移的法定有害杂草、入侵植物及其种子。",
            },
          ],
        },
        governmentProperty: {
          kind: "list",
          title: "政府和公共财物",
          intro: "这些要么本身就是赃物，要么是用来冒充公职人员的工具。",
          blocks: [
            {
              title: "官方制服和徽章",
              body: "警察、军队、Australia Post 和航空公司机组的制服与标识。",
            },
            {
              title: "政府证件和文件",
              body: "护照、驾照、出生证明和车牌。",
            },
            {
              title: "交通卡和优惠卡",
              body: "仍可使用的维多利亚州公共交通卡 myki、e-TAG 等电子收费标签，以及政府发放的优惠卡或福利卡。",
            },
          ],
        },
        digitalGoods: {
          kind: "list",
          title: "数字商品和虚拟财产",
          intro: "这些东西见面时没办法当场验证，所以是这个应用里最容易被骗的一类。",
          blocks: [
            {
              title: "流媒体和订阅账号",
              body: "共享的 Netflix、Spotify 或各类软件账号及其密码。",
            },
            {
              title: "游戏道具和游戏币",
              body: "皮肤、游戏角色和游戏金币。交易这些通常也违反游戏本身的规则。",
            },
            {
              title: "数字兑换码和激活码",
              body: "未使用的游戏激活码、Windows 激活码，以及礼品卡兑换码。这里说的是会员之间私下交易礼品卡。你用金币在 PopOut Market 自家奖励商城兑换的礼品卡是另一回事，不受这条规则影响。",
            },
          ],
        },
      },
    },
    community: {
      title: "社区规则",
      intro:
        "社区是邻居们提问、分享身边事的地方。买卖请发到二手市场。\n\n这些规则关乎你怎么对待别人，它们适用于 PopOut Market 的每一个角落，不只是社区。安全、隐私，以及做真实的自己，在商品帖里、在聊天里、在动态里都一样成立。上面的规则管的是你可以卖什么，这里的规则管的是你在这个过程中怎么待人。\n\n下面的所有内容都出自同一个想法：这些是你真实的邻居。在大多数应用上，和你争执的人住在地球的另一边。在这里，他可能就住在你家那条街上。发帖前先想一想。",
      sections: {
        safety: {
          kind: "list",
          title: "安全",
          intro: "把这里的人当成邻居。",
          blocks: [
            {
              title: "不得有仇恨言行",
              body: "不得骚扰、威胁或羞辱他人。不得因为种族、国籍、签证身份、宗教、性别、性取向、身心障碍或说话的口音而攻击别人。有不同意见没问题，仇恨不行。",
            },
            {
              title: "不得做违法的事",
              body: "不得提供、索取或安排任何违反澳大利亚法律的事情。",
            },
            {
              title: "不得发布有害内容",
              body: "不得发布色情内容。不得涉及未成年人。不得包含暴力。不得鼓励自我伤害。",
            },
          ],
        },
        privacy: {
          kind: "list",
          title: "隐私",
          intro:
            "你的帖子会显示你所在的社区（Suburb），那是很小的一片范围。发帖前想一想，陌生人能从中推断出你的哪些信息。",
          blocks: [
            {
              title: "不要暴露别人的信息",
              body: "未经本人同意，绝不要公开任何人的住址、电话、工作单位或照片。不要公开私下的聊天内容。",
            },
            {
              title: "可以点名商家，不要点名个人",
              body: "如果你有过不愉快的经历，请描述发生了什么，而不是这个人是谁。",
            },
            {
              title: "不要动别人的账号",
              body: "绝不要用别人的密码、手机或已解锁的设备去登录他的 PopOut 账号，或者修改里面的任何内容。",
            },
          ],
        },
        authenticity: {
          kind: "list",
          title: "真实",
          intro: "做你所说的那个人。",
          blocks: [
            {
              title: "一人一个账号",
              body: null,
            },
            {
              title: "不要欺骗别人",
              body: "不得诈骗，不得索要预付款，不得发布虚假招聘或虚假房源。",
            },
            {
              title: "不要把自己说成并不具备的专业身份",
              body: "尤其是在签证、法律、金钱和健康方面。",
            },
            {
              title: "不要把动态当成推广渠道",
              body: "不得发广告，不得刷屏，不得重复发帖。照片里不得出现电话号码、聊天账号或二维码。",
            },
          ],
        },
        howWeApply: {
          kind: "prose",
          title: "我们如何执行这些规则",
          paragraphs: [
            "这些规则写得很短，是有意为之。它们描述的是一类问题的本质，而不是它的每一种形态。我们会作出判断，并在处理时说明理由。",
            "我们会用帖子或评论的原文进行审核，考虑上下文、针对的对象、可能造成的伤害以及是否曾发生类似情况。我们不会假定你有意违规。",
            "我们不会仅仅因为一条帖子是负面的、说话直接、观点你不认同，或者用了你看不懂的语言，就把它删掉。",
          ],
        },
        whatHappens: {
          kind: "prose",
          title: "违规之后会怎样",
          paragraphs: [
            "我们可以隐藏违规的帖子或评论。限制帖子时，我们会告知作者原因。多次违规可能导致进一步限制。",
            "遇到诈骗、威胁、传播私密影像或危及儿童安全等严重情况时，我们可以不经预警立即隐藏相关内容。",
            "如果你的社区帖子受到限制，你可以在该帖中针对这次限制申诉一次。申诉通过后，帖子会恢复。申诉被驳回，限制将维持。",
          ],
        },
        reporting: {
          kind: "prose",
          title: "举报",
          paragraphs: [
            "在任何帖子、评论或个人主页上都可以使用举报按钮。如果有人正处于紧急危险中，请先拨打 000。",
          ],
        },
      },
    },
    closingNote: "本规则以 PopOut 支持的所有语言发布。若各语言版本之间有出入，以英文版本为准。",
  },
  "zh-Hant": {
    title: "PopOut 規則",
    trading: {
      title: "交易規範",
      intro: null,
      sections: {
        legalRestricted: {
          kind: "list",
          title: "法律限制的物品",
          intro:
            "有些東西無法合法交易，或是需要查驗年齡、需要執照才能買賣，而這些都不是社區二手市集有辦法代為執行的。",
          blocks: [
            {
              title: "菸與酒",
              body: "任何酒精飲料、香菸、電子煙與加熱菸，以及其他購買時需要查驗身分證件的物品。",
            },
            {
              title: "處方藥與醫療器材",
              body: "任何需要醫師開立處方的藥品，以及度數眼鏡、助聽器這類專業醫療器材。",
            },
            {
              title: "武器與危險物品",
              body: "槍械、彈藥、戰術刀具、煙火爆竹、易燃液體與有毒化學物質。",
            },
            {
              title: "仿冒品與盜版",
              body: "名牌仿冒品、盜版軟體、盜版影片與音樂，以及任何未經授權的複製品。",
            },
          ],
        },
        healthRisk: {
          kind: "list",
          title: "可能危害健康的物品",
          intro: "鄰居買回去是要在家裡使用的，很多時候還是給孩子用。",
          blocks: [
            {
              title: "已開封或容易腐壞的食品",
              body: "已經開封的食品、超過有效期限的食品，以及任何需要嚴格溫控才能保持安全的東西。",
            },
            {
              title: "被召回的商品",
              body: "任何被列入澳洲商品召回名單的東西，例如有瑕疵的電子產品或被召回的嬰兒推車。如果不確定，可以到 Product Safety Australia 查詢目前的召回清單。",
            },
          ],
        },
        neighbourToNeighbour: {
          kind: "list",
          title: "讓這裡維持鄰居對鄰居的市集",
          intro: "PopOut Market 是大家把自己的東西賣給附近的人。以下規範就是為了守住這件事。",
          blocks: [
            {
              title: "商家假扮個人賣家",
              body: "業者或商家把自己包裝成在整理自家物品的個人賣家。",
            },
            {
              title: "還不屬於你的東西",
              body: "照片裡的商品還放在店家的貨架、衣架或賣場上。還沒買下來，就不能拿到這裡賣。",
            },
            {
              title: "只能寄送的刊登",
              body: "在這裡賣東西，代表你要和鄰居見面。從頭到尾只提供寄送的刊登，不算在地交易。",
            },
            {
              title: "金融相關物品",
              body: "票券、遊戲帳號、加密貨幣、股票與現金。",
            },
            {
              title: "同一件物品重複刊登",
              body: "一件物品一則刊登。如果同一件物品同時刊登多則，多餘的會被下架，保留一則。先前那則已售出或已過期後再次刊登沒有問題；同款但確實是不同的物品，也可以分別刊登。",
            },
          ],
        },
        animalsPlants: {
          kind: "list",
          title: "動物、植物與野生生物",
          intro: "為了避免非法交易與生態危害，也為了避開把生命當成貨品所帶來的倫理問題。",
          blocks: [
            {
              title: "活體動物",
              body: "狗、貓、特殊寵物與家畜。動物的送養有嚴格的法規管理，不適合放在二手市集上進行。",
            },
            {
              title: "受管制的植物與種子",
              body: "在取貨地或目的地禁止移動的法定有害雜草、入侵植物及其種子。",
            },
          ],
        },
        governmentProperty: {
          kind: "list",
          title: "政府與公共財產",
          intro: "這些東西不是贓物，就是拿來假冒公務身分的工具。",
          blocks: [
            {
              title: "公務制服與識別標誌",
              body: "警察、軍方、Australia Post 與航空公司機組人員的制服與識別標誌。",
            },
            {
              title: "政府證件與文件",
              body: "護照、駕照、出生證明與車牌。",
            },
            {
              title: "交通卡與優待卡",
              body: "仍可使用的維多利亞州大眾運輸卡 myki、e-TAG 等電子收費標籤，以及政府核發的優待卡或補助卡。",
            },
          ],
        },
        digitalGoods: {
          kind: "list",
          title: "數位商品與虛擬財產",
          intro: "這些東西見面時沒辦法當場查驗，是這個 App 上最容易被詐騙的項目。",
          blocks: [
            {
              title: "串流與訂閱帳號",
              body: "共用的 Netflix、Spotify 或軟體帳號及其密碼。",
            },
            {
              title: "遊戲內道具與虛擬貨幣",
              body: "造型外觀、角色與遊戲金幣。買賣這些通常也違反遊戲本身的規定。",
            },
            {
              title: "數位序號與金鑰",
              body: "未使用的遊戲序號、Windows 啟用金鑰，以及禮品卡序號。這裡指的是會員之間互相買賣的禮品卡。你用金幣在 PopOut Market 自家獎勵商店換到的禮品卡是另一回事，不受這條規範影響。",
            },
          ],
        },
      },
    },
    community: {
      title: "社區規範",
      intro:
        "社區是鄰居們提問、分享住家周邊大小事的地方。買賣則屬於市集那一邊。\n\n這些規範談的是你怎麼對待別人，而且適用於 PopOut Market 的每個角落，不是只有社區。安全、隱私，以及做個表裡如一的人，在刊登、聊天和動態裡都是同一套標準。上面的規範講的是你可以賣什麼，這裡講的是你在買賣過程中怎麼待人。\n\n以下所有內容都出自同一個想法：這些是你真正的鄰居。在大多數 App 上，跟你吵架的人住在地球的另一端；在這裡，他可能就住在你家那條街上。發文前請想想這件事。",
      sections: {
        safety: {
          kind: "list",
          title: "安全",
          intro: "把別人當成鄰居看待。",
          blocks: [
            {
              title: "不散布仇恨言行",
              body: "不騷擾、不威脅、不輕蔑他人。不因為種族、國籍、簽證身分、宗教、性別、性傾向、身心障礙或說話方式而攻擊任何人。意見不同沒關係，仇恨不行。",
            },
            {
              title: "不做違法的事",
              body: "不提供、不索求，也不安排任何違反澳洲法律的事。",
            },
            {
              title: "不張貼有害內容",
              body: "不得有情色內容。不得涉及未成年人。不得有暴力內容。不得鼓勵自我傷害。",
            },
          ],
        },
        privacy: {
          kind: "list",
          title: "隱私",
          intro:
            "你的貼文會顯示你的社區（Suburb），那是一個很小的範圍。發文前先想一想，陌生人可能從中推敲出你的哪些事。",
          blocks: [
            {
              title: "不要暴露別人的資訊",
              body: "未經對方同意，絕對不要分享任何人的住址、電話、工作地點或照片，也不要公開私人對話。",
            },
            {
              title: "可以點名商家，不要點名個人",
              body: "如果你有不好的經驗，請描述發生了什麼事，而不是那個人是誰。",
            },
            {
              title: "不要動別人的帳號",
              body: "絕對不要用別人的密碼、手機或未上鎖的裝置登入他的 PopOut 帳號，或更改裡面的任何設定。",
            },
          ],
        },
        authenticity: {
          kind: "list",
          title: "真實身分",
          intro: "做你所說的那個人。",
          blocks: [
            {
              title: "一人一個帳號",
              body: null,
            },
            {
              title: "不要欺騙別人",
              body: "不做詐騙、不要求預先付款、不張貼假工作或假租屋資訊。",
            },
            {
              title: "不要冒充你並不是的專業人士",
              body: "尤其是簽證、法律、金錢或健康方面。",
            },
            {
              title: "不要把動態當成宣傳管道",
              body: "不打廣告、不洗版、不重複發文。照片裡也不要放電話號碼、通訊軟體 ID 或 QR code。",
            },
          ],
        },
        howWeApply: {
          kind: "prose",
          title: "我們怎麼執行這些規範",
          paragraphs: [
            "這些規範刻意寫得很短。它們描述的是一個問題的精神，而不是它的每一種變形。我們會依情況判斷，並且在採取行動時說明我們的理由。",
            "我們會依貼文或留言的原文審查，考量前後文、針對的對象、可能造成的傷害，以及過去是否發生過類似情況。我們不會認定你是故意違規。",
            "我們不會只因為一則貼文語氣負面、講話直接、意見和你不同，或是用你看不懂的語言寫成，就把它移除。",
          ],
        },
        whatHappens: {
          kind: "prose",
          title: "違規後會怎麼樣",
          paragraphs: [
            "我們可以隱藏違規的貼文或留言。限制貼文時，我們會告知作者原因。多次違規可能導致進一步限制。",
            "遇到詐騙、威脅、散布私密影像或危及兒童安全等嚴重情況時，我們可以不經預警立即隱藏相關內容。",
            "如果你的社群貼文受到限制，你可以在該貼文中針對這次限制申訴一次。申訴通過後，貼文會恢復。若申訴遭駁回，限制將維持。",
          ],
        },
        reporting: {
          kind: "prose",
          title: "檢舉",
          paragraphs: [
            "任何貼文、留言或個人檔案上都有檢舉按鈕，可以直接使用。如果有人正處於立即的危險中，請先撥打 000。",
          ],
        },
      },
    },
    closingNote: "本規範以 PopOut 支援的所有語言發布。若各語言版本有出入，以英文版為準。",
  },
  ko: {
    title: "팝아웃 규칙",
    trading: {
      title: "거래 규칙",
      intro: null,
      sections: {
        legalRestricted: {
          kind: "list",
          title: "법으로 제한된 물건",
          intro:
            "법적으로 거래할 수 없거나, 나이 확인 또는 면허가 필요해서 동네 마켓에서는 확인할 수 없는 물건들이 있습니다.",
          blocks: [
            {
              title: "주류와 담배",
              body: "모든 주류, 담배, 전자담배와 액상, 그리고 구매할 때 신분 확인이 필요한 모든 물건.",
            },
            {
              title: "처방 의약품과 의료기기",
              body: "의사의 처방이 필요한 모든 약, 그리고 도수 있는 안경이나 보청기 같은 전문 의료기기.",
            },
            {
              title: "무기와 위험물",
              body: "총기, 탄약, 전술용 칼, 폭죽, 인화성 액체, 유독성 화학물질.",
            },
            {
              title: "가짜 상품과 불법 복제품",
              body: "명품 모조품, 불법 복제 소프트웨어, 불법 복제 영화와 음원, 그 밖에 허가 없이 복제한 모든 것.",
            },
          ],
        },
        healthRisk: {
          kind: "list",
          title: "건강에 위험이 될 수 있는 물건",
          intro: "이웃들은 이런 물건을 집에서, 종종 아이들을 위해 쓰려고 삽니다.",
          blocks: [
            {
              title: "개봉했거나 상하기 쉬운 식품",
              body: "이미 개봉한 식품, 소비기한이 지난 식품, 그리고 안전을 위해 온도 관리가 꼭 필요한 모든 식품.",
            },
            {
              title: "리콜된 제품",
              body: "결함이 있는 전자제품이나 리콜된 유모차처럼 호주에서 리콜 대상이 된 모든 제품. 확실하지 않다면 Product Safety Australia에서 현재 리콜 목록을 확인할 수 있습니다.",
            },
          ],
        },
        neighbourToNeighbour: {
          kind: "list",
          title: "이웃과 이웃이 만나는 마켓 지키기",
          intro:
            "PopOut Market은 이웃이 자기 물건을 가까이 사는 사람에게 파는 곳입니다. 이 규칙은 그런 분위기를 지키기 위한 것입니다.",
          blocks: [
            {
              title: "개인인 척하는 사업자",
              body: "자기 물건을 정리하는 개인 판매자인 것처럼 보이게 하는 상인이나 사업자.",
            },
            {
              title: "아직 내 것이 아닌 물건",
              body: "사진 속 물건이 아직 가게 진열대나 매장에 있는 게시글. 아직 사지 않은 물건은 여기서 팔 수 없습니다.",
            },
            {
              title: "택배 거래만 하는 게시글",
              body: "여기서 판다는 건 이웃을 직접 만난다는 뜻입니다. 택배로만 보내겠다는 게시글은 동네 거래가 아닙니다.",
            },
            {
              title: "금융성 물품",
              body: "티켓, 게임 계정, 가상화폐, 주식, 현금.",
            },
            {
              title: "같은 물건을 여러 번 올린 글",
              body: "물건 하나당 글 하나입니다. 같은 물건이 동시에 여러 번 올라와 있으면 나머지는 내려가고 하나만 남습니다. 먼저 올린 글이 팔리거나 기간이 지난 뒤에 다시 올리는 것은 괜찮고, 같은 모델이라도 서로 다른 물건이라면 각각 올려도 됩니다.",
            },
          ],
        },
        animalsPlants: {
          kind: "list",
          title: "동물, 식물, 야생생물",
          intro:
            "불법 거래와 생태계 피해를 막고, 살아 있는 생명을 물건처럼 다룰 때 생기는 윤리적 문제를 피하기 위해서입니다.",
          blocks: [
            {
              title: "살아 있는 동물",
              body: "개, 고양이, 특수 반려동물, 가축. 동물 입양은 엄격하게 관리되는 일이라 마켓에서 다룰 수 없습니다.",
            },
            {
              title: "반입이 제한된 식물과 씨앗",
              body: "거래 장소나 도착지에서 이동이 금지된 유해 잡초와 침입 식물, 그 씨앗.",
            },
          ],
        },
        governmentProperty: {
          kind: "list",
          title: "정부 및 공공 물품",
          intro: "장물이거나, 공적인 신분을 사칭하는 데 쓰일 수 있는 물건들입니다.",
          blocks: [
            {
              title: "공무 제복과 배지",
              body: "경찰, 군, Australia Post, 항공사 승무원의 제복과 표장.",
            },
            {
              title: "정부 발급 신분증과 서류",
              body: "여권, 운전면허증, 출생증명서, 차량 번호판.",
            },
            {
              title: "교통카드와 할인카드",
              body: "빅토리아주의 대중교통 카드인 myki 중 사용 가능한 카드, e-TAG 같은 통행료 태그, 정부가 발급한 할인·복지 카드.",
            },
          ],
        },
        digitalGoods: {
          kind: "list",
          title: "디지털 상품과 가상 자산",
          intro: "만나서 확인할 수 없기 때문에, 앱에서 사기를 당하기 가장 쉬운 물건입니다.",
          blocks: [
            {
              title: "스트리밍 및 구독 계정",
              body: "Netflix, Spotify, 소프트웨어 계정 공유와 그 비밀번호.",
            },
            {
              title: "게임 아이템과 재화",
              body: "스킨, 캐릭터, 게임 머니. 이런 거래는 대개 해당 게임의 자체 규칙을 어기는 일입니다.",
            },
            {
              title: "디지털 코드와 키",
              body: "사용하지 않은 게임 키, Windows 정품 인증 코드, 기프트카드 코드. 이 규칙은 회원끼리 주고받는 기프트카드에 적용됩니다. PopOut Market의 리워드 상점에서 코인으로 구매하는 기프트카드는 별개이며, 이 규칙과 상관없이 그대로 이용할 수 있습니다.",
            },
          ],
        },
      },
    },
    community: {
      title: "커뮤니티 규칙",
      intro:
        "커뮤니티는 이웃들이 서로 궁금한 걸 묻고 동네 소식을 나누는 곳입니다. 사고파는 이야기는 마켓에서 해주세요.\n\n이 규칙은 사람을 어떻게 대하는지에 대한 것이고, 커뮤니티뿐 아니라 PopOut Market 어디에서나 적용됩니다. 안전, 사생활, 그리고 말한 그대로의 사람이 되는 것은 게시글에서든 채팅에서든 피드에서든 똑같이 지켜야 합니다. 위의 규칙이 무엇을 팔 수 있는지에 대한 것이라면, 아래 규칙은 그 과정에서 어떻게 행동할지에 대한 것입니다.\n\n아래 내용은 모두 한 가지 생각에서 나왔습니다. 여기 있는 사람들은 진짜 내 이웃이라는 것입니다. 대부분의 앱에서는 다투게 된 상대가 지구 반대편에 삽니다. 하지만 여기서는 같은 골목에 살고 있을 수도 있습니다. 그 점을 생각하며 글을 써주세요.",
      sections: {
        safety: {
          kind: "list",
          title: "안전",
          intro: "이웃을 대하듯 대해주세요.",
          blocks: [
            {
              title: "혐오 표현 금지",
              body: "괴롭힘, 협박, 멸시는 안 됩니다. 인종, 국적, 비자 상태, 종교, 성별, 성적 지향, 장애, 말투를 두고 공격하지 말아주세요. 의견이 다른 건 괜찮습니다. 혐오는 안 됩니다.",
            },
            {
              title: "불법적인 일 금지",
              body: "호주 법에 어긋나는 일을 제안하거나, 요청하거나, 주선하지 말아주세요.",
            },
            {
              title: "해로운 내용 금지",
              body: "성적인 내용은 안 됩니다. 미성년자가 관련된 내용도 안 됩니다. 폭력적인 내용, 자해를 부추기는 내용도 안 됩니다.",
            },
          ],
        },
        privacy: {
          kind: "list",
          title: "사생활",
          intro:
            "작성한 글에는 동네가 함께 표시됩니다. 생각보다 좁은 범위입니다. 모르는 사람이 나에 대해 무엇까지 알아낼 수 있을지 한 번 생각하고 올려주세요.",
          blocks: [
            {
              title: "다른 사람의 정보를 노출하지 마세요",
              body: "누구의 주소, 전화번호, 직장, 사진도 본인 동의 없이 공유하면 안 됩니다. 사적인 대화 내용도 올리지 말아주세요.",
            },
            {
              title: "개인이 아니라 업체를 이야기해주세요",
              body: "안 좋은 일을 겪었다면 그 사람이 누구인지가 아니라 무슨 일이 있었는지를 적어주세요.",
            },
            {
              title: "다른 사람의 계정에 손대지 마세요",
              body: "다른 사람의 비밀번호, 휴대폰, 잠금이 풀린 기기를 이용해 그 사람의 PopOut 계정에 들어가거나 무언가를 바꾸면 안 됩니다.",
            },
          ],
        },
        authenticity: {
          kind: "list",
          title: "진실함",
          intro: "말한 그대로의 사람이 되어주세요.",
          blocks: [
            {
              title: "한 사람당 하나의 계정",
              body: null,
            },
            {
              title: "남을 속이지 마세요",
              body: "사기, 선입금 요구, 가짜 구인이나 가짜 방 광고는 안 됩니다.",
            },
            {
              title: "전문가가 아니면서 전문가인 척하지 마세요",
              body: "특히 비자, 법률, 돈, 건강에 관한 이야기에서 그렇습니다.",
            },
            {
              title: "피드를 홍보 통로로 쓰지 마세요",
              body: "광고, 스팸, 같은 글 반복 게시는 안 됩니다. 사진 안에 전화번호, 메신저 아이디, QR 코드를 넣는 것도 안 됩니다.",
            },
          ],
        },
        howWeApply: {
          kind: "prose",
          title: "규칙을 적용하는 방식",
          paragraphs: [
            "이 규칙은 일부러 짧게 썼습니다. 모든 경우를 나열하기보다 문제의 취지를 담으려 했습니다. 저희는 상황을 살펴 판단하고, 조치를 할 때는 그 이유를 설명합니다.",
            "게시글과 댓글은 작성된 언어의 원문으로 검토합니다. 어떤 상황에서 누구를 대상으로 한 말인지, 피해가 얼마나 클 수 있는지, 비슷한 일이 반복됐는지 살펴봅니다. 일부러 규칙을 어겼다고 단정하지 않습니다.",
            "내용이 부정적이라서, 직설적이라서, 동의하지 않는 의견이라서, 또는 읽지 못하는 언어로 쓰였다는 이유만으로 글을 삭제하지는 않습니다.",
          ],
        },
        whatHappens: {
          kind: "prose",
          title: "규칙을 어기면",
          paragraphs: [
            "규칙을 위반한 게시글이나 댓글은 숨길 수 있습니다. 게시글을 제한하면 작성자에게 이유를 알립니다. 위반이 반복되면 추가로 이용을 제한할 수 있습니다.",
            "사기, 협박, 사적인 성적 이미지 유포, 아동을 위험에 빠뜨리는 행위처럼 피해가 큰 경우에는 사전 경고 없이 즉시 숨길 수 있습니다.",
            "내 커뮤니티 게시글이 제한되면 해당 글에서 제한 건당 한 번 이의를 제기할 수 있습니다. 이의가 받아들여지면 글이 복원되고, 기각되면 제한이 유지됩니다.",
          ],
        },
        reporting: {
          kind: "prose",
          title: "신고하기",
          paragraphs: [
            "게시글, 댓글, 프로필 어디에서나 신고 버튼을 이용할 수 있습니다. 누군가 당장 위험한 상황이라면 먼저 000으로 전화해주세요.",
          ],
        },
      },
    },
    closingNote:
      "PopOut이 지원하는 모든 언어로 제공됩니다. 각 언어판의 내용이 다를 경우에는 영어판이 우선합니다.",
  },
  ja: {
    title: "PopOut のルール",
    trading: {
      title: "取引のルール",
      intro: null,
      sections: {
        legalRestricted: {
          kind: "list",
          title: "法律で制限されているもの",
          intro:
            "法律上そもそも取引できないものや、年齢確認や許認可が必要で、地域のマーケットでは対応できないものがあります。",
          blocks: [
            {
              title: "お酒とたばこ",
              body: "アルコール飲料、紙巻きたばこ、加熱式たばこや電子たばこ、そのほか購入時に身分証の確認が必要なものすべて。",
            },
            {
              title: "処方薬と医療機器",
              body: "医師の処方が必要なもの、および度付きメガネや補聴器などの専門的な医療機器。",
            },
            {
              title: "武器と危険物",
              body: "銃器、弾薬、戦闘用ナイフ、花火、可燃性の液体、有害な化学薬品。",
            },
            {
              title: "偽物と海賊版",
              body: "ブランド品のコピー、違法コピーのソフトウェア、海賊版の映像作品や音楽、そのほかあらゆる無断複製品。",
            },
          ],
        },
        healthRisk: {
          kind: "list",
          title: "健康を危険にさらすもの",
          intro:
            "ご近所の方はこれらを自宅で使うために購入します。お子さんのために買うことも少なくありません。",
          blocks: [
            {
              title: "開封済みの食品や傷みやすい食品",
              body: "開封された食品、消費期限を過ぎた食品、安全のために厳密な温度管理が必要なものすべて。",
            },
            {
              title: "リコール対象の製品",
              body: "オーストラリアでリコールの対象になっているもの。不具合のある電化製品やリコールされたベビーカーなどです。判断に迷うときは Product Safety Australia で現在のリコール情報を確認できます。",
            },
          ],
        },
        neighbourToNeighbour: {
          kind: "list",
          title: "ご近所どうしの市場であり続けるために",
          intro:
            "PopOut Market は、自分の持ち物を近くに住む人に売る場所です。次のルールはそれを守るためのものです。",
          blocks: [
            {
              title: "個人を装う事業者",
              body: "自分の持ち物を整理している個人の出品者のように見せかけている業者や事業者。",
            },
            {
              title: "まだ自分のものではない商品",
              body: "写真に、お店の棚やラック、売り場に並んだままの商品が写っている出品。まだ購入していないものは、ここでは売れません。",
            },
            {
              title: "配送のみの出品",
              body: "ここで売るということは、ご近所の方と会うということです。配送しか選べない出品は、地域の取引とは言えません。",
            },
            {
              title: "金銭にあたるもの",
              body: "チケット、ゲームアカウント、暗号資産、株式、現金。",
            },
            {
              title: "同じ品物の重複出品",
              body: "品物ひとつにつき出品はひとつです。同じ品物が同時に複数出品されている場合は、余分な出品が取り下げられ、ひとつだけ残ります。先の出品が売れたり期限切れになったあとに出し直すのは問題ありません。同じ型でも別々の品物であれば、それぞれ出品できます。",
            },
          ],
        },
        animalsPlants: {
          kind: "list",
          title: "動物、植物、野生生物",
          intro:
            "違法な取引や生態系への影響、そして生き物を商品として扱うことで生じる倫理的な問題を防ぐためです。",
          blocks: [
            {
              title: "生きた動物",
              body: "犬、猫、エキゾチックアニマル、家畜。動物の引き渡しは厳しく規制されており、マーケットで扱うものではありません。",
            },
            {
              title: "規制されている植物と種子",
              body: "受け渡し場所や持ち込み先で移動が禁止されている指定雑草や侵略的外来植物、その種子。",
            },
          ],
        },
        governmentProperty: {
          kind: "list",
          title: "公的機関や公共のもの",
          intro:
            "これらは盗品であるか、公的な立場の人になりすますための道具になってしまうものです。",
          blocks: [
            {
              title: "公的な制服と記章",
              body: "警察、軍、Australia Post、航空会社の乗務員の制服や記章。",
            },
            {
              title: "公的な身分証明書と書類",
              body: "パスポート、運転免許証、出生証明書、車のナンバープレート。",
            },
            {
              title: "交通カードと割引カード",
              body: "ビクトリア州の有効な公共交通カード myki、e-TAG などの通行料金タグ、政府発行の割引カードや給付カード。",
            },
          ],
        },
        digitalGoods: {
          kind: "list",
          title: "デジタル商品とバーチャル資産",
          intro:
            "これらは会ったときに中身を確かめられないため、このアプリでいちばん詐欺に遭いやすいものです。",
          blocks: [
            {
              title: "動画配信やサブスクのログイン情報",
              body: "Netflix や Spotify、ソフトウェアなどの共有アカウントとそのパスワード。",
            },
            {
              title: "ゲーム内アイテムと通貨",
              body: "スキン、キャラクター、ゲーム内通貨。これらの取引は、たいていそのゲーム自体の規約に違反します。",
            },
            {
              title: "デジタルコードとキー",
              body: "未使用のゲームキー、Windows のプロダクトキー、ギフトカードのコード。これはメンバーどうしで取引されるギフトカードが対象です。PopOut Market のリワードショップでコインを使って購入するギフトカードはこれとはまったく別のもので、対象にはなりません。",
            },
          ],
        },
      },
    },
    community: {
      title: "コミュニティのルール",
      intro:
        "コミュニティは、ご近所の方どうしが質問したり、住んでいる地域の出来事を共有したりする場所です。売り買いはマーケットでお願いします。\n\nこのルールは人との接し方についてのもので、PopOut Market のどこにいても当てはまります。コミュニティの中だけの話ではありません。安全であること、プライバシーを守ること、名乗ったとおりの自分でいること。これは出品でも、チャットでも、フィードでも同じです。上のルールが「何を売ってよいか」だとすれば、こちらは「売るときにどうふるまうか」のルールです。\n\n以下のすべては、ひとつの考えから来ています。相手は本当にご近所に住んでいる人だということです。多くのアプリでは、言い争う相手は地球の反対側にいます。ここでは、同じ通りに住んでいるかもしれません。そのつもりで投稿してください。",
      sections: {
        safety: {
          kind: "list",
          title: "安全",
          intro: "相手をご近所の人として扱ってください。",
          blocks: [
            {
              title: "ヘイト行為の禁止",
              body: "嫌がらせ、脅迫、見下すような言動はやめてください。人種、国籍、ビザの状況、宗教、性別、性的指向、障害、話し方を理由に誰かを攻撃しないでください。意見が違うのは問題ありません。憎しみは違います。",
            },
            {
              title: "違法なことの禁止",
              body: "オーストラリアの法律に反することを、持ちかけたり、求めたり、取り決めたりしないでください。",
            },
            {
              title: "有害なものの禁止",
              body: "性的な内容はやめてください。未成年が関わるものもやめてください。暴力的なものも、自傷をうながすものもやめてください。",
            },
          ],
        },
        privacy: {
          kind: "list",
          title: "プライバシー",
          intro:
            "投稿にはあなたの地域 (Suburb) が表示されます。とても狭い範囲です。投稿する前に、知らない人があなたについて何を読み取れるか考えてみてください。",
          blocks: [
            {
              title: "他の人の情報をさらさない",
              body: "誰かの住所、電話番号、勤務先、写真を、本人の許可なく共有しないでください。個人的なやり取りを投稿しないでください。",
            },
            {
              title: "個人ではなく、お店や会社の名前を",
              body: "嫌な思いをしたときは、その人が誰かではなく、何があったかを書いてください。",
            },
            {
              title: "他の人のアカウントに立ち入らない",
              body: "他人のパスワードや電話、ロックの解除された端末を使って、その人の PopOut アカウントを開いたり、中身を変えたりしないでください。",
            },
          ],
        },
        authenticity: {
          kind: "list",
          title: "本人であること",
          intro: "名乗ったとおりの自分でいてください。",
          blocks: [
            {
              title: "一人ひとつのアカウント",
              body: null,
            },
            {
              title: "人をだまさない",
              body: "詐欺、前払いの要求、偽の求人や貸し部屋はやめてください。",
            },
            {
              title: "専門家でないのに専門家のように振る舞わない",
              body: "特にビザ、法律、お金、健康については気をつけてください。",
            },
            {
              title: "フィードを宣伝の場にしない",
              body: "広告、スパム、同じ内容の繰り返し投稿はやめてください。写真の中に電話番号やチャットID、QRコードを入れるのもやめてください。",
            },
          ],
        },
        howWeApply: {
          kind: "prose",
          title: "ルールの運用について",
          paragraphs: [
            "このルールは意図的に短くしています。問題のすべてのパターンではなく、その本質を書いているからです。私たちは状況を見て判断し、対応するときはその理由をお伝えします。",
            "投稿やコメントは書かれた言語の原文で確認します。前後のやり取り、誰に向けたものか、被害の大きさ、同じことが以前にもあったかを考慮します。故意に違反したと決めつけることはありません。",
            "内容が否定的だから、言い方が率直だから、自分と違う意見だから、読めない言語で書かれているから、という理由だけで投稿を削除することはありません。",
          ],
        },
        whatHappens: {
          kind: "prose",
          title: "違反したときの対応",
          paragraphs: [
            "ルールに違反した投稿やコメントは非表示にすることがあります。投稿を制限した場合は投稿者に理由をお知らせします。違反が続くと、さらに利用を制限することがあります。",
            "詐欺、脅迫、私的な性的画像の拡散、子どもを危険にさらす行為など、重大な場合は事前の警告なしに直ちに非表示にすることがあります。",
            "コミュニティの投稿が制限された場合は、その投稿から制限1件につき1回、異議を申し立てられます。申し立てが認められると投稿は復元され、却下されると制限が続きます。",
          ],
        },
        reporting: {
          kind: "prose",
          title: "通報",
          paragraphs: [
            "投稿、コメント、プロフィールにある通報ボタンからお知らせください。誰かに差し迫った危険があるときは、まず 000 に通報してください。",
          ],
        },
      },
    },
    closingNote:
      "PopOut が対応しているすべての言語で公開しています。内容に違いがある場合は、英語版が適用されます。",
  },
  vi: {
    title: "Quy tắc PopOut",
    trading: {
      title: "Quy tắc mua bán",
      intro: null,
      sections: {
        legalRestricted: {
          kind: "list",
          title: "Những thứ pháp luật hạn chế",
          intro:
            "Có những thứ không được phép mua bán hợp pháp, hoặc cần kiểm tra độ tuổi hay giấy phép mà một chợ khu phố không thể thực hiện.",
          blocks: [
            {
              title: "Rượu bia và thuốc lá",
              body: "Mọi loại đồ uống có cồn, thuốc lá, thuốc lá điện tử và vape, cùng bất cứ thứ gì cần xuất trình giấy tờ tuỳ thân mới mua được.",
            },
            {
              title: "Thuốc kê đơn và thiết bị y tế",
              body: "Bất cứ thứ gì phải có bác sĩ kê đơn, và các thiết bị y tế chuyên dụng như kính thuốc hay máy trợ thính.",
            },
            {
              title: "Vũ khí và hàng nguy hiểm",
              body: "Súng, đạn, dao chiến thuật, pháo hoa, chất lỏng dễ cháy và hoá chất độc hại.",
            },
            {
              title: "Hàng giả và bản sao lậu",
              body: "Hàng nhái thương hiệu, phần mềm bẻ khoá, phim và nhạc lậu, cùng mọi bản sao không được phép.",
            },
          ],
        },
        healthRisk: {
          kind: "list",
          title: "Những thứ gây hại cho sức khoẻ người khác",
          intro: "Hàng xóm mua những thứ này để dùng trong nhà, nhiều khi là cho con cái họ.",
          blocks: [
            {
              title: "Thực phẩm đã mở hoặc dễ hỏng",
              body: "Thực phẩm đã mở nắp, thực phẩm quá hạn sử dụng, và những thứ cần bảo quản nhiệt độ cẩn thận mới an toàn.",
            },
            {
              title: "Sản phẩm bị thu hồi",
              body: "Bất cứ thứ gì nằm trong diện thu hồi sản phẩm tại Úc, ví dụ đồ điện tử lỗi hay xe đẩy em bé bị thu hồi. Nếu bạn chưa chắc, Product Safety Australia có danh sách các đợt thu hồi hiện hành.",
            },
          ],
        },
        neighbourToNeighbour: {
          kind: "list",
          title: "Giữ đây là chợ giữa những người hàng xóm",
          intro:
            "PopOut Market là nơi mọi người bán đồ của chính mình cho người ở gần. Những quy tắc này bảo vệ điều đó.",
          blocks: [
            {
              title: "Người kinh doanh giả làm cá nhân",
              body: "Dân buôn và cửa hàng tự nhận là người bán cá nhân đang dọn bớt đồ đạc của mình.",
            },
            {
              title: "Món đồ bạn chưa sở hữu",
              body: "Tin đăng có ảnh chụp món đồ vẫn còn trên kệ, giá treo hay trong khu bán hàng của cửa hiệu. Nếu bạn chưa mua nó, bạn không thể bán nó ở đây.",
            },
            {
              title: "Tin đăng chỉ gửi bưu điện",
              body: "Bán ở đây nghĩa là gặp trực tiếp một người hàng xóm. Tin đăng chỉ nhận gửi hàng qua bưu điện thì không phải là giao dịch trong khu phố.",
            },
            {
              title: "Các món mang tính tài chính",
              body: "Vé, tài khoản game, tiền mã hoá, cổ phiếu và tiền mặt.",
            },
            {
              title: "Cùng một món đăng nhiều lần",
              body: "Mỗi món một tin đăng. Nếu cùng một món được đăng nhiều lần cùng lúc, những tin thừa sẽ bị gỡ và giữ lại một tin. Đăng lại sau khi tin trước đã bán xong hoặc hết hạn là bình thường, và những món riêng biệt dù cùng mẫu vẫn được đăng riêng.",
            },
          ],
        },
        animalsPlants: {
          kind: "list",
          title: "Động vật, thực vật và động vật hoang dã",
          intro:
            "Để ngăn buôn bán trái phép, tránh gây hại cho môi trường, và tránh những vấn đề đạo đức khi coi một sinh vật sống như món hàng.",
          blocks: [
            {
              title: "Động vật sống",
              body: "Chó, mèo, thú cưng ngoại lai và gia súc. Việc tìm chủ mới cho một con vật được quản lý rất chặt chẽ và không thuộc về một chợ mua bán.",
            },
            {
              title: "Cây và hạt giống bị hạn chế",
              body: "Cỏ dại nằm trong danh sách kiểm soát, thực vật xâm lấn và hạt giống bị cấm vận chuyển tại nơi nhận hoặc nơi mang đến.",
            },
          ],
        },
        governmentProperty: {
          kind: "list",
          title: "Tài sản của nhà nước và công cộng",
          intro: "Đây hoặc là đồ ăn cắp, hoặc là công cụ để giả danh người có thẩm quyền.",
          blocks: [
            {
              title: "Đồng phục và phù hiệu chính thức",
              body: "Đồng phục và phù hiệu của cảnh sát, quân đội, Australia Post và tiếp viên hàng không.",
            },
            {
              title: "Giấy tờ tuỳ thân và văn bản của nhà nước",
              body: "Hộ chiếu, bằng lái xe, giấy khai sinh và biển số xe.",
            },
            {
              title: "Thẻ đi lại và thẻ ưu đãi",
              body: "Thẻ giao thông công cộng myki còn hiệu lực ở bang Victoria, thẻ thu phí đường bộ như e-TAG và thẻ ưu đãi hoặc trợ cấp do chính phủ cấp.",
            },
          ],
        },
        digitalGoods: {
          kind: "list",
          title: "Hàng số và tài sản ảo",
          intro:
            "Những thứ này không thể kiểm tra được khi gặp mặt, nên chúng là thứ dễ bị lừa đảo nhất trên ứng dụng.",
          blocks: [
            {
              title: "Tài khoản xem phim và đăng ký dịch vụ",
              body: "Tài khoản dùng chung của Netflix, Spotify hay các phần mềm, cùng mật khẩu của chúng.",
            },
            {
              title: "Vật phẩm và tiền trong game",
              body: "Skin, nhân vật và vàng trong game. Mua bán những thứ này thường vi phạm chính quy định của trò chơi.",
            },
            {
              title: "Mã số và key kỹ thuật số",
              body: "Key game chưa dùng, mã kích hoạt Windows, và mã thẻ quà tặng. Quy định này áp dụng cho thẻ quà tặng được mua bán giữa các thành viên với nhau. Còn thẻ quà tặng bạn đổi bằng xu trong cửa hàng phần thưởng của chính PopOut Market thì là chuyện khác và không bị ảnh hưởng.",
            },
          ],
        },
      },
    },
    community: {
      title: "Quy tắc cộng đồng",
      intro:
        "Cộng đồng là nơi hàng xóm hỏi han nhau và chia sẻ những gì đang diễn ra nơi mình sống. Việc mua bán thì thuộc về mục Chợ.\n\nNhững quy tắc này nói về cách bạn đối xử với người khác, và chúng áp dụng ở mọi nơi trong PopOut Market, không chỉ riêng mục Cộng đồng. An toàn, quyền riêng tư, và việc bạn đúng là người bạn nói mình là ai đều có giá trị như nhau trong một tin đăng, trong một cuộc trò chuyện, và trên bảng tin. Các quy tắc phía trên nói về thứ bạn được bán; những quy tắc này nói về cách bạn cư xử trong lúc đó.\n\nMọi điều dưới đây đều xuất phát từ một ý nghĩ: đây là hàng xóm thật của bạn. Trên hầu hết các ứng dụng khác, người bạn cãi nhau sống ở nửa kia của thế giới. Còn ở đây, họ có thể sống ngay trên con đường nhà bạn. Hãy đăng bài với suy nghĩ đó.",
      sections: {
        safety: {
          kind: "list",
          title: "An toàn",
          intro: "Hãy đối xử với mọi người như hàng xóm của mình.",
          blocks: [
            {
              title: "Không thù ghét",
              body: "Không quấy rối, không đe doạ, không miệt thị. Không công kích ai vì sắc tộc, quốc tịch, tình trạng visa, tôn giáo, giới tính, xu hướng tính dục, khuyết tật hay cách họ nói năng. Bất đồng quan điểm là bình thường. Thù ghét thì không.",
            },
            {
              title: "Không làm điều trái pháp luật",
              body: "Đừng chào mời, đừng nhờ vả, đừng sắp xếp bất cứ điều gì trái với pháp luật Úc.",
            },
            {
              title: "Không gây hại",
              body: "Không có nội dung tình dục. Không có gì liên quan tới trẻ vị thành niên. Không có nội dung bạo lực. Không có gì cổ vũ việc tự làm hại bản thân.",
            },
          ],
        },
        privacy: {
          kind: "list",
          title: "Quyền riêng tư",
          intro:
            "Bài đăng của bạn hiển thị khu vực (Suburb) bạn ở. Đó là một phạm vi khá nhỏ. Hãy nghĩ xem một người lạ có thể suy ra được gì về bạn trước khi bạn đăng.",
          blocks: [
            {
              title: "Đừng làm lộ thông tin người khác",
              body: "Đừng bao giờ chia sẻ địa chỉ, số điện thoại, nơi làm việc hay ảnh của ai đó khi chưa được họ cho phép. Đừng đăng lại các cuộc trò chuyện riêng tư.",
            },
            {
              title: "Nêu tên cửa hàng, đừng nêu tên cá nhân",
              body: "Nếu bạn có trải nghiệm không vui, hãy kể chuyện gì đã xảy ra, đừng chỉ ra người đó là ai.",
            },
            {
              title: "Đừng động vào tài khoản của người khác",
              body: "Đừng bao giờ dùng mật khẩu, điện thoại hay thiết bị đang mở khoá của người khác để vào tài khoản PopOut của họ hay thay đổi bất cứ điều gì trong đó.",
            },
          ],
        },
        authenticity: {
          kind: "list",
          title: "Sự trung thực",
          intro: "Hãy đúng là người bạn nói mình là ai.",
          blocks: [
            {
              title: "Một người, một tài khoản",
              body: null,
            },
            {
              title: "Đừng lừa dối người khác",
              body: "Không lừa đảo, không đòi trả tiền trước, không rao việc làm hay phòng trọ giả.",
            },
            {
              title: "Đừng nhận mình là chuyên gia khi bạn không phải",
              body: "Nhất là về visa, luật pháp, tiền bạc hay sức khoẻ.",
            },
            {
              title: "Đừng biến bảng tin thành kênh quảng cáo",
              body: "Không quảng cáo, không spam, không đăng đi đăng lại. Không chèn số điện thoại, ID chat hay mã QR vào trong ảnh.",
            },
          ],
        },
        howWeApply: {
          kind: "prose",
          title: "Chúng tôi áp dụng thế nào",
          paragraphs: [
            "Những quy tắc này ngắn gọn là có chủ đích. Chúng mô tả tinh thần của vấn đề, chứ không liệt kê mọi biến thể của nó. Chúng tôi cân nhắc từng trường hợp, và luôn giải thích lý do khi đưa ra quyết định.",
            "Chúng tôi xem xét bài viết và bình luận bằng ngôn ngữ gốc, cân nhắc bối cảnh, người bị nhắm đến, mức độ thiệt hại có thể xảy ra và những lần trước đó. Chúng tôi không mặc định bạn cố tình vi phạm.",
            "Chúng tôi sẽ không gỡ một bài đăng chỉ vì nó tiêu cực, thẳng thắn, là ý kiến mà bạn không đồng tình, hay được viết bằng thứ tiếng bạn không đọc được.",
          ],
        },
        whatHappens: {
          kind: "prose",
          title: "Điều gì sẽ xảy ra",
          paragraphs: [
            "Chúng tôi có thể ẩn bài viết hoặc bình luận vi phạm. Khi hạn chế bài viết, chúng tôi sẽ thông báo lý do cho tác giả. Vi phạm nhiều lần có thể dẫn đến các hạn chế khác.",
            "Trong trường hợp nghiêm trọng như lừa đảo, đe dọa, phát tán hình ảnh thân mật hoặc gây nguy hiểm cho trẻ em, chúng tôi có thể ẩn nội dung ngay mà không cần cảnh báo trước.",
            "Nếu bài viết của bạn trong Cộng đồng bị hạn chế, bạn có thể khiếu nại ngay trên bài viết đó một lần cho mỗi quyết định hạn chế. Nếu khiếu nại được chấp nhận, bài viết sẽ được khôi phục. Nếu bị từ chối, hạn chế vẫn có hiệu lực.",
          ],
        },
        reporting: {
          kind: "prose",
          title: "Báo cáo",
          paragraphs: [
            "Hãy dùng nút báo cáo trên bất kỳ bài đăng, bình luận hay trang cá nhân nào. Nếu có ai đang gặp nguy hiểm ngay lúc đó, hãy gọi 000 trước.",
          ],
        },
      },
    },
    closingNote:
      "Được công bố bằng mọi ngôn ngữ mà PopOut hỗ trợ. Nếu các bản có khác nhau, bản tiếng Anh là bản được áp dụng.",
  },
  fr: {
    title: "Règles de PopOut",
    trading: {
      title: "Règles des échanges",
      intro: null,
      sections: {
        legalRestricted: {
          kind: "list",
          title: "Ce que la loi encadre",
          intro:
            "Certaines choses ne peuvent pas être vendues légalement, ou exigent une vérification d'âge ou une licence qu'un marché de quartier ne peut pas assurer.",
          blocks: [
            {
              title: "Alcool et tabac",
              body: "Toute boisson alcoolisée, les cigarettes, les vapes et cigarettes électroniques, et tout ce qui demande une pièce d'identité à l'achat.",
            },
            {
              title: "Médicaments sur ordonnance et dispositifs médicaux",
              body: "Tout ce qu'un médecin doit prescrire, ainsi que le matériel médical spécialisé comme les lunettes de vue et les appareils auditifs.",
            },
            {
              title: "Armes et produits dangereux",
              body: "Armes à feu, munitions, couteaux tactiques, feux d'artifice, liquides inflammables et produits chimiques toxiques.",
            },
            {
              title: "Contrefaçons et copies piratées",
              body: "Répliques de produits de marque, logiciels piratés, films et musiques piratés, et copies non autorisées de quoi que ce soit.",
            },
          ],
        },
        healthRisk: {
          kind: "list",
          title: "Ce qui met la santé en danger",
          intro:
            "Vos voisins achètent ces choses pour les utiliser chez eux, souvent pour leurs enfants.",
          blocks: [
            {
              title: "Aliments ouverts ou périssables",
              body: "Les aliments déjà ouverts, ceux dont la date limite est dépassée, et tout ce qui demande une température contrôlée pour rester sain.",
            },
            {
              title: "Produits rappelés",
              body: "Tout produit visé par un rappel en Australie, comme un appareil électronique défectueux ou une poussette rappelée. En cas de doute, Product Safety Australia recense les rappels en cours.",
            },
          ],
        },
        neighbourToNeighbour: {
          kind: "list",
          title: "Garder un marché entre voisins",
          intro:
            "PopOut Market, ce sont des particuliers qui vendent leurs propres affaires à des gens tout près. Ces règles protègent cet esprit.",
          blocks: [
            {
              title: "Professionnels déguisés en particuliers",
              body: "Les commerçants et les entreprises qui se présentent comme des particuliers vidant leurs placards.",
            },
            {
              title: "Objets qui ne sont pas encore à vous",
              body: "Les annonces dont les photos montrent l'objet encore en rayon ou en magasin. Si vous ne l'avez pas acheté, vous ne pouvez pas le vendre ici.",
            },
            {
              title: "Annonces uniquement par envoi postal",
              body: "Vendre ici, c'est rencontrer un voisin. Une annonce qui ne propose que l'envoi postal n'est pas un échange local.",
            },
            {
              title: "Produits financiers",
              body: "Billets, comptes de jeu, cryptomonnaies, actions et espèces.",
            },
            {
              title: "Le même article annoncé deux fois",
              body: "Une annonce par article. Si le même article est en ligne plusieurs fois en même temps, les annonces en trop sont retirées et une seule reste. Le republier après que la première annonce a été vendue ou a expiré ne pose aucun problème, et des articles distincts du même modèle peuvent chacun avoir leur annonce.",
            },
          ],
        },
        animalsPlants: {
          kind: "list",
          title: "Animaux, plantes et faune sauvage",
          intro:
            "Pour éviter le commerce illégal, les dégâts écologiques et les problèmes éthiques que pose le fait de traiter un être vivant comme une marchandise.",
          blocks: [
            {
              title: "Animaux vivants",
              body: "Chiens, chats, animaux exotiques et bétail. Replacer un animal est strictement encadré et n'a pas sa place sur un marché.",
            },
            {
              title: "Plantes et graines réglementées",
              body: "Les mauvaises herbes réglementées, les plantes envahissantes et leurs graines dont le transport est interdit au lieu de remise ou de destination.",
            },
          ],
        },
        governmentProperty: {
          kind: "list",
          title: "Biens publics et officiels",
          intro:
            "Ce sont soit des objets volés, soit des moyens de se faire passer pour un agent officiel.",
          blocks: [
            {
              title: "Uniformes et insignes officiels",
              body: "Uniformes et insignes de la police, de l'armée, d'Australia Post et des équipages de compagnies aériennes.",
            },
            {
              title: "Documents et pièces d'identité officiels",
              body: "Passeports, permis de conduire, actes de naissance et plaques d'immatriculation.",
            },
            {
              title: "Cartes de transport et de réduction",
              body: "Les cartes de transport en commun myki actives de l’État de Victoria, les badges de péage comme e-TAG et les cartes de réduction ou d’aide délivrées par les pouvoirs publics.",
            },
          ],
        },
        digitalGoods: {
          kind: "list",
          title: "Biens numériques et objets virtuels",
          intro:
            "On ne peut pas les vérifier au moment de la rencontre, ce qui en fait le terrain d'arnaque le plus facile de l'app.",
          blocks: [
            {
              title: "Accès streaming et abonnements",
              body: "Comptes Netflix, Spotify ou comptes logiciels partagés, ainsi que leurs mots de passe.",
            },
            {
              title: "Objets et monnaie de jeu",
              body: "Skins, personnages et or virtuel. Les échanger enfreint le plus souvent les règles du jeu lui-même.",
            },
            {
              title: "Codes et clés numériques",
              body: "Clés de jeu inutilisées, codes d'activation Windows et codes de cartes cadeaux. Cela vise les cartes cadeaux échangées entre membres. Les cartes cadeaux que vous achetez avec vos pièces dans la boutique de récompenses de PopOut Market sont tout autre chose et ne sont pas concernées.",
            },
          ],
        },
      },
    },
    community: {
      title: "Règles de la communauté",
      intro:
        "L'espace Quartier, c'est là où les voisins posent des questions et partagent ce qui se passe près de chez eux. Les achats et les ventes, eux, se passent sur la marketplace.\n\nCes règles portent sur la façon dont vous traitez les autres, et elles valent partout dans PopOut Market. Pas seulement dans Quartier. La sécurité, la vie privée et le fait d'être qui vous dites être valent autant dans une annonce que dans une conversation ou dans le fil. Les règles ci-dessus disent ce que vous pouvez vendre ; celles-ci disent comment vous comporter en le faisant.\n\nTout ce qui suit vient d'une seule idée : ce sont vos vrais voisins. Sur la plupart des apps, la personne avec qui vous vous disputez vit à l'autre bout du monde. Ici, elle habite peut-être dans votre rue. Publiez en conséquence.",
      sections: {
        safety: {
          kind: "list",
          title: "Sécurité",
          intro: "Traitez les autres comme des voisins.",
          blocks: [
            {
              title: "Pas de propos haineux",
              body: "Ni harcèlement, ni menaces, ni mépris. On n'attaque personne pour son origine, sa nationalité, son statut de visa, sa religion, son genre, sa sexualité, son handicap ou sa façon de parler. Ne pas être d'accord, c'est normal. La haine, non.",
            },
            {
              title: "Rien d'illégal",
              body: "Ne proposez, ne demandez et n'organisez rien qui soit contraire à la loi australienne.",
            },
            {
              title: "Rien de nuisible",
              body: "Pas de contenu sexuel. Rien qui implique des mineurs. Rien de violent. Rien qui pousse à se faire du mal.",
            },
          ],
        },
        privacy: {
          kind: "list",
          title: "Vie privée",
          intro:
            "Votre publication affiche votre quartier (Suburb). C'est une zone restreinte. Pensez à ce qu'un inconnu pourrait deviner de vous avant de publier.",
          blocks: [
            {
              title: "N'exposez pas les autres",
              body: "Ne partagez jamais l'adresse, le numéro, le lieu de travail ou la photo de quelqu'un sans son accord. Ne publiez pas de conversations privées.",
            },
            {
              title: "Citez les commerces, pas les personnes",
              body: "Si vous avez eu une mauvaise expérience, racontez ce qui s'est passé, pas qui est la personne.",
            },
            {
              title: "Ne touchez pas aux comptes des autres",
              body: "N'utilisez jamais le mot de passe, le téléphone ou l'appareil déverrouillé de quelqu'un pour ouvrir son compte PopOut ou y modifier quoi que ce soit.",
            },
          ],
        },
        authenticity: {
          kind: "list",
          title: "Authenticité",
          intro: "Soyez qui vous dites être.",
          blocks: [
            {
              title: "Une personne, un compte",
              body: null,
            },
            {
              title: "Ne trompez personne",
              body: "Pas d'arnaques, pas de paiements à l'avance, pas de faux emplois ni de fausses chambres à louer.",
            },
            {
              title: "Ne vous faites pas passer pour un professionnel que vous n'êtes pas",
              body: "Surtout à propos des visas, du droit, de l'argent ou de la santé.",
            },
            {
              title: "N'utilisez pas le fil comme une vitrine",
              body: "Pas de publicité, pas de spam, pas de publications répétées. Pas de numéros de téléphone, d'identifiants de messagerie ni de QR codes dans les photos.",
            },
          ],
        },
        howWeApply: {
          kind: "prose",
          title: "Comment nous appliquons ces règles",
          paragraphs: [
            "Ces règles sont courtes volontairement. Elles décrivent l'esprit d'un problème, pas chacune de ses formes. Nous faisons preuve de discernement et nous expliquons notre raisonnement quand nous intervenons.",
            "Nous examinons les publications et les commentaires dans leur langue d’origine. Nous tenons compte du contexte, des personnes visées, du risque de préjudice et des incidents précédents. Nous ne présumons pas que vous avez enfreint les règles volontairement.",
            "Nous ne retirerons pas une publication simplement parce qu'elle est négative, directe, parce que c'est un avis que vous ne partagez pas, ou parce qu'elle est écrite dans une langue que vous ne lisez pas.",
          ],
        },
        whatHappens: {
          kind: "prose",
          title: "Ce qui se passe ensuite",
          paragraphs: [
            "Nous pouvons masquer une publication ou un commentaire qui enfreint les règles. Nous indiquons à l’auteur pourquoi sa publication a été restreinte. Des infractions répétées peuvent entraîner d’autres restrictions.",
            "En cas de fraude, de menaces, de diffusion d’images intimes ou de mise en danger d’un enfant, nous pouvons masquer immédiatement le contenu sans avertissement.",
            "Si votre publication dans la communauté est restreinte, vous pouvez contester cette décision une fois depuis la publication. Si nous acceptons votre recours, nous rétablissons la publication. En cas de refus, la restriction reste en vigueur.",
          ],
        },
        reporting: {
          kind: "prose",
          title: "Signalements",
          paragraphs: [
            "Utilisez le bouton de signalement sur une publication, un commentaire ou un profil. Si quelqu'un est en danger immédiat, appelez d'abord le 000.",
          ],
        },
      },
    },
    closingNote:
      "Publié dans toutes les langues prises en charge par PopOut. En cas de différence entre les versions, c'est la version anglaise qui fait foi.",
  },
  es: {
    title: "Reglas de PopOut",
    trading: {
      title: "Normas de compraventa",
      intro: null,
      sections: {
        legalRestricted: {
          kind: "list",
          title: "Cosas que la ley restringe",
          intro:
            "Hay cosas que no se pueden vender legalmente, o que exigen una verificación de edad o una licencia que un mercado de barrio no puede gestionar.",
          blocks: [
            {
              title: "Alcohol y tabaco",
              body: "Cualquier bebida alcohólica, cigarrillos, vapeadores y cigarrillos electrónicos, y todo lo que requiera mostrar una identificación para comprarlo.",
            },
            {
              title: "Medicamentos con receta y productos sanitarios",
              body: "Todo lo que tenga que recetar un médico, y equipos médicos especializados como gafas graduadas y audífonos.",
            },
            {
              title: "Armas y productos peligrosos",
              body: "Armas de fuego, munición, cuchillos tácticos, fuegos artificiales, líquidos inflamables y productos químicos tóxicos.",
            },
            {
              title: "Falsificaciones y copias pirata",
              body: "Réplicas de marcas, software pirata, películas y música pirata, y copias no autorizadas de cualquier cosa.",
            },
          ],
        },
        healthRisk: {
          kind: "list",
          title: "Cosas que ponen en riesgo la salud de alguien",
          intro: "Tus vecinos compran esto para usarlo en casa, muchas veces con sus hijos.",
          blocks: [
            {
              title: "Alimentos abiertos o perecederos",
              body: "Alimentos ya abiertos, alimentos caducados y todo lo que necesite un control estricto de temperatura para ser seguro.",
            },
            {
              title: "Productos retirados del mercado",
              body: "Cualquier cosa afectada por una retirada de producto en Australia, como aparatos electrónicos defectuosos o un carrito de bebé retirado. Si tienes dudas, Product Safety Australia publica las retiradas vigentes.",
            },
          ],
        },
        neighbourToNeighbour: {
          kind: "list",
          title: "Mantener esto como un mercado entre vecinos",
          intro:
            "PopOut Market es gente que vende sus propias cosas a gente que vive cerca. Estas normas protegen eso.",
          blocks: [
            {
              title: "Negocios que se hacen pasar por particulares",
              body: "Comerciantes y empresas que se presentan como vendedores particulares que solo están vaciando su casa.",
            },
            {
              title: "Cosas que todavía no son tuyas",
              body: "Anuncios cuyas fotos muestran el artículo todavía en las estanterías, los percheros o la tienda. Si no lo has comprado, no puedes venderlo aquí.",
            },
            {
              title: "Anuncios solo por envío",
              body: "Vender aquí significa quedar con un vecino. Un anuncio que solo ofrece enviar el artículo no es una venta local.",
            },
            {
              title: "Productos financieros",
              body: "Entradas, cuentas de juegos, criptomonedas, acciones y dinero en efectivo.",
            },
            {
              title: "El mismo artículo anunciado dos veces",
              body: "Un anuncio por artículo. Si el mismo artículo está publicado varias veces a la vez, los anuncios sobrantes se retiran y queda uno. Volver a publicarlo después de que el primero se vendiera o caducara no supone ningún problema, y los artículos distintos del mismo modelo pueden tener cada uno su anuncio.",
            },
          ],
        },
        animalsPlants: {
          kind: "list",
          title: "Animales, plantas y fauna silvestre",
          intro:
            "Para evitar el comercio ilegal, el daño ecológico y los problemas éticos de tratar a un ser vivo como mercancía.",
          blocks: [
            {
              title: "Animales vivos",
              body: "Perros, gatos, mascotas exóticas y ganado. Dar un animal en adopción está muy regulado y no encaja en un mercado de compraventa.",
            },
            {
              title: "Plantas y semillas restringidas",
              body: "Las malas hierbas reguladas, las plantas invasoras y sus semillas cuyo traslado esté prohibido en el lugar de recogida o de destino.",
            },
          ],
        },
        governmentProperty: {
          kind: "list",
          title: "Bienes públicos y del gobierno",
          intro:
            "O bien son objetos robados, o bien sirven para hacerse pasar por alguien con autoridad.",
          blocks: [
            {
              title: "Uniformes e insignias oficiales",
              body: "Uniformes e insignias de policía, del ejército, de Australia Post y de tripulaciones de aerolíneas.",
            },
            {
              title: "Documentos e identificaciones oficiales",
              body: "Pasaportes, carnés de conducir, partidas de nacimiento y matrículas de vehículos.",
            },
            {
              title: "Tarjetas de transporte y de descuento",
              body: "Tarjetas myki de transporte público de Victoria que sigan activas, dispositivos de peaje como e-TAG y tarjetas de descuento o de prestaciones emitidas por el gobierno.",
            },
          ],
        },
        digitalGoods: {
          kind: "list",
          title: "Bienes digitales y propiedad virtual",
          intro:
            "No se pueden comprobar cuando quedas en persona, así que son lo más fácil de usar para estafarte en la app.",
          blocks: [
            {
              title: "Cuentas de streaming y suscripciones",
              body: "Cuentas compartidas de Netflix, Spotify o de programas, y sus contraseñas.",
            },
            {
              title: "Objetos y monedas de juegos",
              body: "Skins, personajes y oro del juego. Intercambiarlos suele incumplir las normas del propio juego.",
            },
            {
              title: "Códigos y claves digitales",
              body: "Claves de juegos sin usar, códigos de activación de Windows y códigos de tarjetas regalo. Esto cubre las tarjetas regalo intercambiadas entre miembros. Las tarjetas regalo que compras con tus monedas en la tienda de recompensas de PopOut Market son otra cosa y no se ven afectadas.",
            },
          ],
        },
      },
    },
    community: {
      title: "Normas de la comunidad",
      intro:
        "La comunidad es donde los vecinos preguntan y cuentan lo que pasa donde viven. La compraventa va en el Mercado.\n\nEstas normas tratan de cómo tratas a la gente, y valen en todo PopOut Market. No solo en la comunidad. La seguridad, la privacidad y ser quien dices ser cuentan igual en un anuncio, en un chat y en el feed. Las normas de arriba dicen qué puedes vender; estas dicen cómo comportarte mientras lo haces.\n\nTodo lo de abajo nace de una idea: son tus vecinos de verdad. En casi todas las apps, la persona con la que discutes vive al otro lado del mundo. Aquí puede vivir en tu calle. Publica pensando en eso.",
      sections: {
        safety: {
          kind: "list",
          title: "Seguridad",
          intro: "Trata a la gente como lo que es: tus vecinos.",
          blocks: [
            {
              title: "Nada de odio",
              body: "Nada de acoso, amenazas ni desprecio. No ataques a nadie por su raza, nacionalidad, situación migratoria, religión, género, sexualidad, discapacidad o forma de hablar. Discrepar está bien. Odiar no.",
            },
            {
              title: "Nada ilegal",
              body: "No ofrezcas, pidas ni organices nada que vaya contra la ley australiana.",
            },
            {
              title: "Nada dañino",
              body: "Nada de contenido sexual. Nada que implique a menores. Nada violento. Nada que anime a hacerse daño.",
            },
          ],
        },
        privacy: {
          kind: "list",
          title: "Privacidad",
          intro:
            "Tu publicación muestra tu barrio (Suburb). Es una zona pequeña. Piensa qué podría averiguar sobre ti un desconocido antes de publicar.",
          blocks: [
            {
              title: "No expongas a otras personas",
              body: "Nunca compartas la dirección, el teléfono, el trabajo ni la foto de nadie sin su permiso. No publiques conversaciones privadas.",
            },
            {
              title: "Señala al negocio, no a la persona",
              body: "Si tuviste una mala experiencia, cuenta qué pasó, no quién es la persona.",
            },
            {
              title: "No entres en las cuentas de otros",
              body: "Nunca uses la contraseña, el móvil ni el dispositivo desbloqueado de otra persona para abrir su cuenta de PopOut o cambiar algo en ella.",
            },
          ],
        },
        authenticity: {
          kind: "list",
          title: "Autenticidad",
          intro: "Sé quien dices ser.",
          blocks: [
            {
              title: "Una persona, una cuenta",
              body: null,
            },
            {
              title: "No engañes a la gente",
              body: "Nada de estafas, pagos por adelantado, ofertas de trabajo falsas ni habitaciones que no existen.",
            },
            {
              title: "No te presentes como un profesional que no eres",
              body: "Sobre todo en temas de visados, leyes, dinero o salud.",
            },
            {
              title: "No uses el feed como escaparate",
              body: "Nada de publicidad, spam ni publicaciones repetidas. Nada de números de teléfono, identificadores de chat o códigos QR dentro de las fotos.",
            },
          ],
        },
        howWeApply: {
          kind: "prose",
          title: "Cómo aplicamos esto",
          paragraphs: [
            "Estas normas son cortas a propósito. Describen el espíritu de un problema, no todas sus variantes. Usamos el criterio y explicamos nuestro razonamiento cuando actuamos.",
            "Revisamos las publicaciones y los comentarios en su idioma original. Tenemos en cuenta el contexto, a quién iban dirigidos, el daño que podrían causar y los antecedentes. No damos por hecho que hayas infringido las reglas a propósito.",
            "No retiramos una publicación solo por ser negativa, directa, una opinión con la que no estás de acuerdo o estar escrita en un idioma que no lees.",
          ],
        },
        whatHappens: {
          kind: "prose",
          title: "Qué pasa después",
          paragraphs: [
            "Podemos ocultar las publicaciones o los comentarios que infrinjan las reglas. Si restringimos una publicación, explicamos el motivo a su autor. Las infracciones reiteradas pueden dar lugar a otras restricciones.",
            "En casos graves como estafas, amenazas, difusión de imágenes íntimas o situaciones que pongan en riesgo a menores, podemos ocultar el contenido de inmediato y sin previo aviso.",
            "Si restringimos tu publicación en la comunidad, puedes apelar una vez por cada restricción desde la propia publicación. Si aceptamos la apelación, restauramos la publicación. Si la rechazamos, se mantiene la restricción.",
          ],
        },
        reporting: {
          kind: "prose",
          title: "Denuncias",
          paragraphs: [
            "Usa el botón de denuncia en cualquier publicación, comentario o perfil. Si alguien está en peligro inmediato, llama antes al 000.",
          ],
        },
      },
    },
    closingNote:
      "Publicado en todos los idiomas que admite PopOut. Si las versiones no coinciden, se aplica la versión en inglés.",
  },
};
