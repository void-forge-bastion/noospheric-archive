#!/usr/bin/env python3
"""
NOOSPHERIC ARCHIVE // AUTOMATED GALLERY INDEXER (WEB-CP003 v1.1)
Supports 2-level nested subcollections (e.g. warhounds/ignis-hound/).
"""
import os, re, json, argparse, datetime

IMAGE_EXTS = {".jpg", ".jpeg", ".png", ".webp", ".gif", ".avif"}
IGNORE_FILES = {"thumbs.db", ".ds_store", "desktop.ini", ".gitkeep"}

KNOWN_PRESETS = {
    "warmaster": {"title": "RYZA WARMASTER TITAN", "subtitle": "Warmaster Heavy Battle Titan // Twin Suzerain Plasma Destructors & Melta Cannons", "faction": "FORGE WORLD RYZA (ALLIED)", "order": 0},
    "deus-mechanicus": {"title": "DEUS MECHANICUS (W-01)", "subtitle": "Mars-Pattern Warlord Titan // 50 cm // 1.855 kg (28mm Scale)", "faction": "LEGIO MURUS", "order": 1},
    "aeterna-murus": {"title": "AETERNA MURUS", "subtitle": "Warbringer Nemesis-Pattern Titan // ~45 cm (F2 Scraps Build)", "faction": "LEGIO MURUS", "order": 2},
    "crimson-vow": {"title": "CRIMSON VOW", "subtitle": "Lucius-Pattern Reaver Battle Titan // ~41 cm", "faction": "LEGIO MURUS", "order": 3},
    "ursus-hyboreas": {"title": "URSUS HYBOREAS", "subtitle": "Lucius-Pattern Reaver Battle Titan (Close-Assault Reconfig)", "faction": "LEGIO MURUS", "order": 4},
    "amarok-dire-wolf": {"title": "AMAROK // DIRE WOLF", "subtitle": "Lucius-Pattern Dire Wolf Heavy Scout Titan // Dorsal Neutron Laser", "faction": "LEGIO MURUS", "order": 5},
    "warhounds": {"title": "WARHOUND PACK", "subtitle": "6 Scout Titans: Ignis Hound, Cobalt Fang, Ferrum Talon & Refitted Delta-Seven", "faction": "LEGIO MURUS", "order": 6},
    "other-40k-mocs": {"title": "AUXILIARY & 40K MOCS", "subtitle": "Knights, Dreadnoughts, Tanks, Skitarii, Ultramarines & Tyranids", "faction": "SUB-SECTOR IX", "order": 99},
    "ignis-hound": {"title": "IGNIS HOUND", "subtitle": "Lucius-Pattern Warhound Scout Titan (Red // Inferno Gun)", "faction": "LEGIO MURUS", "order": 1},
    "cobalt-fang": {"title": "COBALT FANG", "subtitle": "Lucius-Pattern Warhound Scout Titan (Blue // Turbo-Laser & Plasma)", "faction": "LEGIO MURUS", "order": 2},
    "ferrum-talon": {"title": "FERRUM TALON", "subtitle": "Lucius-Pattern Warhound Scout Titan (Ursus Claw & 8-Tube Missile Pod)", "faction": "LEGIO MURUS", "order": 3},
    "cerberus-unbound": {"title": "WHITE CERBERUS UNBOUND", "subtitle": "Refitted Ex-Delta-Seven Warhound (White/Charcoal // Vulcan Mega-bolter & Inferno)", "faction": "LEGIO MURUS (EX-DELTA-SEVEN)", "order": 4},
    "dread-vanguard": {"title": "NATURE DREAD VANGUARD", "subtitle": "Refitted Ex-Delta-Seven Warhound (Forest-Green // Dual Plasma Blastguns)", "faction": "LEGIO MURUS (EX-DELTA-SEVEN)", "order": 5},
    "iron-tempest": {"title": "OGRE IRON TEMPEST", "subtitle": "Refitted Ex-Delta-Seven Warhound (Earth-Brown/Crimson // Ursus Claw & Turbo-Laser)", "faction": "LEGIO MURUS (EX-DELTA-SEVEN)", "order": 6},
}

def natural_key(s): return [int(t) if t.isdigit() else t.lower() for t in re.split(r"(\d+)", s)]
def slug_to_title(s): return re.sub(r"[-_]+", " ", s).strip().upper()
def clean_caption(fn): return re.sub(r"[-_]+", " ", os.path.splitext(fn)[0]).strip()

def load_meta(folder_abs):
    mp = os.path.join(folder_abs, "meta.json")
    if os.path.isfile(mp):
        try:
            with open(mp, "r", encoding="utf-8") as mf: return json.load(mf)
        except Exception: pass
    return {}

def collect_images(folder_abs, root_dir, recursive=True, sub_key="", sub_title=""):
    imgs = []
    if recursive:
        for cr, ds, fs in os.walk(folder_abs):
            ds[:] = sorted([d for d in ds if not d.startswith(".")], key=natural_key)
            for fn in sorted(fs, key=natural_key):
                if fn.lower() in IGNORE_FILES or fn.startswith(".") or os.path.splitext(fn)[1].lower() not in IMAGE_EXTS: continue
                fp = os.path.join(cr, fn)
                imgs.append({"src": os.path.relpath(fp, root_dir).replace("\\", "/"), "filename": fn, "caption": clean_caption(fn), "sizeKB": round(os.path.getsize(fp)/1024, 1), "subKey": sub_key, "subTitle": sub_title})
    else:
        for fn in sorted(os.listdir(folder_abs), key=natural_key):
            fp = os.path.join(folder_abs, fn)
            if not os.path.isfile(fp) or fn.lower() in IGNORE_FILES or fn.startswith(".") or os.path.splitext(fn)[1].lower() not in IMAGE_EXTS: continue
            imgs.append({"src": os.path.relpath(fp, root_dir).replace("\\", "/"), "filename": fn, "caption": clean_caption(fn), "sizeKB": round(os.path.getsize(fp)/1024, 1), "subKey": sub_key, "subTitle": sub_title})
    return imgs

def scan_gallery(root_dir, gallery_rel):
    g_abs = os.path.join(root_dir, gallery_rel)
    os.makedirs(g_abs, exist_ok=True)
    collections, total_images = [], 0
    for name in sorted(os.listdir(g_abs), key=natural_key):
        f_abs = os.path.join(g_abs, name)
        if not os.path.isdir(f_abs) or name.startswith("."): continue
        preset, meta = KNOWN_PRESETS.get(name.lower(), {}), load_meta(f_abs)
        sub_entries = [d for d in sorted(os.listdir(f_abs), key=natural_key) if os.path.isdir(os.path.join(f_abs, d)) and not d.startswith(".")]
        subcollections, all_imgs = [], []
        if sub_entries:
            all_imgs.extend(collect_images(f_abs, root_dir, recursive=False))
            for sn in sub_entries:
                s_abs = os.path.join(f_abs, sn)
                sp, sm = KNOWN_PRESETS.get(sn.lower(), {}), load_meta(s_abs)
                st = sm.get("title") or sp.get("title") or slug_to_title(sn)
                s_imgs = collect_images(s_abs, root_dir, recursive=True, sub_key=sn.lower(), sub_title=st)
                subcollections.append({"key": sn.lower(), "title": st, "subtitle": sm.get("subtitle") or sp.get("subtitle") or f"Sub-unit ({sn})", "faction": sm.get("faction") or sp.get("faction") or preset.get("faction") or "LEGIO MURUS", "order": sm.get("order", sp.get("order", 50)), "count": len(s_imgs), "images": s_imgs})
                all_imgs.extend(s_imgs)
            subcollections.sort(key=lambda s: (s["order"], s["title"]))
        else:
            all_imgs = collect_images(f_abs, root_dir, recursive=True)
        total_images += len(all_imgs)
        collections.append({"key": name.lower(), "title": meta.get("title") or preset.get("title") or slug_to_title(name), "subtitle": meta.get("subtitle") or preset.get("subtitle") or f"Custom Brick MOC Collection ({name})", "faction": meta.get("faction") or preset.get("faction") or "LEGIO MURUS", "order": meta.get("order", preset.get("order", 50)), "count": len(all_imgs), "subcollections": subcollections, "images": all_imgs})
    collections.sort(key=lambda c: (c["order"], c["title"]))
    return {"checkpoint": "WEB-CP003-v1.1", "generatedAt": datetime.datetime.now().strftime("%Y-%m-%d %H:%M:%S"), "totalCollections": len(collections), "totalImages": total_images, "collections": collections}

def main():
    p = argparse.ArgumentParser()
    p.add_argument("--root", default=".")
    p.add_argument("--gallery-dir", default="assets/gallery")
    args = p.parse_args()
    root_dir = os.path.abspath(args.root)
    if not os.path.isfile(os.path.join(root_dir, "index.html")) and os.path.isfile(os.path.join(root_dir, "..", "index.html")):
        root_dir = os.path.abspath(os.path.join(root_dir, ".."))
    data = scan_gallery(root_dir, args.gallery_dir)
    out_dir = os.path.join(root_dir, "data", "registry")
    os.makedirs(out_dir, exist_ok=True)
    with open(os.path.join(out_dir, "gallery.json"), "w", encoding="utf-8") as fj: json.dump(data, fj, ensure_ascii=False, indent=2)
    with open(os.path.join(out_dir, "gallery.js"), "w", encoding="utf-8") as fjs:
        fjs.write("/* AUTO-GENERATED GALLERY REGISTRY // WEB-CP003 v1.1 */\nwindow.ARCHIVE_GALLERY = " + json.dumps(data, ensure_ascii=False, indent=2) + ";\n")
    print("+++ GALLERY INDEX COMPLETE +++")
    print(f"Collections: {data['totalCollections']} | Images: {data['totalImages']}")
    for c in data["collections"]:
        print(f"  - {c['title']}: {c['count']} image(s)")
        for sc in c.get("subcollections", []):
            print(f"      * {sc['title']}: {sc['count']} image(s)")

if __name__ == "__main__":
    main()
