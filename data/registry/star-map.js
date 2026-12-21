/* AUTO-GENERATED STELLAR CARTOGRAPHY REGISTRY // CP005-BC */
window.ARCHIVE_STAR_MAP = {
  "checkpoint": "CP005-BC",
  "sector": "SECTOR 03 // STELLAR CARTOGRAPHY",
  "subSector": {
    "id": "SUB-SECTOR-IX",
    "name": "Sub-Sector IX (Frontier Rim)",
    "classification": "CANON // UNSANCTIONED MECHANICUS SPHERE",
    "summary": "Frontier expanse encompassing Void-Forge Bastion's operational corridors across CD-942, CD-941, and RW-19377.",
    "notes": "Relative star positions and scale distances are illustrative cartographic layout parameters (RO-001)."
  },
  "eras": [
    {
      "key": "015.M42",
      "label": "015.M42 // Veridian Awakening",
      "bastionSystem": "CD-942",
      "bastionBody": "veridian-prime"
    },
    {
      "key": "cycle-75",
      "label": "Cycle 75 // Annexation",
      "bastionSystem": "CD-942",
      "bastionBody": "veridian-prime"
    },
    {
      "key": "cycle-88",
      "label": "Cycle 88 // Bastion Translation",
      "bastionSystem": "CD-941",
      "bastionBody": "otar"
    },
    {
      "key": "cycle-89",
      "label": "Cycle 89 // CD-941 Compact",
      "bastionSystem": "CD-941",
      "bastionBody": "otar"
    }
  ],
  "systems": [
    {
      "id": "CD-942",
      "name": "System CD-942 (Veridian)",
      "designation": "CD-942",
      "type": "CANON SYSTEM",
      "coords": {
        "x": -0.42,
        "y": -0.05
      },
      "star": {
        "name": "CD-942 Primary",
        "color": "#ff8a5b",
        "radius": 14,
        "dataStatus": "ILLUSTRATIVE VISUAL"
      },
      "summary": "Industrial & geothermal hub of Void-Forge Bastion prior to orbital translation. Hosts Veridian Prime and agri-world Foemile.",
      "events": [
        {
          "cycle": "015.M42",
          "title": "The Veridian Campaign",
          "chapterId": "VFB-S01-A3-P12"
        },
        {
          "cycle": "Cycle 75",
          "title": "Obsidian Throne Annexation",
          "chapterId": "VFB-S02-P31"
        },
        {
          "cycle": "Related record",
          "title": "Foemile — Black Salt and a Cup by the Village Gate",
          "chapterId": "VFB-OS1-P01"
        }
      ],
      "bodies": [
        {
          "id": "veridian-prime",
          "name": "Veridian Prime",
          "kind": "PLANET",
          "orbitRadius": 92,
          "orbitSpeed": 0.00045,
          "radius": 11,
          "color": "#8c7a6b",
          "dataStatus": "CANON // ILLUSTRATIVE ORBIT",
          "commander": "Arch-Magos Tiberius Murus (Post-Annexation)",
          "faction": "Void-Forge Bastion & Legio Murus",
          "summary": "Ash-choked industrial world whose geothermal veins powered Void-Forge Bastion's orbital smelters.",
          "events": [
            "VFB-MRS-P12",
            "VFB-S01-A3-P14",
            "VFB-S02-P17",
            "VFB-S02-P31"
          ],
          "installations": [
            {
              "id": "void-forge-bastion",
              "name": "Void-Forge Bastion",
              "kind": "ORBITAL_FORTRESS",
              "scaleNote": "320 km (subject to manuscript confirmation)",
              "dataStatus": "CANON LOCATION // ARTISTIC 3D MODEL",
              "summary": "Mobile orbital forge and Legio Murus command installation under Arch-Magos Tiberius Murus.",
              "chapterId": "VFB-MRS-P12"
            }
          ]
        },
        {
          "id": "foemile",
          "name": "Foemile",
          "kind": "PLANET",
          "orbitRadius": 152,
          "orbitSpeed": 0.00022,
          "radius": 6.5,
          "color": "#7b9e6b",
          "dataStatus": "CANON // ILLUSTRATIVE ORBIT",
          "commander": "System CD-942 Agri-Administration",
          "faction": "Agri-World Foemile",
          "summary": "Confirmed agri-world in System CD-942 known for grain quotas, Kiki-ox brew, and Mir black salt trade.",
          "events": [
            "VFB-OS1-P01"
          ]
        }
      ]
    },
    {
      "id": "CD-941",
      "name": "System CD-941 (O-tar)",
      "designation": "CD-941",
      "type": "CANON SYSTEM",
      "coords": {
        "x": 0.45,
        "y": -0.08
      },
      "star": {
        "name": "CD-941 Primary",
        "color": "#ffd27d",
        "radius": 13,
        "dataStatus": "ILLUSTRATIVE VISUAL"
      },
      "summary": "Knight World system bound into the CD-941 Industrial Reconstruction Compact following Cycle 89.",
      "events": [
        {
          "cycle": "Cycle 70",
          "title": "Annulment in the Great Hall",
          "chapterId": "VFB-OTR-P01"
        },
        {
          "cycle": "Cycle 86",
          "title": "O-tar Civil War & Death of Suzerain",
          "chapterId": "VFB-OTR-P11"
        },
        {
          "cycle": "Cycle 89",
          "title": "Rain of the Iron Gods & Compact",
          "chapterId": "VFB-OTR-P14"
        }
      ],
      "bodies": [
        {
          "id": "otar",
          "name": "O-tar",
          "kind": "PLANET",
          "orbitRadius": 106,
          "orbitSpeed": 0.00034,
          "radius": 10,
          "color": "#b5895a",
          "dataStatus": "CANON // ILLUSTRATIVE ORBIT",
          "commander": "House Voss (Compact Enforcement) / von Drakenhoff",
          "faction": "Knight Houses of O-tar",
          "summary": "Industrial Knight World brought under Void-Forge Bastion's strategic oversight after Cycle 89.",
          "events": [
            "VFB-OTR-P07",
            "VFB-OTR-P14",
            "VFB-OTR-P15"
          ],
          "installations": [
            {
              "id": "void-forge-bastion",
              "name": "Void-Forge Bastion",
              "kind": "ORBITAL_FORTRESS",
              "scaleNote": "320 km (subject to manuscript confirmation)",
              "dataStatus": "CANON LOCATION // ARTISTIC 3D MODEL",
              "summary": "Mobile orbital forge and Legio Murus command installation following translation to CD-941.",
              "chapterId": "VFB-OTR-P14"
            }
          ]
        }
      ]
    },
    {
      "id": "RW-19377",
      "name": "System RW-19377 (Aida & Mir)",
      "designation": "RW-19377",
      "type": "VERIFIED GCM + CANON",
      "coords": {
        "x": 0.02,
        "y": 0.34
      },
      "star": {
        "name": "RW-19377 Red Giant (4,500 K)",
        "color": "#ff5948",
        "radius": 16,
        "dataStatus": "VERIFIED CP104 T_bb"
      },
      "summary": "Binary-context frontier system (~2.8 ly from CD-942 per Cinder-Wagon). Hosts ocean world Aida and outer world Mir.",
      "events": [
        {
          "cycle": "Post-Veridian",
          "title": "Free-Trader Cinder-Wagon Transit",
          "chapterId": "VFB-CW-P01"
        },
        {
          "cycle": "Post-Veridian",
          "title": "Lights in the Dark (Mir)",
          "chapterId": "VFB-CW-P08"
        }
      ],
      "bodies": [
        {
          "id": "aida",
          "name": "Aida",
          "kind": "PLANET",
          "orbitRadius": 84,
          "orbitSpeed": 0.00055,
          "radius": 11.5,
          "color": "#00b8e6",
          "dataStatus": "VERIFIED CP104 (R=16,000 km, Ts=300.05 K)",
          "commander": "Unclaimed Ocean World",
          "faction": "Project Aida (RW19377-R31-DR2)",
          "summary": "High-gravity ocean world initialized in LMDZ Generic GCM (64x48x30, 38x36 Correlated-k).",
          "events": [
            "VFB-CW-P02"
          ],
          "linkSector": "aida"
        },
        {
          "id": "mir",
          "name": "Mir",
          "kind": "PLANET",
          "orbitRadius": 146,
          "orbitSpeed": 0.00024,
          "radius": 6.2,
          "color": "#9ad8f0",
          "dataStatus": "CANON // ILLUSTRATIVE ORBIT",
          "commander": "Mir Planetary Guard / Outland Post",
          "faction": "Frontier Refueling & Salt Trade",
          "summary": "Cold outer body hosting Landing Pad 02 and black-salt extraction referenced in Cinder-Wagon and Foemile.",
          "events": [
            "VFB-CW-P01",
            "VFB-CW-P08",
            "VFB-OS1-P01"
          ]
        }
      ]
    }
  ]
};
