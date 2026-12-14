/* 1.9.2 | Song seconds. director.flashbacks.plates selects the stencil for each exposure. */
window.TIMELINE={
  "version": "1.9.2",
  "duration": 169.919979,
  "music": "assets/bgm.mp3",
  "settings": {
    "volume": 0.75,
    "lyricFontScale": 1,
    "eq": {
      "lo": 0,
      "mid": 0,
      "hi": 0
    },
    "intro": {},
    "endRoll": {
      "snowSeconds": 1
    },
    "signalAutomation": {
      "intro": [
        {
          "t": 0,
          "tracking": 0.25,
          "restoration": 0.2
        },
        {
          "t": 1.5,
          "tracking": 0.75,
          "restoration": 1
        }
      ],
      "sustain": {
        "tracking": 0.75,
        "restoration": 1
      },
      "outro": [
        {
          "t": 168.919979,
          "tracking": 0.75,
          "restoration": 1
        },
        {
          "t": 169.919979,
          "tracking": 0,
          "restoration": 0.15
        }
      ]
    }
  },
  "cassette": {
    "title": "RITSU",
    "subtitle": "GLASS IN MY TEETH",
    "decal": "assets/ui/ritsu-tape-decal.svg"
  },
  "scenes": [
    {
      "start": 0,
      "end": 169.919979,
      "stage": "performance"
    }
  ],
  "lyrics": window.WrathLyrics,
  "sections": [
    {
      "id": "intro",
      "start": 0,
      "end": 9
    },
    {
      "id": "verse1",
      "start": 9,
      "end": 24
    },
    {
      "id": "pre1",
      "start": 24,
      "end": 32.5
    },
    {
      "id": "chorus1",
      "start": 32.5,
      "end": 45
    },
    {
      "id": "solo1",
      "start": 45,
      "end": 53
    },
    {
      "id": "verse2",
      "start": 53,
      "end": 72
    },
    {
      "id": "pre2",
      "start": 72,
      "end": 80
    },
    {
      "id": "chorus2",
      "start": 80,
      "end": 93
    },
    {
      "id": "solo2",
      "start": 93,
      "end": 98
    },
    {
      "id": "solo-build",
      "start": 98,
      "end": 101
    },
    {
      "id": "bridge",
      "start": 101,
      "end": 121
    },
    {
      "id": "flashback",
      "start": 121,
      "end": 123
    },
    {
      "id": "flashback-fast",
      "start": 123,
      "end": 125
    },
    {
      "id": "cadenza",
      "start": 125,
      "end": 143
    },
    {
      "id": "chorus-final",
      "start": 143,
      "end": 156
    },
    {
      "id": "six-beat",
      "start": 156,
      "end": 157
    },
    {
      "id": "solo-outro",
      "start": 157,
      "end": 169.919979
    }
  ],
  "flashImages": {
    "care": "../assets/cg/v112/care.png",
    "distance": "../assets/cg/v112/distance.png",
    "anger": "../assets/cg/v112/anger.png",
    "rescue": "../assets/cg/v112/rescue.png",
    "street-crowd": "../assets/cg/v140/street-crowd.png",
    "room-cage": "../assets/cg/v130/room-cage.png",
    "crowd-night": "../assets/cg/v130/crowd-night.png",
    "roof-dusk": "../assets/cg/v130/roof-dusk.png",
    "vacant": "../assets/cg/v150/vacant.png",
    "threshold": "../assets/cg/v150/threshold.png",
    "arrival": "../assets/cg/v150/arrival.png",
    "lift": "../assets/cg/v150/lift.png",
    "glass": "../assets/cg/v150/glass.png",
    "wire": "../assets/cg/v150/wire.png",
    "undertow": "../assets/cg/v150/undertow.png",
    "pickup": "../assets/cg/v160/pickup.png",
    "pedal": "../assets/cg/v160/pedal.png",
    "held": "../assets/cg/v180/held.png",
    "cry": "../assets/cg/v160/cry.png",
    "lamp": "../assets/cg/v160/lamp.png",
    "rafters": "../assets/cg/v170/rafters.png",
    "wall": "../assets/cg/v170/wall.png",
    "stalls": "../assets/cg/v170/stalls.png",
    "queue": "../assets/cg/v170/queue.png",
    "dispute": "../assets/cg/v170/dispute.png",
    "disconnect": "../assets/cg/v170/disconnect.png",
    "after": "../assets/cg/v190/after.png"
  },
  "character": {
    "name": "久世律",
    "poses": {
      "cg-profile": "../assets/cg/v130/cg-profile.png",
      "cg-seated": "../assets/cg/v130/cg-seated.png"
    }
  },
  "director": {
    "version": "1.9.2",
    "cuts": [
      {
        "id": "c0",
        "t": 0,
        "end": 0.05,
        "mode": "black",
        "art": null,
        "black": true
      },
      {
        "id": "c50",
        "t": 0.05,
        "end": 0.27,
        "mode": "print",
        "art": "sticks",
        "group": "pickup-three"
      },
      {
        "id": "c270",
        "t": 0.27,
        "end": 1.34,
        "mode": "print",
        "art": "count",
        "group": "opening-four"
      },
      {
        "id": "c1340",
        "t": 1.34,
        "end": 9.595,
        "mode": "paper",
        "art": "cg-profile",
        "beats": [
          1.34,
          1.635,
          2.345,
          3.48,
          4.05,
          5.18,
          6.32,
          7.465,
          8.035,
          8.165
        ]
      },
      {
        "id": "c9595",
        "t": 9.595,
        "end": 18.875,
        "mode": "bedroom",
        "art": "room-cage"
      },
      {
        "id": "shot-005",
        "t": 18.875,
        "end": 23.975,
        "mode": "walk",
        "art": "crowd-night",
        "walk": true
      },
      {
        "id": "c23975",
        "t": 23.975,
        "end": 24.55,
        "mode": "print",
        "art": "strangers",
        "plate": "notch"
      },
      {
        "id": "c24550",
        "t": 24.55,
        "end": 25.145,
        "mode": "print",
        "art": "cymbal",
        "plate": "horizon"
      },
      {
        "id": "c25145",
        "t": 25.145,
        "end": 28.015,
        "mode": "still",
        "art": "queue",
        "from": 1,
        "to": 1,
        "fx": 0.5,
        "fy": 0.5,
        "dust": true
      },
      {
        "id": "c28015",
        "t": 28.015,
        "end": 29.735,
        "mode": "still",
        "art": "spare",
        "from": 1,
        "to": 1,
        "fx": 0,
        "fy": 0.41
      },
      {
        "id": "c29735",
        "t": 29.735,
        "end": 33.36,
        "mode": "glass",
        "art": "glass",
        "reflection": "pickup",
        "lift": 31.995,
        "fade": 32.995,
        "beats": [
          31.995,
          32.995
        ]
      },
      {
        "id": "c33360",
        "t": 33.36,
        "end": 35.445,
        "mode": "still",
        "art": "cry",
        "from": 1,
        "to": 1,
        "fx": 0.5,
        "fy": 0.5,
        "beats": [
          33.36,
          34.495
        ],
        "typeHits": [
          [
            33.36,
            "SKIN",
            34
          ],
          [
            34,
            "NAME",
            35,
            34.495
          ]
        ]
      },
      {
        "id": "c35445",
        "t": 35.445,
        "end": 36.585,
        "mode": "still",
        "art": "held",
        "from": 1,
        "to": 1.046,
        "fx": 0.67,
        "fy": 0.49
      },
      {
        "id": "c36585",
        "t": 36.585,
        "end": 37.16,
        "mode": "print",
        "art": "ampTop",
        "plate": "skew"
      },
      {
        "id": "c37160",
        "t": 37.16,
        "end": 37.725,
        "mode": "print",
        "art": "mallet",
        "plate": "shard"
      },
      {
        "id": "c37725",
        "t": 37.725,
        "end": 41.735,
        "mode": "still",
        "art": "pickup",
        "from": 1.055,
        "to": 1,
        "fx": 0.67,
        "fy": 0.04,
        "dust": true,
        "beats": [
          37.725,
          38.87,
          40.02,
          41.16
        ]
      },
      {
        "id": "c41735",
        "t": 41.735,
        "end": 43.96,
        "mode": "still",
        "art": "vacant",
        "from": 1.02,
        "to": 1,
        "fx": 0.66,
        "fy": 0.36,
        "dust": true
      },
      {
        "id": "c43960",
        "t": 43.96,
        "end": 44.85,
        "mode": "print",
        "art": "chair"
      },
      {
        "id": "c44850",
        "t": 44.85,
        "end": 47.984,
        "mode": "print",
        "art": "pedal",
        "group": "riff-a"
      },
      {
        "id": "c47984",
        "t": 47.984,
        "end": 49.41,
        "mode": "print",
        "art": "sticks",
        "group": "riff-b"
      },
      {
        "id": "c49410",
        "t": 49.41,
        "end": 51.12,
        "mode": "still",
        "art": "pickup",
        "from": 1,
        "to": 1,
        "dust": true,
        "beats": [
          49.41,
          49.7,
          49.99,
          50.28,
          50.55,
          50.83
        ]
      },
      {
        "id": "c51120",
        "t": 51.12,
        "end": 51.41,
        "mode": "print",
        "art": "disconnect"
      },
      {
        "id": "c51410",
        "t": 51.41,
        "end": 51.56,
        "mode": "print",
        "art": "coil"
      },
      {
        "id": "c51560",
        "t": 51.56,
        "end": 52.7,
        "mode": "print",
        "art": "mallet",
        "group": "roll"
      },
      {
        "id": "c52700",
        "t": 52.7,
        "end": 53,
        "mode": "print",
        "art": "zip"
      },
      {
        "id": "shot-024",
        "t": 53,
        "end": 62.5,
        "mode": "walk",
        "art": "street-crowd",
        "walk": true,
        "beats": [
          53.955,
          55.445,
          57.735,
          59.875
        ]
      },
      {
        "id": "c62500",
        "t": 62.5,
        "end": 65.165,
        "mode": "still",
        "art": "distance",
        "from": 1,
        "to": 1.04,
        "fx": 0.67,
        "fy": 0.61
      },
      {
        "id": "c65165",
        "t": 65.165,
        "end": 66.885,
        "mode": "still",
        "art": "held",
        "from": 1,
        "to": 1,
        "fx": 0.5,
        "fy": 0.5
      },
      {
        "id": "c66885",
        "t": 66.885,
        "end": 68.315,
        "mode": "argument",
        "art": "dispute",
        "beats": [
          67.14,
          67.595,
          68.025
        ]
      },
      {
        "id": "c68315",
        "t": 68.315,
        "end": 68.595,
        "mode": "print",
        "art": "knuckle"
      },
      {
        "id": "c68595",
        "t": 68.595,
        "end": 69.17,
        "mode": "print",
        "art": "demand",
        "negative": true
      },
      {
        "id": "c69170",
        "t": 69.17,
        "end": 71.985,
        "mode": "still",
        "art": "cry",
        "from": 1.065,
        "to": 1,
        "fx": 0.61,
        "fy": 0.51,
        "beats": [
          69.17,
          69.455,
          70.46,
          70.885
        ]
      },
      {
        "id": "c71985",
        "t": 71.985,
        "end": 72.565,
        "mode": "print",
        "art": "left",
        "plate": "hinge"
      },
      {
        "id": "c72565",
        "t": 72.565,
        "end": 73.17,
        "mode": "print",
        "art": "right",
        "plate": "counter"
      },
      {
        "id": "c73170",
        "t": 73.17,
        "end": 74.32,
        "mode": "print",
        "art": "tape",
        "plate": "tide"
      },
      {
        "id": "c74320",
        "t": 74.32,
        "end": 78.04,
        "mode": "still",
        "art": "anger",
        "from": 1.08,
        "to": 1,
        "fx": 0.14,
        "fy": 0.39
      },
      {
        "id": "c78040",
        "t": 78.04,
        "end": 81.41,
        "mode": "glass",
        "art": "glass",
        "reflection": "anger",
        "lift": 80.18,
        "fade": 81.025,
        "beats": [
          80.18,
          81.025
        ]
      },
      {
        "id": "c81410",
        "t": 81.41,
        "end": 81.775,
        "mode": "lettering",
        "art": "undertow",
        "word": "SKIN",
        "strike": 81.41,
        "beats": [
          81.41
        ]
      },
      {
        "id": "c81775",
        "t": 81.775,
        "end": 82.92,
        "mode": "lettering",
        "art": "undertow",
        "word": "NAME",
        "strike": 82.455,
        "beats": [
          81.775,
          82.455
        ]
      },
      {
        "id": "c82920",
        "t": 82.92,
        "end": 85.21,
        "mode": "aftermath",
        "art": "after",
        "replies": [
          84.045,
          84.635
        ],
        "beats": [
          82.92,
          83.605,
          84.045,
          84.635
        ]
      },
      {
        "id": "c85210",
        "t": 85.21,
        "end": 86.36,
        "mode": "still",
        "art": "rain",
        "from": 1,
        "to": 1,
        "fx": 0.98,
        "fy": 0.91
      },
      {
        "id": "c86360",
        "t": 86.36,
        "end": 89.65,
        "mode": "still",
        "art": "rescue",
        "from": 1.045,
        "to": 1,
        "fx": 0.04,
        "fy": 0.38
      },
      {
        "id": "c89650",
        "t": 89.65,
        "end": 91.94,
        "mode": "still",
        "art": "lift",
        "from": 1,
        "to": 1.035,
        "fx": 0.83,
        "fy": 0.78
      },
      {
        "id": "c91940",
        "t": 91.94,
        "end": 92.97,
        "mode": "still",
        "art": "pool",
        "from": 1,
        "to": 1,
        "fx": 0.47,
        "fy": 1
      },
      {
        "id": "c92970",
        "t": 92.97,
        "end": 97.595,
        "mode": "flood",
        "art": "threshold",
        "beats": [
          93.55,
          94.265,
          94.99,
          95.855,
          96.29,
          97.01
        ]
      },
      {
        "id": "c97595",
        "t": 97.595,
        "end": 101.89,
        "mode": "flood",
        "art": "arrival"
      },
      {
        "id": "c101890",
        "t": 101.89,
        "end": 110.625,
        "mode": "still",
        "art": "roof-dusk",
        "from": 1,
        "to": 1.02,
        "fx": 0.42,
        "fy": 0.67
      },
      {
        "id": "c110625",
        "t": 110.625,
        "end": 121.075,
        "mode": "still",
        "art": "wire",
        "from": 1,
        "to": 1,
        "fx": 0.5,
        "fy": 0.5
      },
      {
        "id": "c121075",
        "t": 121.075,
        "end": 123.11,
        "mode": "print",
        "art": "cymbal",
        "group": "main-flashback"
      },
      {
        "id": "c123110",
        "t": 123.11,
        "end": 124.995,
        "mode": "print",
        "art": "dispute",
        "group": "main-fast"
      },
      {
        "id": "c124995",
        "t": 124.995,
        "end": 125.435,
        "mode": "still",
        "art": "vacant",
        "from": 1,
        "to": 1,
        "fx": 0.66,
        "fy": 0.5,
        "solo": "drop"
      },
      {
        "id": "c125435",
        "t": 125.435,
        "end": 130.07,
        "mode": "stage",
        "art": "rafters",
        "solo": "rafters",
        "beats": [
          125.435,
          126.595,
          127.46,
          128.615,
          129.05,
          129.195
        ]
      },
      {
        "id": "c130070",
        "t": 130.07,
        "end": 132.36,
        "mode": "stage",
        "art": "wall",
        "solo": "wall",
        "beats": [
          130.07,
          130.94,
          131.52,
          132.095
        ]
      },
      {
        "id": "c132360",
        "t": 132.36,
        "end": 132.9,
        "mode": "print",
        "art": "stop",
        "solo": "impact"
      },
      {
        "id": "c132900",
        "t": 132.9,
        "end": 133.59,
        "mode": "print",
        "art": "mic",
        "solo": "answer",
        "plate": "echo"
      },
      {
        "id": "c133590",
        "t": 133.59,
        "end": 134.58,
        "mode": "print",
        "art": "disconnect",
        "solo": "silence"
      },
      {
        "id": "c134580",
        "t": 134.58,
        "end": 139.085,
        "mode": "stage",
        "art": "stalls",
        "solo": "stalls",
        "beats": [
          134.58,
          135.6,
          136.77,
          137.355,
          137.935
        ]
      },
      {
        "id": "c139085",
        "t": 139.085,
        "end": 139.383,
        "mode": "still",
        "art": "entry",
        "solo": "return"
      },
      {
        "id": "c139383",
        "t": 139.383,
        "end": 139.833,
        "mode": "still",
        "art": "visitor"
      },
      {
        "id": "c139833",
        "t": 139.833,
        "end": 140.269,
        "mode": "still",
        "art": "lift"
      },
      {
        "id": "c140269",
        "t": 140.269,
        "end": 140.704,
        "mode": "print",
        "art": "tape"
      },
      {
        "id": "c140704",
        "t": 140.704,
        "end": 141.149,
        "mode": "print",
        "art": "lead"
      },
      {
        "id": "c141149",
        "t": 141.149,
        "end": 141.441,
        "mode": "still",
        "art": "mic",
        "dust": true
      },
      {
        "id": "c141441",
        "t": 141.441,
        "end": 141.731,
        "mode": "still",
        "art": "disconnect"
      },
      {
        "id": "c141731",
        "t": 141.731,
        "end": 142.025,
        "mode": "still",
        "art": "reel"
      },
      {
        "id": "c142025",
        "t": 142.025,
        "end": 142.611,
        "mode": "still",
        "art": "dial",
        "beats": [
          142.318
        ]
      },
      {
        "id": "c142611",
        "t": 142.611,
        "end": 143.205,
        "mode": "still",
        "art": "driver"
      },
      {
        "id": "c143205",
        "t": 143.205,
        "end": 155,
        "mode": "headlamp",
        "art": "lamp",
        "ignite": 150.275,
        "full": 152.02
      },
      {
        "id": "c155000",
        "t": 155,
        "end": 156.09,
        "mode": "black",
        "art": null,
        "black": true
      },
      {
        "id": "c156090",
        "t": 156.09,
        "end": 156.955,
        "mode": "print",
        "art": "count",
        "group": "six-beat"
      },
      {
        "id": "c156955",
        "t": 156.955,
        "end": 163.68,
        "mode": "bedroom",
        "art": "room-cage",
        "pullback": {
          "start": 156.955,
          "end": 163.68,
          "from": 1.075,
          "to": 1.015
        }
      },
      {
        "id": "c163680",
        "t": 163.68,
        "end": 166.02,
        "mode": "print",
        "art": "queue",
        "group": "twelve-beat"
      },
      {
        "id": "c166020",
        "t": 166.02,
        "end": 167.46,
        "mode": "print",
        "art": "mic",
        "group": "coda"
      },
      {
        "id": "c167460",
        "t": 167.46,
        "end": 168.225,
        "mode": "headlamp",
        "art": "lamp",
        "fault": [
          [
            167.46,
            0.915
          ],
          [
            167.714,
            0.018
          ],
          [
            167.779,
            0.83
          ],
          [
            167.866,
            0.012
          ],
          [
            167.917,
            0.465
          ],
          [
            167.956,
            0
          ],
          [
            168.047,
            1
          ],
          [
            168.104,
            0.026
          ],
          [
            168.137,
            0
          ]
        ]
      },
      {
        "id": "c168225",
        "t": 168.225,
        "end": 169.919979,
        "mode": "blackout",
        "art": null,
        "black": true
      }
    ],
    "flashbacks": [
      {
        "id": "pickup-three",
        "start": 0.05,
        "end": 0.27,
        "assets": [
          "sticks",
          "drive",
          "cymbal"
        ],
        "times": [
          0.05,
          0.12,
          0.185
        ],
        "plates": [
          "notch",
          null,
          "horizon"
        ]
      },
      {
        "id": "opening-four",
        "start": 0.27,
        "end": 1.34,
        "assets": [
          "count",
          "pedal",
          "sticks",
          "mic"
        ],
        "times": [
          0.27,
          0.56,
          0.775,
          1.055
        ],
        "plates": [
          null,
          "down",
          "crease",
          null
        ]
      },
      {
        "id": "riff-a",
        "times": [
          44.85,
          45.14,
          45.42,
          45.7,
          45.985,
          46.125,
          46.27,
          46.55,
          46.845,
          47.13,
          47.41,
          47.705,
          47.844
        ],
        "start": 44.85,
        "end": 47.984,
        "assets": [
          "pedal",
          "sticks",
          "drive",
          "cymbal",
          "pedal",
          "socket",
          "sticks",
          "drive",
          "cymbal",
          "pedal",
          "sticks",
          "drive",
          "socket"
        ],
        "plates": [
          "down",
          "slash",
          "orbit",
          "sail",
          "hammer",
          "jack",
          "split",
          "bass",
          "spin",
          "skew",
          "cross",
          "punch",
          "tap"
        ]
      },
      {
        "id": "riff-b",
        "times": [
          47.984,
          48.124,
          48.405,
          48.695,
          48.985,
          49.125
        ],
        "start": 47.984,
        "end": 49.41,
        "assets": [
          "sticks",
          "pedal",
          "cymbal",
          "count",
          "pedal",
          "mic"
        ],
        "plates": [
          "back",
          "crescent",
          "crack",
          "raise",
          "twin",
          "snap"
        ]
      },
      {
        "id": "roll",
        "times": [
          51.56,
          51.7,
          51.845,
          51.985,
          52.105,
          52.27,
          52.415,
          52.55
        ],
        "start": 51.56,
        "end": 52.7,
        "assets": [
          "mallet",
          "sticks",
          "drive",
          "cymbal",
          "pedal",
          "sticks",
          "drive",
          "cymbal"
        ],
        "plates": [
          "shard",
          "cross",
          "loop",
          "iris",
          "teeth",
          "crease",
          "orbit",
          "wirecut"
        ]
      },
      {
        "id": "main-flashback",
        "start": 121.075,
        "end": 123.11,
        "assets": [
          "cymbal",
          "sticks",
          "pedal",
          "count",
          "socket",
          "tape",
          "lift",
          "arrival"
        ],
        "times": [
          121.075,
          121.215,
          121.51,
          121.8,
          122.095,
          122.235,
          122.525,
          122.82
        ],
        "plates": [
          null,
          "sail",
          "skew",
          null,
          "jack",
          null,
          null,
          null
        ]
      },
      {
        "id": "main-fast",
        "start": 123.11,
        "end": 124.995,
        "assets": [
          "dispute",
          "stop",
          "held",
          "repair",
          "wrist",
          "watch",
          "mic",
          "answer",
          "booth",
          "demand",
          "sticks",
          "pool",
          "drown"
        ],
        "times": [
          123.11,
          123.255,
          123.4,
          123.545,
          123.69,
          123.835,
          123.98,
          124.13,
          124.27,
          124.415,
          124.55,
          124.7,
          124.845
        ],
        "plates": [
          null,
          "block",
          null,
          "iris",
          null,
          "twin",
          "echo",
          null,
          "notch",
          null,
          "shard",
          "tide",
          null
        ]
      },
      {
        "id": "six-beat",
        "start": 156.09,
        "end": 156.955,
        "assets": [
          "count",
          "pedal",
          "sticks",
          "stop",
          "wall",
          "mic"
        ],
        "times": [
          156.09,
          156.235,
          156.37,
          156.53,
          156.655,
          156.81
        ],
        "plates": [
          "raise",
          null,
          "split",
          "block",
          null,
          "echo"
        ]
      },
      {
        "id": "twelve-beat",
        "start": 163.68,
        "end": 166.02,
        "assets": [
          "queue",
          "pickup",
          "disconnect",
          "dispute",
          "threshold",
          "arrival",
          "lift",
          "anger",
          "held",
          "wall",
          "stalls",
          "vacant"
        ],
        "times": [
          163.68,
          164.025,
          164.16,
          164.445,
          164.735,
          165.03,
          165.185,
          165.32,
          165.47,
          165.605,
          165.75,
          165.885
        ],
        "plates": [
          null,
          null,
          "wirecut",
          null,
          "tide",
          null,
          "hinge",
          null,
          null,
          "sail",
          null,
          null
        ]
      },
      {
        "id": "coda",
        "times": [
          166.02,
          166.31,
          166.465,
          166.755,
          166.89,
          167.045,
          167.175,
          167.325
        ],
        "start": 166.02,
        "end": 167.46,
        "assets": [
          "mic",
          "count",
          "pedal",
          "sticks",
          "drive",
          "disconnect",
          "cable",
          "socket"
        ],
        "plates": [
          "echo",
          "crease",
          "hammer",
          "spin",
          "teeth",
          "unplug",
          "loop",
          "jack"
        ]
      }
    ],
    "lyricEnds": {
      "80": 81.775,
      "92": 93,
      "155": 156,
      "43.5": 44.85,
      "16.5": 18.875,
      "81.5": 82.92
    },
    "dropPairs": [
      [
        24,
        24.5
      ],
      [
        25,
        26
      ],
      [
        72,
        72.5
      ],
      [
        73,
        74
      ],
      [
        152,
        155
      ],
      [
        80,
        81.5
      ],
      [
        32.5,
        34
      ]
    ],
    "walk": {
      "method": "prores-alpha",
      "fps": 10,
      "frameCount": 25,
      "width": 704,
      "heightPixels": 720,
      "x": 0.68,
      "anchorX": 0.5,
      "height": 0.972,
      "bottom": 0.98,
      "panSpeed": 0.008,
      "clips": {
        "start_walk": 10,
        "walk_loop": 15
      },
      "tracks": {
        "shot-005": {
          "sequence": [
            "start_walk",
            "walk_loop"
          ],
          "startPan": [
            0.3,
            0.7
          ]
        },
        "shot-024": {
          "sequence": [
            "walk_loop"
          ]
        }
      },
      "frames": {
        "start_walk-0": "../assets/cg/v144/motion/start_walk-00.png",
        "start_walk-1": "../assets/cg/v144/motion/start_walk-01.png",
        "start_walk-2": "../assets/cg/v144/motion/start_walk-02.png",
        "start_walk-3": "../assets/cg/v144/motion/start_walk-03.png",
        "start_walk-4": "../assets/cg/v144/motion/start_walk-04.png",
        "start_walk-5": "../assets/cg/v144/motion/start_walk-05.png",
        "start_walk-6": "../assets/cg/v144/motion/start_walk-06.png",
        "start_walk-7": "../assets/cg/v144/motion/start_walk-07.png",
        "start_walk-8": "../assets/cg/v144/motion/start_walk-08.png",
        "start_walk-9": "../assets/cg/v144/motion/start_walk-09.png",
        "walk_loop-0": "../assets/cg/v144/motion/walk_loop-00.png",
        "walk_loop-1": "../assets/cg/v144/motion/walk_loop-01.png",
        "walk_loop-2": "../assets/cg/v144/motion/walk_loop-02.png",
        "walk_loop-3": "../assets/cg/v144/motion/walk_loop-03.png",
        "walk_loop-4": "../assets/cg/v144/motion/walk_loop-04.png",
        "walk_loop-5": "../assets/cg/v144/motion/walk_loop-05.png",
        "walk_loop-6": "../assets/cg/v144/motion/walk_loop-06.png",
        "walk_loop-7": "../assets/cg/v144/motion/walk_loop-07.png",
        "walk_loop-8": "../assets/cg/v144/motion/walk_loop-08.png",
        "walk_loop-9": "../assets/cg/v144/motion/walk_loop-09.png",
        "walk_loop-10": "../assets/cg/v144/motion/walk_loop-10.png",
        "walk_loop-11": "../assets/cg/v144/motion/walk_loop-11.png",
        "walk_loop-12": "../assets/cg/v144/motion/walk_loop-12.png",
        "walk_loop-13": "../assets/cg/v144/motion/walk_loop-13.png",
        "walk_loop-14": "../assets/cg/v144/motion/walk_loop-14.png"
      },
      "playbackRate": 0.915
    },
    "prints": {
      "repair": [
        "care",
        1.57,
        0.85,
        0.06
      ],
      "watch": [
        "care",
        2.14,
        0.28,
        1
      ],
      "coil": [
        "care",
        1.98,
        0.96,
        0.95
      ],
      "zip": [
        "distance",
        2.5,
        0.135,
        0.5
      ],
      "booth": [
        "glass",
        1.12,
        0.86,
        0.51
      ],
      "mic": [
        "glass",
        1.87,
        0.04,
        0.31
      ],
      "rain": [
        "threshold",
        1.85,
        0.98,
        0.91
      ],
      "tape": [
        "threshold",
        1.98,
        0.02,
        0.96
      ],
      "left": [
        "lift",
        2.34,
        0.015,
        0.65
      ],
      "right": [
        "lift",
        2.34,
        0.998,
        0.55
      ],
      "stop": [
        "anger",
        1.68,
        0.06,
        0.13
      ],
      "wrist": [
        "anger",
        1.52,
        0.65,
        0.96
      ],
      "pool": [
        "rescue",
        2.2,
        0.47,
        1
      ],
      "drown": [
        "undertow",
        1.45,
        0.71,
        0.63
      ],
      "socket": [
        "vacant",
        2.48,
        0.1,
        0.8
      ],
      "lead": [
        "vacant",
        2.35,
        0.19,
        1
      ],
      "cymbal": [
        "vacant",
        2.48,
        0.013,
        0.28
      ],
      "count": [
        "pickup",
        1.67,
        0.95,
        0
      ],
      "sticks": [
        "pickup",
        2.15,
        0.156,
        0.25
      ],
      "spare": [
        "pickup",
        1.91,
        0,
        0.41
      ],
      "cable": [
        "pickup",
        2.1,
        0.46,
        0.98
      ],
      "ampTop": [
        "pickup",
        2.48,
        0.516,
        0.65
      ],
      "drive": [
        "pedal",
        2.21,
        0.381,
        0.45
      ],
      "mallet": [
        "pedal",
        2.22,
        0.015,
        0.042
      ],
      "knuckle": [
        "held",
        1.53,
        0.88,
        0.46
      ],
      "chair": [
        "glass",
        1.963,
        0.022,
        0.71
      ],
      "strangers": [
        "queue",
        2.46,
        0.01,
        0.38
      ],
      "answer": [
        "dispute",
        2.57,
        0,
        0.32
      ],
      "demand": [
        "dispute",
        2.57,
        0.93,
        0.052
      ],
      "entry": [
        "threshold",
        1.56,
        0.968,
        0.294
      ],
      "visitor": [
        "arrival",
        1.56,
        0.968,
        0.294
      ],
      "reel": [
        "care",
        2.5,
        0.946,
        0.982
      ],
      "dial": [
        "care",
        2.54,
        0.224,
        0.967
      ],
      "driver": [
        "care",
        1.56,
        0.506,
        0.215
      ]
    },
    "lyricStarts": {
      "9": 9.885,
      "83": 82.92,
      "18.5": 18.875,
      "81.5": 81.775
    },
    "lyricFormats": {
      "34": {
        "type": "accent",
        "word": "NAME"
      },
      "80": {
        "type": "water",
        "word": "SKIN"
      },
      "85": {
        "score": "quiet"
      },
      "143": {
        "score": "quiet"
      },
      "148": {
        "score": "quiet"
      },
      "152": {
        "score": "quiet"
      },
      "155": {
        "align": "center"
      },
      "32.5": {
        "type": "accent",
        "word": "SKIN"
      },
      "81.775": {
        "type": "water",
        "word": "NAME"
      },
      "82.92": {
        "score": "quiet"
      },
      "89.5": {
        "score": "quiet"
      },
      "145.5": {
        "score": "quiet"
      }
    }
  },
  "props": {}
};
