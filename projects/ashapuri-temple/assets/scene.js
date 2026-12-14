window.ashapuriScene = {
  "assets": {
    "exterior": {
      "label": "Exterior",
      "glb": "models/Ashapuri-Exterior.glb",
      "triangles": 1426986,
      "imageSize": [
        8192,
        8192
      ],
      "removedTriangles": 13994,
      "bounds": [
        [
          -6.466683864593506,
          -0.7192806601524353,
          -5.331882953643799
        ],
        [
          4.219170093536377,
          6.634645462036133,
          5.576435089111328
        ]
      ],
      "sourceModel": "temple.obj",
      "revisedArea": "lower rear-left masonry"
    },
    "porch": {
      "label": "Porch",
      "glb": "models/Ashapuri-Porch.glb",
      "triangles": 297145,
      "imageSize": [
        8192,
        8192
      ],
      "removedTriangles": 127885,
      "bounds": [
        [
          -1.2835729259180653,
          -0.7930372670646539,
          -1.164080131484095
        ],
        [
          1.8263806020690936,
          2.267512169310127,
          1.9296780954981578
        ]
      ],
      "sourceModel": "entry.obj"
    },
    "interior": {
      "label": "Interior",
      "glb": "models/Ashapuri-Interior.glb",
      "triangles": 479682,
      "imageSize": [
        8192,
        8192
      ],
      "removedTriangles": 300,
      "bounds": [
        [
          -2.7066702942717598,
          -0.42589522824228254,
          -0.3779446086474785
        ],
        [
          0.48685366011594056,
          1.7133056849634087,
          2.048020293473318
        ]
      ],
      "sourceModel": "interior-focus.obj"
    }
  },
  "views": [
    {
      "id": "facade",
      "group": "exterior",
      "title": "Front elevation",
      "assets": [
        "exterior"
      ],
      "center": [
        -0.9000000000000057,
        3.0500000000000007,
        0.4800000000000004
      ],
      "distance": 13.6,
      "pitch": 0.22,
      "yaw": 2.06,
      "description": "The whole temple from the plinth to the crown, with the carved porch in front.",
      "gamma": 1
    },
    {
      "id": "upper-window",
      "group": "exterior",
      "title": "Upper window and pillars",
      "assets": [
        "exterior"
      ],
      "center": [
        -0.52,
        2.85,
        0.69
      ],
      "distance": 4.08,
      "pitch": 0.06,
      "yaw": 2.02,
      "gamma": 1,
      "description": "The window, pillars and opening retain the first model’s geometry and texture."
    },
    {
      "id": "front-gate",
      "group": "exterior",
      "title": "Entrance and left pillar",
      "assets": [
        "exterior"
      ],
      "center": [
        0.36,
        0.95,
        0.39
      ],
      "distance": 4.7,
      "pitch": 0.075,
      "yaw": 1.98,
      "gamma": 1,
      "description": "A close view of the carved entrance and its original pillars."
    },
    {
      "id": "flank",
      "group": "exterior",
      "title": "Tower and side carvings",
      "assets": [
        "exterior"
      ],
      "center": [
        -1.4499999999999886,
        3.5500000000000007,
        1.0300000000000011
      ],
      "distance": 13,
      "pitch": 0.26,
      "yaw": 0.64,
      "description": "Orbit the tower to compare the reliefs and horizontal stone courses on its sides.",
      "gamma": 1
    },
    {
      "id": "rear",
      "group": "exterior",
      "title": "Rear elevation",
      "assets": [
        "exterior"
      ],
      "center": [
        -1.4000000000000057,
        2.9000000000000004,
        1.1799999999999997
      ],
      "distance": 14,
      "pitch": 0.24,
      "yaw": -1.15,
      "description": "The wall behind the porch, viewed from the far side of the temple.",
      "gamma": 0.86
    },
    {
      "id": "rear-left",
      "group": "exterior",
      "title": "Rear-left stonework",
      "assets": [
        "exterior"
      ],
      "center": [
        -1.45,
        1.24,
        1.5
      ],
      "distance": 7.55,
      "pitch": 0.17,
      "yaw": 0.38,
      "gamma": 0.88,
      "description": "This close view shows the lower masonry reconstructed from the second handheld walk-around."
    },
    {
      "id": "crown",
      "group": "exterior",
      "title": "Crown and roof",
      "assets": [
        "exterior"
      ],
      "center": [
        -1.4499999999999886,
        5.35,
        1.2300000000000004
      ],
      "distance": 7.9,
      "pitch": 0.57,
      "yaw": 2.02,
      "description": "The roof profile and upper masonry from the drone orbit.",
      "gamma": 1
    },
    {
      "id": "porch",
      "group": "porch",
      "title": "Carved porch",
      "assets": [
        "porch"
      ],
      "center": [
        0.0,
        1.0,
        0.10999999999999943
      ],
      "distance": 4.15,
      "pitch": 0.1,
      "yaw": 1.92,
      "description": "The columns, entrance canopy, lintel and stone threshold.",
      "gamma": 1
    },
    {
      "id": "lintel",
      "group": "porch",
      "title": "Inner lintel and jambs",
      "assets": [
        "porch"
      ],
      "center": [
        -0.05000000000001137,
        1.2460000000000004,
        0.21499999999999986
      ],
      "distance": 1.82,
      "pitch": 0.12,
      "yaw": 2.163,
      "description": "A close view of the relief over the inner doorway and the flanking jambs.",
      "gamma": 1
    },
    {
      "id": "threshold",
      "group": "porch",
      "title": "Threshold and column bases",
      "assets": [
        "porch"
      ],
      "center": [
        0.12000000000000455,
        0.13000000000000078,
        0.05000000000000071
      ],
      "distance": 2.15,
      "pitch": 0.43,
      "yaw": 1.9,
      "description": "The lower band of carvings, worn threshold and porch floor.",
      "gamma": 1
    },
    {
      "id": "approach",
      "group": "interior",
      "title": "Approach the doorway",
      "assets": [
        "exterior",
        "interior"
      ],
      "center": [
        0.09999999999999432,
        0.9000000000000004,
        0.030000000000001137
      ],
      "distance": 4,
      "pitch": 0.06,
      "yaw": 1.92,
      "gamma": 0.92,
      "description": "The exterior and chamber in their shared position. Scroll to move closer to the opening."
    },
    {
      "id": "chamber",
      "group": "interior",
      "title": "Look into the chamber",
      "assets": [
        "interior"
      ],
      "center": [
        -1.3302798645948712,
        0.4978831923499323,
        0.8374463551045004
      ],
      "distance": 3.4,
      "pitch": 0.04,
      "yaw": 1.9,
      "description": "A view along the doorway axis toward the rear relief.",
      "gamma": 0.82
    },
    {
      "id": "relief",
      "group": "interior",
      "title": "Rear-wall relief",
      "assets": [
        "interior"
      ],
      "center": [
        -2.1282453095235496,
        0.41019828638022204,
        1.2091853424336385
      ],
      "distance": 1.55,
      "pitch": 0.025,
      "yaw": 1.9,
      "description": "Inspect the back-wall carving and the stone platform at close range.",
      "gamma": 0.82
    },
    {
      "id": "floor",
      "group": "interior",
      "title": "Chamber floor and platform",
      "assets": [
        "interior"
      ],
      "center": [
        -1.4055306612517882,
        -0.24062372135386756,
        0.9127864025856098
      ],
      "distance": 2.6,
      "pitch": 0.36,
      "yaw": 1.9,
      "description": "Look down at the visible floor, platform and recess geometry.",
      "gamma": 0.82
    }
  ],
  "photos": [
    {
      "title": "Carved porch from the front",
      "caption": "DJI_0502.MP4 · 101.0s",
      "source": "Temple/DJI_0502.MP4",
      "timeSeconds": 101,
      "url": "assets/photo-porch-front.webp",
      "group": "exterior"
    },
    {
      "title": "Rear-left carved courses",
      "caption": "20261212_093446.mp4 · 91.3s",
      "source": "Temple/20261212_093446.mp4",
      "timeSeconds": 91.3,
      "url": "assets/photo-rear-left.webp",
      "group": "exterior"
    },
    {
      "title": "Crown and upper stonework",
      "caption": "DJI_0502.MP4 · 53.0s",
      "source": "Temple/DJI_0502.MP4",
      "timeSeconds": 53,
      "url": "assets/photo-crown.webp",
      "group": "exterior"
    },
    {
      "title": "Stonework on the flank",
      "caption": "20261212_093446.mp4 · 62.1s",
      "source": "Temple/20261212_093446.mp4",
      "timeSeconds": 62.1,
      "url": "assets/photo-tower-side.webp",
      "group": "exterior"
    },
    {
      "title": "Mouldings at the plinth",
      "caption": "20261212_093446.mp4 · 15.3s",
      "source": "Temple/20261212_093446.mp4",
      "timeSeconds": 15.3,
      "url": "assets/photo-base.webp",
      "group": "exterior"
    },
    {
      "title": "Porch columns and ceiling",
      "caption": "20261212_093234.mp4 · 4.1s",
      "source": "Mainntemple gate/20261212_093234.mp4",
      "timeSeconds": 4.1,
      "url": "assets/photo-colonnade.webp",
      "group": "porch"
    },
    {
      "title": "Inner lintel and upper jambs",
      "caption": "20261212_093114.mp4 · 3.1s",
      "source": "Mainntemple gate/20261212_093114.mp4",
      "timeSeconds": 3.1,
      "url": "assets/photo-inner-lintel.webp",
      "group": "porch"
    },
    {
      "title": "Threshold and lower carvings",
      "caption": "20261212_093134.mp4 · 1.6s",
      "source": "Mainntemple gate/20261212_093134.mp4",
      "timeSeconds": 1.6,
      "url": "assets/photo-threshold.webp",
      "group": "porch"
    },
    {
      "title": "Rear-wall relief",
      "caption": "20261212_090758.mp4 · 3.5s · shadows lifted",
      "source": "Mainntemple gate/20261212_090758.mp4",
      "timeSeconds": 3.5,
      "url": "assets/photo-rear-relief.webp",
      "group": "interior"
    },
    {
      "title": "Chamber through the doorway",
      "caption": "20261212_090758.mp4 · 6.8s · shadows lifted",
      "source": "Mainntemple gate/20261212_090758.mp4",
      "timeSeconds": 6.8,
      "url": "assets/photo-chamber.webp",
      "group": "interior"
    },
    {
      "title": "Floor and rear wall from the threshold",
      "caption": "20261212_090758.mp4 · 8.0s · shadows lifted",
      "source": "Mainntemple gate/20261212_090758.mp4",
      "timeSeconds": 8.0,
      "url": "assets/photo-threshold-in.webp",
      "group": "interior"
    }
  ],
  "sharedOrigin": [
    -167.25,
    -23.52,
    7.1
  ],
  "axes": "X approximately east, Y up, -Z approximately north",
  "translationIntoLandscapeViewer": [
    -134.39425659145664,
    -7.222228908538819,
    26.820140380859375
  ],
  "coverage": "Drone and handheld photogrammetry. Deep shadows and occluded surfaces can leave gaps. Scale is approximate because surveyed control is unavailable."
};
