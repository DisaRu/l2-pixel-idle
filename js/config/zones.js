export const ZONES = [
  {
    "id": "ti_spoil",
    "city": "Talking Island",
    "name": "Obelisk of Victory",
    "farmFocus": "Спойл: Stem, Coal, Iron, Varnish | Дроп: NG-оружие и броня",
    "packSize": 1,
    "minLvl": 1,
    "recLvl": "1–5",
    "tile": "tile_talking_island",
    "storyHint": "Стартовые поляны для спойла базовых ресурсов и выбивания первой NG-экипировки.",
    "mobs": [
      {
        "id": "keltir",
        "name": "Young Keltir",
        "lvl": 1,
        "sprite": "mob_keltir",
        "maxHp": 55,
        "pAtk": 7,
        "pDef": 5,
        "mDef": 4,
        "atkSpd": 260,
        "exp": 26,
        "adena": {
          "min": 15,
          "max": 28
        },
        "drops": [
          {
            "itemId": "helmet_ng",
            "chance": 0.08,
            "min": 1,
            "max": 1
          },
          {
            "itemId": "gloves_ng",
            "chance": 0.08,
            "min": 1,
            "max": 1
          }
        ],
        "spoil": [
          {
            "itemId": "res_stem",
            "chance": 0.8,
            "min": 2,
            "max": 4
          },
          {
            "itemId": "res_coal",
            "chance": 0.65,
            "min": 1,
            "max": 3
          }
        ]
      },
      {
        "id": "gray_wolf",
        "name": "Gray Wolf",
        "lvl": 3,
        "sprite": "mob_wolf",
        "maxHp": 95,
        "pAtk": 11,
        "pDef": 8,
        "mDef": 6,
        "atkSpd": 280,
        "exp": 48,
        "adena": {
          "min": 25,
          "max": 45
        },
        "drops": [
          {
            "itemId": "boots_ng",
            "chance": 0.08,
            "min": 1,
            "max": 1
          },
          {
            "itemId": "shield_ng",
            "chance": 0.07,
            "min": 1,
            "max": 1
          }
        ],
        "spoil": [
          {
            "itemId": "res_iron",
            "chance": 0.75,
            "min": 1,
            "max": 3
          },
          {
            "itemId": "res_varnish",
            "chance": 0.7,
            "min": 1,
            "max": 3
          },
          {
            "itemId": "rec_steel",
            "chance": 0.03,
            "min": 1,
            "max": 1
          }
        ]
      }
    ]
  },
  {
    "id": "ti_farm",
    "city": "Talking Island",
    "name": "Singing Waterfall",
    "farmFocus": "Спойл: Silver Nugget, Iron, Varnish | Дроп: NG-сеты и бижутерия",
    "packSize": 2,
    "minLvl": 4,
    "recLvl": "4–8",
    "tile": "tile_talking_island",
    "storyHint": "У водопада орки носят NG-робы и бижутерию, а в спойле появляется первый Silver Nugget.",
    "mobs": [
      {
        "id": "orc_grunt",
        "name": "Kaboo Orc",
        "lvl": 5,
        "sprite": "mob_orc",
        "maxHp": 165,
        "pAtk": 17,
        "pDef": 13,
        "mDef": 9,
        "atkSpd": 275,
        "exp": 88,
        "adena": {
          "min": 45,
          "max": 78
        },
        "drops": [
          {
            "itemId": "legs_ng",
            "chance": 0.06,
            "min": 1,
            "max": 1
          },
          {
            "itemId": "ring_ng",
            "chance": 0.06,
            "min": 1,
            "max": 1
          }
        ],
        "spoil": [
          {
            "itemId": "res_iron",
            "chance": 0.75,
            "min": 2,
            "max": 3
          },
          {
            "itemId": "res_coal",
            "chance": 0.7,
            "min": 2,
            "max": 3
          },
          {
            "itemId": "res_silver",
            "chance": 0.35,
            "min": 1,
            "max": 2
          }
        ]
      },
      {
        "id": "orc_shaman",
        "name": "Kaboo Orc Shaman",
        "lvl": 7,
        "sprite": "mob_orc",
        "maxHp": 210,
        "pAtk": 22,
        "pDef": 15,
        "mDef": 14,
        "atkSpd": 285,
        "exp": 120,
        "adena": {
          "min": 62,
          "max": 105
        },
        "drops": [
          {
            "itemId": "robe_chest_ng",
            "chance": 0.06,
            "min": 1,
            "max": 1
          },
          {
            "itemId": "robe_legs_ng",
            "chance": 0.06,
            "min": 1,
            "max": 1
          },
          {
            "itemId": "earring_ng",
            "chance": 0.06,
            "min": 1,
            "max": 1
          },
          {
            "itemId": "necklace_ng",
            "chance": 0.05,
            "min": 1,
            "max": 1
          }
        ],
        "spoil": [
          {
            "itemId": "res_varnish",
            "chance": 0.75,
            "min": 2,
            "max": 3
          },
          {
            "itemId": "res_stem",
            "chance": 0.75,
            "min": 2,
            "max": 4
          },
          {
            "itemId": "rec_varnish_purity",
            "chance": 0.03,
            "min": 1,
            "max": 1
          }
        ]
      }
    ]
  },
  {
    "id": "ti_exp",
    "city": "Talking Island",
    "name": "Elven Ruins",
    "farmFocus": "Кач x3 | Спойл: микс NG/D ресурсов | Дроп: заточки D и Босс Уруха",
    "packSize": 3,
    "minLvl": 7,
    "recLvl": "7–12",
    "tile": "tile_talking_island",
    "storyHint": "Пачки скелетов для быстрого кача до 12 ур. С Босса падают редкие D-предметы и заточки.",
    "boss": {
      "id": "boss_uruha",
      "name": "Dread Lord Uruha",
      "lvl": 11,
      "sprite": "mob_skeleton",
      "maxHp": 780,
      "pAtk": 38,
      "pDef": 30,
      "mDef": 25,
      "atkSpd": 305,
      "exp": 520,
      "adena": {
        "min": 550,
        "max": 850
      },
      "unlocksCity": "Gludio",
      "drops": [
        {
          "itemId": "rec_steel",
          "chance": 1,
          "min": 1,
          "max": 1
        },
        {
          "itemId": "ead",
          "chance": 1,
          "min": 1,
          "max": 1
        },
        {
          "itemId": "ewd",
          "chance": 0.5,
          "min": 1,
          "max": 1
        },
        {
          "itemId": "necklace_d",
          "chance": 0.25,
          "min": 1,
          "max": 1
        },
        {
          "itemId": "shield_d",
          "chance": 0.2,
          "min": 1,
          "max": 1
        }
      ]
    },
    "mobs": [
      {
        "id": "ruin_skeleton",
        "name": "Ruin Spartoi",
        "lvl": 9,
        "sprite": "mob_skeleton",
        "maxHp": 270,
        "pAtk": 27,
        "pDef": 19,
        "mDef": 16,
        "atkSpd": 295,
        "exp": 165,
        "adena": {
          "min": 85,
          "max": 140
        },
        "drops": [
          {
            "itemId": "ead",
            "chance": 0.08,
            "min": 1,
            "max": 1
          },
          {
            "itemId": "ewd",
            "chance": 0.04,
            "min": 1,
            "max": 1
          },
          {
            "itemId": "key_armor_d",
            "chance": 0.08,
            "min": 1,
            "max": 1
          }
        ],
        "spoil": [
          {
            "itemId": "res_silver",
            "chance": 0.55,
            "min": 1,
            "max": 2
          },
          {
            "itemId": "res_iron",
            "chance": 0.65,
            "min": 2,
            "max": 3
          },
          {
            "itemId": "res_coal",
            "chance": 0.65,
            "min": 2,
            "max": 3
          },
          {
            "itemId": "res_varnish",
            "chance": 0.6,
            "min": 1,
            "max": 3
          }
        ]
      }
    ]
  },
  {
    "id": "gludio_ruins_agony",
    "city": "Gludio",
    "name": "Ruins of Agony",
    "farmFocus": "Спойл: Silver, Varnish, рецепты Steel/Varnish | Дроп: D-бижутерия",
    "packSize": 1,
    "minLvl": 12,
    "recLvl": "12–21",
    "tile": "tile_gludio",
    "reqBoss": "boss_uruha",
    "storyHint": "Главная ресурсная локация D-ранга: спойл Silver Nugget и дроп для Elven бижи.",
    "mobs": [
      {
        "id": "gludio_ruins_agony_mob",
        "name": "Ruin Zombie",
        "lvl": 12,
        "sprite": "mob_skeleton",
        "maxHp": 460,
        "pAtk": 38,
        "pDef": 28,
        "mDef": 24,
        "atkSpd": 295,
        "exp": 260,
        "adena": {
          "min": 130,
          "max": 202
        },
        "drops": [
          {
            "itemId": "key_jewel_d",
            "chance": 0.22,
            "min": 1,
            "max": 2
          },
          {
            "itemId": "rec_necklace_d",
            "chance": 0.016,
            "min": 1,
            "max": 1
          },
          {
            "itemId": "rec_earring_d",
            "chance": 0.016,
            "min": 1,
            "max": 1
          },
          {
            "itemId": "rec_ring_d",
            "chance": 0.016,
            "min": 1,
            "max": 1
          }
        ],
        "spoil": [
          {
            "itemId": "res_silver",
            "chance": 0.78,
            "min": 1,
            "max": 3
          },
          {
            "itemId": "res_varnish",
            "chance": 0.7,
            "min": 2,
            "max": 4
          },
          {
            "itemId": "res_stem",
            "chance": 0.75,
            "min": 2,
            "max": 5
          },
          {
            "itemId": "rec_steel",
            "chance": 0.03,
            "min": 1,
            "max": 1
          },
          {
            "itemId": "rec_varnish_purity",
            "chance": 0.03,
            "min": 1,
            "max": 1
          }
        ]
      }
    ]
  },
  {
    "id": "gludio_ant_nest",
    "city": "Gludio",
    "name": "Ant Nest",
    "farmFocus": "Спойл: Coal, Stem, Varnish | Дроп: куски и рецепты D-брони и роб",
    "packSize": 2,
    "minLvl": 12,
    "recLvl": "12–21",
    "tile": "tile_gludio",
    "reqBoss": "boss_uruha",
    "storyHint": "Муравейник — источник кусков и рецептов тяжёлой брони и мантий D-грейда.",
    "mobs": [
      {
        "id": "gludio_ant_nest_mob",
        "name": "Noble Ant",
        "lvl": 14,
        "sprite": "mob_golem",
        "maxHp": 543,
        "pAtk": 45,
        "pDef": 33,
        "mDef": 28,
        "atkSpd": 307,
        "exp": 307,
        "adena": {
          "min": 153,
          "max": 238
        },
        "drops": [
          {
            "itemId": "key_armor_d",
            "chance": 0.24,
            "min": 1,
            "max": 2
          },
          {
            "itemId": "rec_helmet_d",
            "chance": 0.016,
            "min": 1,
            "max": 1
          },
          {
            "itemId": "rec_armor_d",
            "chance": 0.016,
            "min": 1,
            "max": 1
          },
          {
            "itemId": "rec_legs_d",
            "chance": 0.016,
            "min": 1,
            "max": 1
          },
          {
            "itemId": "rec_gloves_d",
            "chance": 0.016,
            "min": 1,
            "max": 1
          },
          {
            "itemId": "rec_boots_d",
            "chance": 0.016,
            "min": 1,
            "max": 1
          },
          {
            "itemId": "rec_robe_chest_d",
            "chance": 0.016,
            "min": 1,
            "max": 1
          },
          {
            "itemId": "rec_robe_legs_d",
            "chance": 0.016,
            "min": 1,
            "max": 1
          }
        ],
        "spoil": [
          {
            "itemId": "res_coal",
            "chance": 0.8,
            "min": 2,
            "max": 4
          },
          {
            "itemId": "res_stem",
            "chance": 0.8,
            "min": 3,
            "max": 5
          },
          {
            "itemId": "res_varnish",
            "chance": 0.65,
            "min": 2,
            "max": 3
          }
        ]
      }
    ]
  },
  {
    "id": "gludio_orc_barracks",
    "city": "Gludio",
    "name": "Orc Barracks",
    "farmFocus": "Спойл: Iron Ore, Silver Nugget | Дроп: куски и рецепты D-оружия и щита",
    "packSize": 3,
    "minLvl": 12,
    "recLvl": "12–21",
    "tile": "tile_gludio",
    "reqBoss": "boss_uruha",
    "storyHint": "Казармы орков дают куски и рецепты D-оружия, а спойлер тянет отсюда металлы.",
    "mobs": [
      {
        "id": "gludio_orc_barracks_mob",
        "name": "Turek Orc Prefect",
        "lvl": 16,
        "sprite": "mob_karik",
        "maxHp": 626,
        "pAtk": 52,
        "pDef": 38,
        "mDef": 32,
        "atkSpd": 319,
        "exp": 354,
        "adena": {
          "min": 177,
          "max": 274
        },
        "drops": [
          {
            "itemId": "key_weapon_d",
            "chance": 0.24,
            "min": 1,
            "max": 2
          },
          {
            "itemId": "rec_sword_d",
            "chance": 0.016,
            "min": 1,
            "max": 1
          },
          {
            "itemId": "rec_bow_d",
            "chance": 0.016,
            "min": 1,
            "max": 1
          },
          {
            "itemId": "rec_staff_d",
            "chance": 0.016,
            "min": 1,
            "max": 1
          },
          {
            "itemId": "rec_shield_d",
            "chance": 0.016,
            "min": 1,
            "max": 1
          },
          {
            "itemId": "ewd",
            "chance": 0.04,
            "min": 1,
            "max": 1
          }
        ],
        "spoil": [
          {
            "itemId": "res_iron",
            "chance": 0.82,
            "min": 2,
            "max": 4
          },
          {
            "itemId": "res_silver",
            "chance": 0.68,
            "min": 1,
            "max": 3
          },
          {
            "itemId": "res_coal",
            "chance": 0.7,
            "min": 2,
            "max": 4
          }
        ]
      }
    ]
  },
  {
    "id": "gludio_forgotten_temple",
    "city": "Gludio",
    "name": "Forgotten Temple",
    "farmFocus": "Кач x4 | Спойл: все D-ресурсы | Дроп: заточки D и Босс Turek Warlord",
    "packSize": 4,
    "minLvl": 12,
    "recLvl": "12–21",
    "tile": "tile_gludio",
    "reqBoss": "boss_uruha",
    "storyHint": "Пачки x4 для прокачки и фарма заточек D. С Босса падает готовое D-оружие и броня.",
    "mobs": [
      {
        "id": "gludio_forgotten_temple_mob",
        "name": "Death Fire",
        "lvl": 18,
        "sprite": "mob_wolf",
        "maxHp": 708,
        "pAtk": 59,
        "pDef": 43,
        "mDef": 37,
        "atkSpd": 331,
        "exp": 400,
        "adena": {
          "min": 200,
          "max": 310
        },
        "drops": [
          {
            "itemId": "ead",
            "chance": 0.11,
            "min": 1,
            "max": 1
          },
          {
            "itemId": "ewd",
            "chance": 0.06,
            "min": 1,
            "max": 1
          },
          {
            "itemId": "key_weapon_d",
            "chance": 0.1,
            "min": 1,
            "max": 1
          },
          {
            "itemId": "key_armor_d",
            "chance": 0.1,
            "min": 1,
            "max": 1
          }
        ],
        "spoil": [
          {
            "itemId": "res_silver",
            "chance": 0.7,
            "min": 2,
            "max": 3
          },
          {
            "itemId": "res_iron",
            "chance": 0.75,
            "min": 2,
            "max": 4
          },
          {
            "itemId": "res_coal",
            "chance": 0.75,
            "min": 2,
            "max": 4
          },
          {
            "itemId": "res_varnish",
            "chance": 0.65,
            "min": 2,
            "max": 3
          }
        ]
      }
    ],
    "boss": {
      "id": "boss_turek",
      "name": "Turek Warlord",
      "lvl": 20,
      "sprite": "mob_orc",
      "maxHp": 2400,
      "pAtk": 78,
      "pDef": 62,
      "mDef": 52,
      "atkSpd": 320,
      "exp": 2100,
      "adena": {
        "min": 2200,
        "max": 3500
      },
      "unlocksCity": "Cruma Tower",
      "drops": [
        {
          "itemId": "ewd",
          "chance": 1,
          "min": 1,
          "max": 1
        },
        {
          "itemId": "ead",
          "chance": 1,
          "min": 1,
          "max": 2
        },
        {
          "itemId": "rec_sword_d",
          "chance": 0.65,
          "min": 1,
          "max": 1
        },
        {
          "itemId": "sword_d",
          "chance": 0.18,
          "min": 1,
          "max": 1
        },
        {
          "itemId": "armor_d",
          "chance": 0.18,
          "min": 1,
          "max": 1
        }
      ]
    }
  },
  {
    "id": "cruma_marsh",
    "city": "Cruma Tower",
    "name": "Cruma Marshlands",
    "farmFocus": "Спойл: Mithril, Stone of Purity, рец. Mithril Alloy | Дроп: C-бижутерия",
    "packSize": 1,
    "minLvl": 21,
    "recLvl": "21–30",
    "tile": "tile_cruma",
    "reqBoss": "boss_turek",
    "storyHint": "Топи Крумы — источник Mithril Ore и Stone of Purity, в дропе C-бижутерия.",
    "mobs": [
      {
        "id": "cruma_marsh_mob",
        "name": "Marsh Stakato",
        "lvl": 21,
        "sprite": "mob_orc",
        "maxHp": 1150,
        "pAtk": 85,
        "pDef": 66,
        "mDef": 56,
        "atkSpd": 295,
        "exp": 640,
        "adena": {
          "min": 360,
          "max": 558
        },
        "drops": [
          {
            "itemId": "key_jewel_c",
            "chance": 0.22,
            "min": 1,
            "max": 2
          },
          {
            "itemId": "rec_necklace_c",
            "chance": 0.014,
            "min": 1,
            "max": 1
          },
          {
            "itemId": "rec_earring_c",
            "chance": 0.014,
            "min": 1,
            "max": 1
          },
          {
            "itemId": "rec_ring_c",
            "chance": 0.014,
            "min": 1,
            "max": 1
          }
        ],
        "spoil": [
          {
            "itemId": "res_mithril",
            "chance": 0.78,
            "min": 1,
            "max": 3
          },
          {
            "itemId": "res_stone_purity",
            "chance": 0.72,
            "min": 1,
            "max": 3
          },
          {
            "itemId": "res_silver",
            "chance": 0.65,
            "min": 2,
            "max": 4
          },
          {
            "itemId": "rec_mithril_alloy",
            "chance": 0.03,
            "min": 1,
            "max": 1
          }
        ]
      }
    ]
  },
  {
    "id": "cruma_lower",
    "city": "Cruma Tower",
    "name": "Tower Lower Hall",
    "farmFocus": "Спойл: Varnish, Stem, Coal, Silver | Дроп: куски и рецепты C-брони и роб",
    "packSize": 2,
    "minLvl": 21,
    "recLvl": "21–30",
    "tile": "tile_cruma",
    "reqBoss": "boss_turek",
    "storyHint": "Нижний зал Башни: дропаются куски и рецепты Composite и Karmian сетов.",
    "mobs": [
      {
        "id": "cruma_lower_mob",
        "name": "Porta",
        "lvl": 23,
        "sprite": "mob_skeleton",
        "maxHp": 1357,
        "pAtk": 100,
        "pDef": 78,
        "mDef": 66,
        "atkSpd": 307,
        "exp": 755,
        "adena": {
          "min": 425,
          "max": 658
        },
        "drops": [
          {
            "itemId": "key_armor_c",
            "chance": 0.24,
            "min": 1,
            "max": 2
          },
          {
            "itemId": "rec_helmet_c",
            "chance": 0.014,
            "min": 1,
            "max": 1
          },
          {
            "itemId": "rec_armor_c",
            "chance": 0.014,
            "min": 1,
            "max": 1
          },
          {
            "itemId": "rec_legs_c",
            "chance": 0.014,
            "min": 1,
            "max": 1
          },
          {
            "itemId": "rec_gloves_c",
            "chance": 0.014,
            "min": 1,
            "max": 1
          },
          {
            "itemId": "rec_boots_c",
            "chance": 0.014,
            "min": 1,
            "max": 1
          },
          {
            "itemId": "rec_robe_chest_c",
            "chance": 0.014,
            "min": 1,
            "max": 1
          },
          {
            "itemId": "rec_robe_legs_c",
            "chance": 0.014,
            "min": 1,
            "max": 1
          }
        ],
        "spoil": [
          {
            "itemId": "res_varnish",
            "chance": 0.78,
            "min": 2,
            "max": 4
          },
          {
            "itemId": "res_stem",
            "chance": 0.78,
            "min": 3,
            "max": 6
          },
          {
            "itemId": "res_coal",
            "chance": 0.75,
            "min": 2,
            "max": 5
          },
          {
            "itemId": "res_silver",
            "chance": 0.65,
            "min": 2,
            "max": 3
          }
        ]
      }
    ]
  },
  {
    "id": "cruma_core",
    "city": "Cruma Tower",
    "name": "Reactor Core Chamber",
    "farmFocus": "Спойл: Mithril, Iron, Stone of Purity | Дроп: куски и рецепты C-оружия",
    "packSize": 3,
    "minLvl": 21,
    "recLvl": "21–30",
    "tile": "tile_cruma",
    "reqBoss": "boss_turek",
    "storyHint": "Реакторный зал: куски и рецепты C-оружия/щита в дропе и руды для сплавов в спойле.",
    "mobs": [
      {
        "id": "cruma_core_mob",
        "name": "Excuro",
        "lvl": 25,
        "sprite": "mob_golem",
        "maxHp": 1564,
        "pAtk": 116,
        "pDef": 90,
        "mDef": 76,
        "atkSpd": 319,
        "exp": 870,
        "adena": {
          "min": 490,
          "max": 759
        },
        "drops": [
          {
            "itemId": "key_weapon_c",
            "chance": 0.24,
            "min": 1,
            "max": 2
          },
          {
            "itemId": "rec_sword_c",
            "chance": 0.014,
            "min": 1,
            "max": 1
          },
          {
            "itemId": "rec_bow_c",
            "chance": 0.014,
            "min": 1,
            "max": 1
          },
          {
            "itemId": "rec_staff_c",
            "chance": 0.014,
            "min": 1,
            "max": 1
          },
          {
            "itemId": "rec_shield_c",
            "chance": 0.014,
            "min": 1,
            "max": 1
          },
          {
            "itemId": "ewc",
            "chance": 0.04,
            "min": 1,
            "max": 1
          }
        ],
        "spoil": [
          {
            "itemId": "res_mithril",
            "chance": 0.8,
            "min": 2,
            "max": 3
          },
          {
            "itemId": "res_iron",
            "chance": 0.8,
            "min": 3,
            "max": 5
          },
          {
            "itemId": "res_stone_purity",
            "chance": 0.68,
            "min": 1,
            "max": 2
          }
        ]
      }
    ]
  },
  {
    "id": "cruma_control",
    "city": "Cruma Tower",
    "name": "Ancient Control Room",
    "farmFocus": "Кач x4 | Спойл: все C-ресурсы | Дроп: заточки C и Босс Core Susceptor",
    "packSize": 4,
    "minLvl": 21,
    "recLvl": "21–30",
    "tile": "tile_cruma",
    "reqBoss": "boss_turek",
    "storyHint": "Пачки x4 для кача и заточек C. С Босса Core Susceptor падает готовый C-шмот.",
    "mobs": [
      {
        "id": "cruma_control_mob",
        "name": "Krator",
        "lvl": 27,
        "sprite": "mob_karik",
        "maxHp": 1771,
        "pAtk": 131,
        "pDef": 102,
        "mDef": 86,
        "atkSpd": 331,
        "exp": 986,
        "adena": {
          "min": 554,
          "max": 859
        },
        "drops": [
          {
            "itemId": "eac",
            "chance": 0.11,
            "min": 1,
            "max": 1
          },
          {
            "itemId": "ewc",
            "chance": 0.06,
            "min": 1,
            "max": 1
          },
          {
            "itemId": "key_weapon_c",
            "chance": 0.1,
            "min": 1,
            "max": 1
          },
          {
            "itemId": "key_armor_c",
            "chance": 0.1,
            "min": 1,
            "max": 1
          }
        ],
        "spoil": [
          {
            "itemId": "res_mithril",
            "chance": 0.72,
            "min": 2,
            "max": 3
          },
          {
            "itemId": "res_stone_purity",
            "chance": 0.7,
            "min": 1,
            "max": 3
          },
          {
            "itemId": "res_iron",
            "chance": 0.75,
            "min": 3,
            "max": 5
          },
          {
            "itemId": "res_coal",
            "chance": 0.75,
            "min": 3,
            "max": 5
          }
        ]
      }
    ],
    "boss": {
      "id": "boss_core",
      "name": "Core Susceptor",
      "lvl": 30,
      "sprite": "mob_golem",
      "maxHp": 6800,
      "pAtk": 155,
      "pDef": 125,
      "mDef": 105,
      "atkSpd": 335,
      "exp": 6200,
      "adena": {
        "min": 6500,
        "max": 9800
      },
      "unlocksCity": "Dragon Valley",
      "drops": [
        {
          "itemId": "ewc",
          "chance": 1,
          "min": 1,
          "max": 1
        },
        {
          "itemId": "eac",
          "chance": 1,
          "min": 1,
          "max": 2
        },
        {
          "itemId": "rec_sword_c",
          "chance": 0.65,
          "min": 1,
          "max": 1
        },
        {
          "itemId": "sword_c",
          "chance": 0.18,
          "min": 1,
          "max": 1
        },
        {
          "itemId": "robe_chest_c",
          "chance": 0.18,
          "min": 1,
          "max": 1
        }
      ]
    }
  },
  {
    "id": "dv_death_pass",
    "city": "Dragon Valley",
    "name": "Death Pass",
    "farmFocus": "Спойл: Oriharukon, Adamantite, рец. Oriharukon Bar | Дроп: B-бижутерия",
    "packSize": 1,
    "minLvl": 31,
    "recLvl": "31–40",
    "tile": "tile_dragon_valley",
    "reqBoss": "boss_core",
    "storyHint": "Долина Смерти — ключевой спойл Oriharukon Ore и Adamantite, в дропе B-бижутерия.",
    "mobs": [
      {
        "id": "dv_death_pass_mob",
        "name": "Wyrm",
        "lvl": 31,
        "sprite": "mob_orc",
        "maxHp": 2700,
        "pAtk": 165,
        "pDef": 128,
        "mDef": 109,
        "atkSpd": 295,
        "exp": 1550,
        "adena": {
          "min": 920,
          "max": 1426
        },
        "drops": [
          {
            "itemId": "key_jewel_b",
            "chance": 0.22,
            "min": 1,
            "max": 2
          },
          {
            "itemId": "rec_necklace_b",
            "chance": 0.012,
            "min": 1,
            "max": 1
          },
          {
            "itemId": "rec_earring_b",
            "chance": 0.012,
            "min": 1,
            "max": 1
          },
          {
            "itemId": "rec_ring_b",
            "chance": 0.012,
            "min": 1,
            "max": 1
          }
        ],
        "spoil": [
          {
            "itemId": "res_oriharukon",
            "chance": 0.78,
            "min": 1,
            "max": 3
          },
          {
            "itemId": "res_adamantite",
            "chance": 0.75,
            "min": 1,
            "max": 3
          },
          {
            "itemId": "res_stone_purity",
            "chance": 0.68,
            "min": 2,
            "max": 3
          },
          {
            "itemId": "rec_oriharukon_bar",
            "chance": 0.03,
            "min": 1,
            "max": 1
          }
        ]
      }
    ]
  },
  {
    "id": "dv_academy",
    "city": "Dragon Valley",
    "name": "Hardin's Private Academy",
    "farmFocus": "Спойл: Mithril, Silver, Iron, Coal | Дроп: куски и рецепты B-брони и роб",
    "packSize": 2,
    "minLvl": 31,
    "recLvl": "31–40",
    "tile": "tile_dragon_valley",
    "reqBoss": "boss_core",
    "storyHint": "Академия Хардина: дроп кусков и рецептов Blue Wolf и Avadon сетов.",
    "mobs": [
      {
        "id": "dv_academy_mob",
        "name": "Guardian Basilisk",
        "lvl": 33,
        "sprite": "mob_skeleton",
        "maxHp": 3186,
        "pAtk": 195,
        "pDef": 151,
        "mDef": 128,
        "atkSpd": 307,
        "exp": 1829,
        "adena": {
          "min": 1086,
          "max": 1683
        },
        "drops": [
          {
            "itemId": "key_armor_b",
            "chance": 0.24,
            "min": 1,
            "max": 2
          },
          {
            "itemId": "rec_helmet_b",
            "chance": 0.012,
            "min": 1,
            "max": 1
          },
          {
            "itemId": "rec_armor_b",
            "chance": 0.012,
            "min": 1,
            "max": 1
          },
          {
            "itemId": "rec_legs_b",
            "chance": 0.012,
            "min": 1,
            "max": 1
          },
          {
            "itemId": "rec_gloves_b",
            "chance": 0.012,
            "min": 1,
            "max": 1
          },
          {
            "itemId": "rec_boots_b",
            "chance": 0.012,
            "min": 1,
            "max": 1
          },
          {
            "itemId": "rec_robe_chest_b",
            "chance": 0.012,
            "min": 1,
            "max": 1
          },
          {
            "itemId": "rec_robe_legs_b",
            "chance": 0.012,
            "min": 1,
            "max": 1
          }
        ],
        "spoil": [
          {
            "itemId": "res_mithril",
            "chance": 0.75,
            "min": 2,
            "max": 4
          },
          {
            "itemId": "res_silver",
            "chance": 0.75,
            "min": 2,
            "max": 4
          },
          {
            "itemId": "res_iron",
            "chance": 0.78,
            "min": 3,
            "max": 5
          },
          {
            "itemId": "res_coal",
            "chance": 0.78,
            "min": 3,
            "max": 5
          }
        ]
      }
    ]
  },
  {
    "id": "dv_watchpost",
    "city": "Dragon Valley",
    "name": "Antharas Watchpost",
    "farmFocus": "Спойл: Oriharukon, Adamantite, Stone of Purity | Дроп: куски и рецепты B-оружия",
    "packSize": 3,
    "minLvl": 31,
    "recLvl": "31–40",
    "tile": "tile_dragon_valley",
    "reqBoss": "boss_core",
    "storyHint": "Застава Антараса: куски и рецепты B-оружия в дропе и редкие руды в спойле.",
    "mobs": [
      {
        "id": "dv_watchpost_mob",
        "name": "Cave Maiden",
        "lvl": 35,
        "sprite": "mob_golem",
        "maxHp": 3672,
        "pAtk": 224,
        "pDef": 174,
        "mDef": 148,
        "atkSpd": 319,
        "exp": 2108,
        "adena": {
          "min": 1251,
          "max": 1939
        },
        "drops": [
          {
            "itemId": "key_weapon_b",
            "chance": 0.24,
            "min": 1,
            "max": 2
          },
          {
            "itemId": "rec_sword_b",
            "chance": 0.012,
            "min": 1,
            "max": 1
          },
          {
            "itemId": "rec_bow_b",
            "chance": 0.012,
            "min": 1,
            "max": 1
          },
          {
            "itemId": "rec_staff_b",
            "chance": 0.012,
            "min": 1,
            "max": 1
          },
          {
            "itemId": "rec_shield_b",
            "chance": 0.012,
            "min": 1,
            "max": 1
          },
          {
            "itemId": "ewb",
            "chance": 0.04,
            "min": 1,
            "max": 1
          }
        ],
        "spoil": [
          {
            "itemId": "res_oriharukon",
            "chance": 0.8,
            "min": 2,
            "max": 3
          },
          {
            "itemId": "res_adamantite",
            "chance": 0.76,
            "min": 1,
            "max": 3
          },
          {
            "itemId": "res_stone_purity",
            "chance": 0.7,
            "min": 2,
            "max": 3
          }
        ]
      }
    ]
  },
  {
    "id": "dv_heart",
    "city": "Dragon Valley",
    "name": "Heart of Dragon Valley",
    "farmFocus": "Кач x4 | Спойл: все B-ресурсы | Дроп: заточки B и Босс Drake Lord Knoriks",
    "packSize": 4,
    "minLvl": 31,
    "recLvl": "31–40",
    "tile": "tile_dragon_valley",
    "reqBoss": "boss_core",
    "storyHint": "Сердце Долины: пачки x4 для кача и B-заточек. С Босса падает готовое B-оружие и броня.",
    "mobs": [
      {
        "id": "dv_heart_mob",
        "name": "Malruk Succubus",
        "lvl": 37,
        "sprite": "mob_karik",
        "maxHp": 4158,
        "pAtk": 254,
        "pDef": 197,
        "mDef": 168,
        "atkSpd": 331,
        "exp": 2387,
        "adena": {
          "min": 1417,
          "max": 2196
        },
        "drops": [
          {
            "itemId": "eab",
            "chance": 0.11,
            "min": 1,
            "max": 1
          },
          {
            "itemId": "ewb",
            "chance": 0.06,
            "min": 1,
            "max": 1
          },
          {
            "itemId": "key_weapon_b",
            "chance": 0.1,
            "min": 1,
            "max": 1
          },
          {
            "itemId": "key_armor_b",
            "chance": 0.1,
            "min": 1,
            "max": 1
          }
        ],
        "spoil": [
          {
            "itemId": "res_oriharukon",
            "chance": 0.72,
            "min": 2,
            "max": 3
          },
          {
            "itemId": "res_adamantite",
            "chance": 0.72,
            "min": 2,
            "max": 3
          },
          {
            "itemId": "res_mithril",
            "chance": 0.75,
            "min": 2,
            "max": 4
          },
          {
            "itemId": "res_stone_purity",
            "chance": 0.7,
            "min": 2,
            "max": 3
          }
        ]
      }
    ],
    "boss": {
      "id": "boss_knoriks",
      "name": "Drake Lord Knoriks",
      "lvl": 40,
      "sprite": "mob_karik",
      "maxHp": 17500,
      "pAtk": 285,
      "pDef": 225,
      "mDef": 195,
      "atkSpd": 350,
      "exp": 16500,
      "adena": {
        "min": 17000,
        "max": 25000
      },
      "unlocksCity": "Aden",
      "drops": [
        {
          "itemId": "ewb",
          "chance": 1,
          "min": 1,
          "max": 1
        },
        {
          "itemId": "eab",
          "chance": 1,
          "min": 1,
          "max": 2
        },
        {
          "itemId": "rec_sword_b",
          "chance": 0.65,
          "min": 1,
          "max": 1
        },
        {
          "itemId": "bow_b",
          "chance": 0.18,
          "min": 1,
          "max": 1
        },
        {
          "itemId": "armor_b",
          "chance": 0.18,
          "min": 1,
          "max": 1
        }
      ]
    }
  },
  {
    "id": "aden_enchanted",
    "city": "Aden",
    "name": "Enchanted Valley",
    "farmFocus": "Спойл: Mold Glue, Mold Lubricant, рец. Artisan Frame | Дроп: A-бижутерия",
    "packSize": 1,
    "minLvl": 41,
    "recLvl": "41–50",
    "tile": "tile_aden",
    "reqBoss": "boss_knoriks",
    "storyHint": "Волшебная Долина — главный спойл Mold Glue и Mold Lubricant для крафта A-вещей.",
    "mobs": [
      {
        "id": "aden_enchanted_mob",
        "name": "Satyr Elder",
        "lvl": 41,
        "sprite": "mob_orc",
        "maxHp": 5800,
        "pAtk": 295,
        "pDef": 230,
        "mDef": 196,
        "atkSpd": 295,
        "exp": 3600,
        "adena": {
          "min": 2200,
          "max": 3410
        },
        "drops": [
          {
            "itemId": "key_jewel_a",
            "chance": 0.22,
            "min": 1,
            "max": 2
          },
          {
            "itemId": "rec_necklace_a",
            "chance": 0.01,
            "min": 1,
            "max": 1
          },
          {
            "itemId": "rec_earring_a",
            "chance": 0.01,
            "min": 1,
            "max": 1
          },
          {
            "itemId": "rec_ring_a",
            "chance": 0.01,
            "min": 1,
            "max": 1
          }
        ],
        "spoil": [
          {
            "itemId": "res_mold_glue",
            "chance": 0.78,
            "min": 1,
            "max": 3
          },
          {
            "itemId": "res_mold_lube",
            "chance": 0.75,
            "min": 1,
            "max": 3
          },
          {
            "itemId": "res_varnish",
            "chance": 0.75,
            "min": 3,
            "max": 5
          },
          {
            "itemId": "rec_artisan_frame",
            "chance": 0.03,
            "min": 1,
            "max": 1
          }
        ]
      }
    ]
  },
  {
    "id": "aden_blazing",
    "city": "Aden",
    "name": "Blazing Swamp",
    "farmFocus": "Спойл: Varnish, Stem, Coal, Adamantite | Дроп: куски и рецепты A-брони и роб",
    "packSize": 2,
    "minLvl": 41,
    "recLvl": "41–50",
    "tile": "tile_aden",
    "reqBoss": "boss_knoriks",
    "storyHint": "Раскалённые Топи: дроп кусков и рецептов Majestic и Dark Crystal сетов.",
    "mobs": [
      {
        "id": "aden_blazing_mob",
        "name": "Hames Orc Shaman",
        "lvl": 43,
        "sprite": "mob_skeleton",
        "maxHp": 6844,
        "pAtk": 348,
        "pDef": 271,
        "mDef": 231,
        "atkSpd": 307,
        "exp": 4248,
        "adena": {
          "min": 2596,
          "max": 4024
        },
        "drops": [
          {
            "itemId": "key_armor_a",
            "chance": 0.24,
            "min": 1,
            "max": 2
          },
          {
            "itemId": "rec_helmet_a",
            "chance": 0.01,
            "min": 1,
            "max": 1
          },
          {
            "itemId": "rec_armor_a",
            "chance": 0.01,
            "min": 1,
            "max": 1
          },
          {
            "itemId": "rec_legs_a",
            "chance": 0.01,
            "min": 1,
            "max": 1
          },
          {
            "itemId": "rec_gloves_a",
            "chance": 0.01,
            "min": 1,
            "max": 1
          },
          {
            "itemId": "rec_boots_a",
            "chance": 0.01,
            "min": 1,
            "max": 1
          },
          {
            "itemId": "rec_robe_chest_a",
            "chance": 0.01,
            "min": 1,
            "max": 1
          },
          {
            "itemId": "rec_robe_legs_a",
            "chance": 0.01,
            "min": 1,
            "max": 1
          }
        ],
        "spoil": [
          {
            "itemId": "res_adamantite",
            "chance": 0.76,
            "min": 2,
            "max": 3
          },
          {
            "itemId": "res_varnish",
            "chance": 0.8,
            "min": 3,
            "max": 5
          },
          {
            "itemId": "res_stem",
            "chance": 0.8,
            "min": 4,
            "max": 7
          },
          {
            "itemId": "res_coal",
            "chance": 0.8,
            "min": 3,
            "max": 6
          }
        ]
      }
    ]
  },
  {
    "id": "aden_toi_lower",
    "city": "Aden",
    "name": "Tower of Insolence Lower",
    "farmFocus": "Спойл: Oriharukon, Mithril, Stone of Purity | Дроп: куски и рецепты A-оружия",
    "packSize": 3,
    "minLvl": 41,
    "recLvl": "41–50",
    "tile": "tile_aden",
    "reqBoss": "boss_knoriks",
    "storyHint": "Нижние этажи Башни Дерзости: куски и рецепты A-оружия и щита.",
    "mobs": [
      {
        "id": "aden_toi_lower_mob",
        "name": "Platinum Tribe Warrior",
        "lvl": 45,
        "sprite": "mob_golem",
        "maxHp": 7888,
        "pAtk": 401,
        "pDef": 313,
        "mDef": 266,
        "atkSpd": 319,
        "exp": 4896,
        "adena": {
          "min": 2992,
          "max": 4638
        },
        "drops": [
          {
            "itemId": "key_weapon_a",
            "chance": 0.24,
            "min": 1,
            "max": 2
          },
          {
            "itemId": "rec_sword_a",
            "chance": 0.01,
            "min": 1,
            "max": 1
          },
          {
            "itemId": "rec_bow_a",
            "chance": 0.01,
            "min": 1,
            "max": 1
          },
          {
            "itemId": "rec_staff_a",
            "chance": 0.01,
            "min": 1,
            "max": 1
          },
          {
            "itemId": "rec_shield_a",
            "chance": 0.01,
            "min": 1,
            "max": 1
          },
          {
            "itemId": "ewa",
            "chance": 0.04,
            "min": 1,
            "max": 1
          }
        ],
        "spoil": [
          {
            "itemId": "res_oriharukon",
            "chance": 0.78,
            "min": 2,
            "max": 4
          },
          {
            "itemId": "res_mithril",
            "chance": 0.76,
            "min": 2,
            "max": 4
          },
          {
            "itemId": "res_stone_purity",
            "chance": 0.74,
            "min": 2,
            "max": 4
          }
        ]
      }
    ]
  },
  {
    "id": "aden_toi_hall",
    "city": "Aden",
    "name": "Hall of Angels",
    "farmFocus": "Кач x4 | Спойл: A-ресурсы | Дроп: заточки A и Босс Platinum Guardian Chief",
    "packSize": 4,
    "minLvl": 41,
    "recLvl": "41–50",
    "tile": "tile_aden",
    "reqBoss": "boss_knoriks",
    "storyHint": "Зал Ангелов: кач на пачках x4, заточки A и готовая A-броня/щит с Босса.",
    "mobs": [
      {
        "id": "aden_toi_hall_mob",
        "name": "Guardian Angel",
        "lvl": 47,
        "sprite": "mob_karik",
        "maxHp": 8932,
        "pAtk": 454,
        "pDef": 354,
        "mDef": 301,
        "atkSpd": 331,
        "exp": 5544,
        "adena": {
          "min": 3388,
          "max": 5251
        },
        "drops": [
          {
            "itemId": "eaa",
            "chance": 0.11,
            "min": 1,
            "max": 1
          },
          {
            "itemId": "ewa",
            "chance": 0.06,
            "min": 1,
            "max": 1
          },
          {
            "itemId": "key_weapon_a",
            "chance": 0.1,
            "min": 1,
            "max": 1
          },
          {
            "itemId": "key_armor_a",
            "chance": 0.1,
            "min": 1,
            "max": 1
          }
        ],
        "spoil": [
          {
            "itemId": "res_mold_glue",
            "chance": 0.72,
            "min": 2,
            "max": 3
          },
          {
            "itemId": "res_mold_lube",
            "chance": 0.72,
            "min": 2,
            "max": 3
          },
          {
            "itemId": "res_adamantite",
            "chance": 0.75,
            "min": 2,
            "max": 3
          },
          {
            "itemId": "res_oriharukon",
            "chance": 0.75,
            "min": 2,
            "max": 3
          }
        ]
      }
    ],
    "boss": {
      "id": "boss_baium_guard",
      "name": "Platinum Guardian Chief",
      "lvl": 50,
      "sprite": "mob_golem",
      "maxHp": 42000,
      "pAtk": 480,
      "pDef": 380,
      "mDef": 330,
      "atkSpd": 365,
      "exp": 38000,
      "adena": {
        "min": 42000,
        "max": 60000
      },
      "unlocksCity": "Goddard",
      "drops": [
        {
          "itemId": "ewa",
          "chance": 1,
          "min": 1,
          "max": 1
        },
        {
          "itemId": "eaa",
          "chance": 1,
          "min": 1,
          "max": 2
        },
        {
          "itemId": "rec_armor_a",
          "chance": 0.65,
          "min": 1,
          "max": 1
        },
        {
          "itemId": "shield_a",
          "chance": 0.22,
          "min": 1,
          "max": 1
        },
        {
          "itemId": "robe_chest_a",
          "chance": 0.18,
          "min": 1,
          "max": 1
        }
      ]
    }
  },
  {
    "id": "goddard_ketra",
    "city": "Goddard",
    "name": "Ketra Orc Outpost",
    "farmFocus": "Спойл: стаки Mold Glue/Lube + рец. Maestro Mold | Дроп: топ A-оружие",
    "packSize": 1,
    "minLvl": 51,
    "recLvl": "51–60",
    "tile": "tile_goddard",
    "reqBoss": "boss_baium_guard",
    "storyHint": "Аванпост Кетра: спойл ключевого рецепта Maestro Mold для S-ранга и топ A-рецепты оружия.",
    "mobs": [
      {
        "id": "goddard_ketra_mob",
        "name": "Ketra Commander",
        "lvl": 51,
        "sprite": "mob_orc",
        "maxHp": 11200,
        "pAtk": 470,
        "pDef": 365,
        "mDef": 310,
        "atkSpd": 295,
        "exp": 7600,
        "adena": {
          "min": 4800,
          "max": 7440
        },
        "drops": [
          {
            "itemId": "key_weapon_a",
            "chance": 0.28,
            "min": 1,
            "max": 3
          },
          {
            "itemId": "rec_sword_a",
            "chance": 0.01,
            "min": 1,
            "max": 1
          },
          {
            "itemId": "rec_bow_a",
            "chance": 0.01,
            "min": 1,
            "max": 1
          },
          {
            "itemId": "rec_staff_a",
            "chance": 0.01,
            "min": 1,
            "max": 1
          },
          {
            "itemId": "ewa",
            "chance": 0.06,
            "min": 1,
            "max": 1
          }
        ],
        "spoil": [
          {
            "itemId": "res_mold_glue",
            "chance": 0.82,
            "min": 2,
            "max": 4
          },
          {
            "itemId": "res_mold_lube",
            "chance": 0.82,
            "min": 2,
            "max": 4
          },
          {
            "itemId": "res_adamantite",
            "chance": 0.78,
            "min": 2,
            "max": 4
          },
          {
            "itemId": "rec_maestro_mold",
            "chance": 0.03,
            "min": 1,
            "max": 1
          }
        ]
      }
    ]
  },
  {
    "id": "goddard_varka",
    "city": "Goddard",
    "name": "Varka Silenos Barracks",
    "farmFocus": "Спойл: Oriharukon, Mithril, Purity | Дроп: топ A-броня и куски S-бижи",
    "packSize": 2,
    "minLvl": 51,
    "recLvl": "51–60",
    "tile": "tile_goddard",
    "reqBoss": "boss_baium_guard",
    "storyHint": "Казармы Варка: повышенный дроп кусков A-брони, заточек A и первые куски S-бижутерии.",
    "mobs": [
      {
        "id": "goddard_varka_mob",
        "name": "Varka Prophet",
        "lvl": 53,
        "sprite": "mob_skeleton",
        "maxHp": 13216,
        "pAtk": 555,
        "pDef": 431,
        "mDef": 366,
        "atkSpd": 307,
        "exp": 8968,
        "adena": {
          "min": 5664,
          "max": 8779
        },
        "drops": [
          {
            "itemId": "key_armor_a",
            "chance": 0.28,
            "min": 1,
            "max": 3
          },
          {
            "itemId": "rec_armor_a",
            "chance": 0.01,
            "min": 1,
            "max": 1
          },
          {
            "itemId": "rec_robe_chest_a",
            "chance": 0.01,
            "min": 1,
            "max": 1
          },
          {
            "itemId": "eaa",
            "chance": 0.08,
            "min": 1,
            "max": 1
          },
          {
            "itemId": "key_jewel_s",
            "chance": 0.1,
            "min": 1,
            "max": 1
          }
        ],
        "spoil": [
          {
            "itemId": "res_oriharukon",
            "chance": 0.82,
            "min": 2,
            "max": 4
          },
          {
            "itemId": "res_mithril",
            "chance": 0.8,
            "min": 3,
            "max": 5
          },
          {
            "itemId": "res_stone_purity",
            "chance": 0.78,
            "min": 2,
            "max": 4
          }
        ]
      }
    ]
  },
  {
    "id": "goddard_springs",
    "city": "Goddard",
    "name": "Hot Springs",
    "farmFocus": "Спойл: базовые ресурсы x3–x8 (Iron, Silver, Coal, Varnish, Stem) | Дроп: A-бижа",
    "packSize": 3,
    "minLvl": 51,
    "recLvl": "51–60",
    "tile": "tile_goddard",
    "reqBoss": "boss_baium_guard",
    "storyHint": "Горячие Источники: рай для спойлера — крупные стаки базовых ресурсов для крафта S-форм.",
    "mobs": [
      {
        "id": "goddard_springs_mob",
        "name": "Hot Springs Yeti",
        "lvl": 55,
        "sprite": "mob_golem",
        "maxHp": 15232,
        "pAtk": 639,
        "pDef": 496,
        "mDef": 422,
        "atkSpd": 319,
        "exp": 10336,
        "adena": {
          "min": 6528,
          "max": 10118
        },
        "drops": [
          {
            "itemId": "key_jewel_a",
            "chance": 0.26,
            "min": 1,
            "max": 2
          },
          {
            "itemId": "rec_necklace_a",
            "chance": 0.01,
            "min": 1,
            "max": 1
          },
          {
            "itemId": "ewa",
            "chance": 0.06,
            "min": 1,
            "max": 1
          },
          {
            "itemId": "eaa",
            "chance": 0.09,
            "min": 1,
            "max": 1
          }
        ],
        "spoil": [
          {
            "itemId": "res_iron",
            "chance": 0.85,
            "min": 4,
            "max": 7
          },
          {
            "itemId": "res_silver",
            "chance": 0.82,
            "min": 3,
            "max": 6
          },
          {
            "itemId": "res_coal",
            "chance": 0.85,
            "min": 4,
            "max": 7
          },
          {
            "itemId": "res_varnish",
            "chance": 0.82,
            "min": 3,
            "max": 6
          },
          {
            "itemId": "res_stem",
            "chance": 0.85,
            "min": 4,
            "max": 8
          }
        ]
      }
    ]
  },
  {
    "id": "goddard_forge",
    "city": "Goddard",
    "name": "Forge of the Gods",
    "farmFocus": "Кач x4 | Спойл: S-подготовка | Дроп: заточки A и Босс Lord of Flames Ember",
    "packSize": 4,
    "minLvl": 51,
    "recLvl": "51–60",
    "tile": "tile_goddard",
    "reqBoss": "boss_baium_guard",
    "storyHint": "Кузница Богов: быстрый кач на пачках x4, заточки A и готовое A-оружие с Босса Эмбера.",
    "mobs": [
      {
        "id": "goddard_forge_mob",
        "name": "Lavastone Golem",
        "lvl": 57,
        "sprite": "mob_karik",
        "maxHp": 17248,
        "pAtk": 724,
        "pDef": 562,
        "mDef": 478,
        "atkSpd": 331,
        "exp": 11704,
        "adena": {
          "min": 7392,
          "max": 11458
        },
        "drops": [
          {
            "itemId": "eaa",
            "chance": 0.14,
            "min": 1,
            "max": 1
          },
          {
            "itemId": "ewa",
            "chance": 0.08,
            "min": 1,
            "max": 1
          },
          {
            "itemId": "key_weapon_s",
            "chance": 0.08,
            "min": 1,
            "max": 1
          },
          {
            "itemId": "key_armor_s",
            "chance": 0.08,
            "min": 1,
            "max": 1
          }
        ],
        "spoil": [
          {
            "itemId": "res_mold_lube",
            "chance": 0.78,
            "min": 2,
            "max": 4
          },
          {
            "itemId": "res_mold_glue",
            "chance": 0.78,
            "min": 2,
            "max": 4
          },
          {
            "itemId": "res_oriharukon",
            "chance": 0.78,
            "min": 2,
            "max": 4
          },
          {
            "itemId": "res_adamantite",
            "chance": 0.78,
            "min": 2,
            "max": 4
          }
        ]
      }
    ],
    "boss": {
      "id": "boss_ember",
      "name": "Lord of Flames Ember",
      "lvl": 60,
      "sprite": "mob_karik",
      "maxHp": 92000,
      "pAtk": 760,
      "pDef": 590,
      "mDef": 510,
      "atkSpd": 380,
      "exp": 82000,
      "adena": {
        "min": 90000,
        "max": 130000
      },
      "unlocksCity": "Imperial Tomb",
      "drops": [
        {
          "itemId": "ewa",
          "chance": 1,
          "min": 1,
          "max": 2
        },
        {
          "itemId": "eaa",
          "chance": 1,
          "min": 1,
          "max": 2
        },
        {
          "itemId": "rec_maestro_mold",
          "chance": 0.75,
          "min": 1,
          "max": 1
        },
        {
          "itemId": "sword_a",
          "chance": 0.22,
          "min": 1,
          "max": 1
        },
        {
          "itemId": "staff_a",
          "chance": 0.22,
          "min": 1,
          "max": 1
        }
      ]
    }
  },
  {
    "id": "it_pillars",
    "city": "Imperial Tomb",
    "name": "Pillars of Sacrifice",
    "farmFocus": "Спойл: Mold Lube, Mold Glue, Oriharukon, рец. Maestro Mold | Дроп: S-бижутерия",
    "packSize": 1,
    "minLvl": 61,
    "recLvl": "61–70",
    "tile": "tile_imperial",
    "reqBoss": "boss_ember",
    "storyHint": "Колонны Жертвоприношений: спойл топ-ресурсов для Maestro Mold и дроп Tateossian бижутерии.",
    "mobs": [
      {
        "id": "it_pillars_mob",
        "name": "Grave Scarab",
        "lvl": 61,
        "sprite": "mob_orc",
        "maxHp": 21000,
        "pAtk": 740,
        "pDef": 570,
        "mDef": 485,
        "atkSpd": 295,
        "exp": 15500,
        "adena": {
          "min": 10200,
          "max": 15810
        },
        "drops": [
          {
            "itemId": "key_jewel_s",
            "chance": 0.22,
            "min": 1,
            "max": 2
          },
          {
            "itemId": "rec_necklace_s",
            "chance": 0.008,
            "min": 1,
            "max": 1
          },
          {
            "itemId": "rec_earring_s",
            "chance": 0.008,
            "min": 1,
            "max": 1
          },
          {
            "itemId": "rec_ring_s",
            "chance": 0.008,
            "min": 1,
            "max": 1
          }
        ],
        "spoil": [
          {
            "itemId": "res_mold_lube",
            "chance": 0.85,
            "min": 2,
            "max": 5
          },
          {
            "itemId": "res_mold_glue",
            "chance": 0.85,
            "min": 2,
            "max": 5
          },
          {
            "itemId": "res_oriharukon",
            "chance": 0.8,
            "min": 2,
            "max": 4
          },
          {
            "itemId": "rec_maestro_mold",
            "chance": 0.03,
            "min": 1,
            "max": 1
          }
        ]
      }
    ]
  },
  {
    "id": "it_sepulchers",
    "city": "Imperial Tomb",
    "name": "Four Sepulchers",
    "farmFocus": "Спойл: Adamantite, Varnish, Stem, Coal | Дроп: куски и рецепты S-брони и роб",
    "packSize": 2,
    "minLvl": 61,
    "recLvl": "61–70",
    "tile": "tile_imperial",
    "reqBoss": "boss_ember",
    "storyHint": "Четыре Гробницы: дроп кусков и рецептов Imperial Crusader и Major Arcana сетов.",
    "mobs": [
      {
        "id": "it_sepulchers_mob",
        "name": "Sepulcher Archon",
        "lvl": 63,
        "sprite": "mob_skeleton",
        "maxHp": 24780,
        "pAtk": 873,
        "pDef": 673,
        "mDef": 572,
        "atkSpd": 307,
        "exp": 18290,
        "adena": {
          "min": 12036,
          "max": 18656
        },
        "drops": [
          {
            "itemId": "key_armor_s",
            "chance": 0.24,
            "min": 1,
            "max": 2
          },
          {
            "itemId": "rec_helmet_s",
            "chance": 0.008,
            "min": 1,
            "max": 1
          },
          {
            "itemId": "rec_armor_s",
            "chance": 0.008,
            "min": 1,
            "max": 1
          },
          {
            "itemId": "rec_legs_s",
            "chance": 0.008,
            "min": 1,
            "max": 1
          },
          {
            "itemId": "rec_gloves_s",
            "chance": 0.008,
            "min": 1,
            "max": 1
          },
          {
            "itemId": "rec_boots_s",
            "chance": 0.008,
            "min": 1,
            "max": 1
          },
          {
            "itemId": "rec_robe_chest_s",
            "chance": 0.008,
            "min": 1,
            "max": 1
          },
          {
            "itemId": "rec_robe_legs_s",
            "chance": 0.008,
            "min": 1,
            "max": 1
          }
        ],
        "spoil": [
          {
            "itemId": "res_adamantite",
            "chance": 0.82,
            "min": 2,
            "max": 4
          },
          {
            "itemId": "res_varnish",
            "chance": 0.85,
            "min": 4,
            "max": 7
          },
          {
            "itemId": "res_stem",
            "chance": 0.85,
            "min": 5,
            "max": 9
          },
          {
            "itemId": "res_coal",
            "chance": 0.85,
            "min": 4,
            "max": 8
          }
        ]
      }
    ]
  },
  {
    "id": "it_shrine",
    "city": "Imperial Tomb",
    "name": "Shrine of Loyalty",
    "farmFocus": "Спойл: Mithril, Stone of Purity, Iron, Silver | Дроп: куски и рецепты S-оружия",
    "packSize": 3,
    "minLvl": 61,
    "recLvl": "61–70",
    "tile": "tile_imperial",
    "reqBoss": "boss_ember",
    "storyHint": "Святилище Верности: куски и рецепты Forgotten Blade, Draconic Bow и Arcana Mace.",
    "mobs": [
      {
        "id": "it_shrine_mob",
        "name": "Shrine Knight",
        "lvl": 65,
        "sprite": "mob_golem",
        "maxHp": 28560,
        "pAtk": 1006,
        "pDef": 775,
        "mDef": 659,
        "atkSpd": 319,
        "exp": 21080,
        "adena": {
          "min": 13872,
          "max": 21502
        },
        "drops": [
          {
            "itemId": "key_weapon_s",
            "chance": 0.24,
            "min": 1,
            "max": 2
          },
          {
            "itemId": "rec_sword_s",
            "chance": 0.008,
            "min": 1,
            "max": 1
          },
          {
            "itemId": "rec_bow_s",
            "chance": 0.008,
            "min": 1,
            "max": 1
          },
          {
            "itemId": "rec_staff_s",
            "chance": 0.008,
            "min": 1,
            "max": 1
          },
          {
            "itemId": "rec_shield_s",
            "chance": 0.008,
            "min": 1,
            "max": 1
          },
          {
            "itemId": "ews",
            "chance": 0.04,
            "min": 1,
            "max": 1
          }
        ],
        "spoil": [
          {
            "itemId": "res_mithril",
            "chance": 0.82,
            "min": 3,
            "max": 5
          },
          {
            "itemId": "res_stone_purity",
            "chance": 0.8,
            "min": 2,
            "max": 4
          },
          {
            "itemId": "res_iron",
            "chance": 0.85,
            "min": 4,
            "max": 7
          },
          {
            "itemId": "res_silver",
            "chance": 0.82,
            "min": 3,
            "max": 6
          }
        ]
      }
    ]
  },
  {
    "id": "it_hall",
    "city": "Imperial Tomb",
    "name": "Hall of Halisha",
    "farmFocus": "Кач x4 | Спойл: элитные S-ресурсы | Дроп: заточки S и Босс Scarlet van Halisha",
    "packSize": 4,
    "minLvl": 61,
    "recLvl": "61–70",
    "tile": "tile_imperial",
    "reqBoss": "boss_ember",
    "storyHint": "Финальная арена: пачки x4, заточки S и готовое S-оружие/броня со Scarlet van Halisha.",
    "mobs": [
      {
        "id": "it_hall_mob",
        "name": "Ashuras Blood Lord",
        "lvl": 67,
        "sprite": "mob_karik",
        "maxHp": 32340,
        "pAtk": 1140,
        "pDef": 878,
        "mDef": 746,
        "atkSpd": 331,
        "exp": 23870,
        "adena": {
          "min": 15708,
          "max": 24347
        },
        "drops": [
          {
            "itemId": "eas",
            "chance": 0.11,
            "min": 1,
            "max": 1
          },
          {
            "itemId": "ews",
            "chance": 0.06,
            "min": 1,
            "max": 1
          },
          {
            "itemId": "key_weapon_s",
            "chance": 0.1,
            "min": 1,
            "max": 1
          },
          {
            "itemId": "key_armor_s",
            "chance": 0.1,
            "min": 1,
            "max": 1
          }
        ],
        "spoil": [
          {
            "itemId": "res_mold_lube",
            "chance": 0.8,
            "min": 2,
            "max": 4
          },
          {
            "itemId": "res_mold_glue",
            "chance": 0.8,
            "min": 2,
            "max": 4
          },
          {
            "itemId": "res_oriharukon",
            "chance": 0.8,
            "min": 2,
            "max": 4
          },
          {
            "itemId": "res_adamantite",
            "chance": 0.8,
            "min": 2,
            "max": 4
          }
        ]
      }
    ],
    "boss": {
      "id": "boss_halisha",
      "name": "Scarlet van Halisha",
      "lvl": 70,
      "sprite": "mob_karik",
      "maxHp": 195000,
      "pAtk": 1180,
      "pDef": 920,
      "mDef": 810,
      "atkSpd": 400,
      "exp": 180000,
      "adena": {
        "min": 210000,
        "max": 300000
      },
      "unlocksCity": "Legend",
      "drops": [
        {
          "itemId": "ews",
          "chance": 1,
          "min": 1,
          "max": 2
        },
        {
          "itemId": "eas",
          "chance": 1,
          "min": 1,
          "max": 2
        },
        {
          "itemId": "rec_sword_s",
          "chance": 0.65,
          "min": 1,
          "max": 1
        },
        {
          "itemId": "sword_s",
          "chance": 0.18,
          "min": 1,
          "max": 1
        },
        {
          "itemId": "armor_s",
          "chance": 0.18,
          "min": 1,
          "max": 1
        }
      ]
    }
  }
];
