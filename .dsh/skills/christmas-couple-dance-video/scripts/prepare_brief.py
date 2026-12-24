#!/usr/bin/env python3
"""prepare_brief.py — 圣诞情侣纸艺视频 SKILL · 输入归一化 → brief.json + prompt.md

用法：
  python3 scripts/prepare_brief.py \
      [--man-photo PATH] [--woman-photo PATH] \
      [--place-photo PATH] [--place-desc TEXT] \
      [--gift-photo PATH] [--gift-desc TEXT] \
      [--man-desc TEXT] [--woman-desc TEXT] \
      [--giver man|woman] [--receiver-name NAME] [--out DIR]

规则：
  * 照片优先于描述；无照片 → 用描述；描述也没有 → 用默认描述（与 references/inputs.md 一致）。
  * 男女照片缺省 → assets/avatars/default-man.svg / default-woman.svg 默认通用头像。
  * 赠礼方向缺省 man（男→女）；女→男时 G/R 角色对调，镜头与时间码不变。
  * 接收礼物者名字 --receiver-name：可选，去首尾空白后 1–12 字，拒绝换行 / 控制字符；缺省「亲爱的」；
    写进 brief.json 的 inputs.receiver_name（含 source: user|default）与占位符 RECEIVER_NAME（S7「圣诞快乐」正上方）。
  * 输出 <out>/brief.json（归一化输入）与 <out>/prompt.md（由 references/video-prompt-template.md 渲染）。
  * 另提供短占位符 G_SHORT / R_SHORT / LOC_SHORT / GIFT_SHORT / SHORT_LEGEND（docs/15 §5-1：
    供模板把英文逐镜词数压到 70–100；追加键，不改变现有模板占位符与渲染结果）。
退出码：0 成功；2 输入错误（文件不存在 / 格式不支持 / 参数非法），错误信息写 stderr。
"""
from __future__ import annotations

import argparse
import datetime
import json
import re
import sys
import unicodedata
from pathlib import Path

SKILL_NAME = "christmas-couple-dance-video"
SCHEMA = "christmas-couple-dance-video/brief@v1"
SKILL_ROOT = Path(__file__).resolve().parent.parent
TEMPLATE_PATH = SKILL_ROOT / "references" / "video-prompt-template.md"
AVATARS = {
    "man": SKILL_ROOT / "assets" / "avatars" / "default-man.svg",
    "woman": SKILL_ROOT / "assets" / "avatars" / "default-woman.svg",
}
IMAGE_EXTS = (".jpg", ".jpeg", ".png", ".webp")

# —— 默认值（与 references/inputs.md / references/storyboard.md 对齐）——
DEFAULT_PLACE_DESC = "圣诞树下的礼物堆旁，一只敞口木箱里放着一个系红色丝带的礼盒"
DEFAULT_GIFT_DESC = "一个系红色蝴蝶结的精致礼盒（不特写盒内物品）"
DEFAULT_RECEIVER_NAME = "亲爱的"
RECEIVER_NAME_MAX = 12
DEFAULT_ANCHOR_ZH = {
    "man": "短发 · 深色毛衣 · 卡其裤",
    "woman": "长发 · 米白外套 · 干玫瑰色围巾",
}
DEFAULT_ANCHOR_EN = {
    "man": "short hair, dark knit sweater, khaki trousers",
    "woman": "long hair, cream coat, dusty-rose scarf",
}
STYLE_ZH = "哑光印刷卡纸、分层纸拼贴、细暗切边 + 受光侧浅高光、立体书折叠舞台、移轴微距长焦、12fps 定格手感、暖色灯串微光、冬夜配色"
STYLE_EN = "printed matte cardstock, layered paper collage, thin dark cut edges with pale highlight, pop-up diorama stage, tilt-shift macro lens, stop-motion 12fps, warm string-light glow, winter night palette"
TITLE = "圣诞树下的礼物 · 纸艺定格情侣短片"
SPEC = {"aspect": "9:16", "resolution": "1080×1920", "fps": 24, "stop_motion_fps": 12, "duration_sec": 24.5, "shots": 7}

# 7 镜骨架（与 references/storyboard.md 一致）：id, start, end, 标题, 景别/机位, 画面, 镜头运动
SHOTS = [
    ("S1", 0.0, 2.5, "圣诞树全景", "全景 / 低机位（仰 5°）",
     "灯串自下而上逐段亮起，纸雪缓缓落下；G、R 并肩站定，G 侧头看 R，伸手做「请」的邀请手势",
     "缓慢推近（画幅 +3% → +8%），前后景纸雪层轻微视差"),
    ("S2", 2.5, 12.5, "树下共舞 · 一镜到底（10.0s）", "双人中景 / 平视（一镜到底，不切、不推成特写）",
     "两人在树下起舞，8 段大动作：大摆臂 → 双人转圈 360° → G 单人旋身 360° → R 单人旋身 360° → 大跳 + 大跨步 → 大侧倾 → 大摆臂换手 → 收势；R 的裙摆与围巾纸片随旋转扬起",
     "缓慢弧线环绕 + 随舞步轻移（一镜到底，不切镜、不拉近特写）"),
    ("S3", 12.5, 15.0, "携手走向礼物存放处", "中景 · 侧向跟拍 / 与腰同高",
     "G 与 R 牵手走向礼物存放处（G 在前半步轻拉），经过树下礼物堆与纸雪小径；到存放处前停下",
     "同向平移跟拍，到点减速停稳，焦点由人物转到存放处"),
    ("S4", 15.0, 17.5, "取出礼物", "中近景 → 插入特写",
     "G 松开手蹲下，掀开 / 打开礼物存放处，双手捧出礼物；R 在旁微微前倾、双手合拢期待",
     "跟手向下摇 → 切礼物微距特写，焦点由手 → 礼物"),
    ("S5", 17.5, 19.8, "递出礼物 · 惊喜反应", "双人中近景 → 反应特写",
     "G 双手递出礼物（细纸屑、折纸星片飘落），R 双手接过、低头看一眼再抬头惊喜（眼睛弯起、轻跳一下，不夸张）",
     "缓慢推近到 R，再微回拉到双人"),
    ("S6", 19.8, 21.0, "并肩看树顶星 · 收尾", "全景 / 回到 S1 机位",
     "两人并肩，R 抱着礼物抬头看树顶星；灯串依次微亮、纸雪慢落",
     "缓慢拉远（+8% → 0%），露出立体书舞台边框"),
    ("S7", 21.0, 24.5, "庆祝收尾 · 礼物飞至屏幕中心 · 圣诞快乐", "中景推近 → 礼盒居中悬停 / 上方纸艺大字",
     "礼物从 R 手里飞起，落到画面正中心（放大 2.4×、悬停）；画面上方出现纸艺大字「圣诞快乐」（红字金边 + 积雪 + 灯串 / 星 / 雪花 / 冬青），纸屑与纸雪飘落",
     "镜头推近到礼盒落点并缓推，24.1–24.5 定格收尾"),
]


class UserError(Exception):
    """可预期的输入错误：打印中文说明并以 2 退出。"""


def clean_text(value):
    if value is None:
        return None
    text = str(value).strip()
    return text or None


def receiver_name(value):
    """校验 --receiver-name：去首尾空白；空 = 用默认；1–12 字；拒绝换行 / 控制字符。"""
    if value is None:
        return {"name": DEFAULT_RECEIVER_NAME, "source": "default"}
    text = str(value).strip()
    if text == "":
        return {"name": DEFAULT_RECEIVER_NAME, "source": "default"}
    for ch in text:
        if ch in (chr(13), chr(10), chr(9)) or unicodedata.category(ch) in ("Cc", "Zl", "Zp"):
            raise UserError(
                "--receiver-name 不能包含换行或控制字符；请填 1–12 个字的称呼（如：小雅），"
                "或省略用默认「" + DEFAULT_RECEIVER_NAME + "」"
            )
    if len(text) > RECEIVER_NAME_MAX:
        raise UserError(
            "--receiver-name 太长：最多 " + str(RECEIVER_NAME_MAX) + " 个字（现在 " + str(len(text)) + " 个字）；"
            "请缩短，或省略用默认「" + DEFAULT_RECEIVER_NAME + "」"
        )
    return {"name": text, "source": "user"}


def resolve_photo(arg, flag, label):
    """校验照片路径；空值当作未提供；返回绝对 Path 或 None。"""
    if arg is None:
        return None
    raw = str(arg).strip()
    if raw == "":
        return None
    path = Path(raw).expanduser()
    if not path.exists():
        raise UserError(f"{flag}（{label}）文件不存在：{path}")
    if not path.is_file():
        raise UserError(f"{flag}（{label}）不是文件：{path}")
    if path.suffix.lower() not in IMAGE_EXTS:
        raise UserError(
            f"{flag}（{label}）不支持的图片格式：{path.name}（支持 {' / '.join(IMAGE_EXTS)}）"
        )
    try:
        size = path.stat().st_size
    except OSError as exc:
        raise UserError(f"{flag}（{label}）读不到文件信息：{path}（{exc}）") from exc
    if size == 0:
        raise UserError(f"{flag}（{label}）是空文件：{path}")
    return path.resolve()


def person(role, photo_arg, desc_arg):
    """归一化男女主：photo > default avatar；desc 只作锚点补充。"""
    label = "男生" if role == "man" else "女生"
    photo = resolve_photo(photo_arg, f"--{role}-photo", label)
    desc = clean_text(desc_arg)
    if photo is not None:
        return {
            "role": role, "label": label, "source": "photo",
            "photo": str(photo), "avatar": None, "reference_path": str(photo),
            "desc": desc, "is_default": False,
            "note": "已按照片优先：描述仅作补充" if desc else "",
        }
    avatar = AVATARS[role]
    if not avatar.is_file():
        raise UserError(f"默认头像缺失（skill 安装不完整）：{avatar}")
    return {
        "role": role, "label": label, "source": "default_avatar",
        "photo": None, "avatar": str(avatar.resolve()), "reference_path": str(avatar.resolve()),
        "desc": desc, "is_default": True,
        "note": ("默认头像 + 用户描述（人物特征按描述）" if desc else "默认通用头像（无真人五官）"),
    }


def slot(kind, photo_arg, desc_arg, label):
    """归一化 礼物存放处 / 礼物：照片 > 描述 > 默认描述。"""
    photo = resolve_photo(photo_arg, f"--{kind}-photo", label)
    desc = clean_text(desc_arg)
    default_desc = DEFAULT_PLACE_DESC if kind == "place" else DEFAULT_GIFT_DESC
    if photo is not None:
        return {
            "kind": kind, "source": "photo",
            "photo": str(photo), "desc": desc, "effective_desc": desc,
            "is_default": False,
            "note": "已按照片优先：描述仅作补充" if desc else "照片为准，无补充描述",
        }
    if desc is not None:
        return {
            "kind": kind, "source": "desc",
            "photo": None, "desc": desc, "effective_desc": desc,
            "is_default": False, "note": "无照片，按用户文字描述生成纸艺道具",
        }
    return {
        "kind": kind, "source": "default",
        "photo": None, "desc": None, "effective_desc": default_desc,
        "is_default": True, "note": "用户未提供，使用默认描述",
    }


def anchor(role, record, ref_no):
    """人物在提示词里的识别锚点：照片→提取特征；描述→按描述；都没有→默认造型。"""
    if record["source"] == "photo":
        return (
            f"从参考图 {ref_no} 提取：发型 / 发色 / 眼镜 / 服装主色（识别锚点，7 镜不变；不做换脸）",
            f"paper puppet built from reference {ref_no}: hairstyle, hair colour, glasses, outfit colour (same puppet in every shot, no face swap)",
        )
    if record.get("desc"):
        return (
            f"通用纸偶（无真人五官）· 用户描述：{record['desc']}",
            f"generic paper puppet (no real-person likeness) per the user's note: {record['desc']}",
        )
    return (
        f"通用纸偶 · {DEFAULT_ANCHOR_ZH[role]}（无真人五官，不做脸部大特写）",
        f"generic paper puppet: {DEFAULT_ANCHOR_EN[role]} (no real-person likeness, no face close-up)",
    )


def role_table(rows):
    head = "| 参考编号 | 角色 | 来源 | 文件 / 描述 | 怎么用 |\n| --- | --- | --- | --- | --- |\n"
    return head + "\n".join("| " + " | ".join(r) + " |" for r in rows)


def build(raw):
    giver = raw["giver"]
    receiver = "woman" if giver == "man" else "man"
    man = person("man", raw["man_photo"], raw["man_desc"])
    woman = person("woman", raw["woman_photo"], raw["woman_desc"])
    place = slot("place", raw["place_photo"], raw["place_desc"], "礼物存放处")
    gift = slot("gift", raw["gift_photo"], raw["gift_desc"], "礼物")
    rname = receiver_name(raw.get("receiver_name"))
    rname_text = rname["name"]

    by_person = {"man": man, "woman": woman}
    g_rec, r_rec = by_person[giver], by_person[receiver]  # 参考图 1 = G 赠礼方，参考图 2 = R 收礼方
    g_zh, r_zh = ("男生", "女生") if giver == "man" else ("女生", "男生")
    g_word, r_word = ("man", "woman") if giver == "man" else ("woman", "man")
    g_anchor_zh, g_anchor_en = anchor(giver, g_rec, 1)
    r_anchor_zh, r_anchor_en = anchor(receiver, r_rec, 2)

    def src_label(rec):
        return "用户照片" if rec["source"] == "photo" else "默认通用头像（无真人五官）"

    def slot_label(rec):
        return {"photo": "用户照片", "desc": "用户文字描述", "default": "默认描述（用户未提供）"}[rec["source"]]

    def slot_phrase(rec, kind, refno, en=False):
        name = "gift spot" if kind == "place" else "gift"
        if rec["source"] == "photo":
            if en:
                return "the " + name + " (reference " + str(refno) + ")"
            return "礼物存放处（参考图 3）" if kind == "place" else "礼物（参考图 4）"
        if en:
            return "the " + name + " — " + rec["effective_desc"]
        return "「" + rec["effective_desc"] + "」"

    loc = slot_phrase(place, "place", 3)
    gift_ph = slot_phrase(gift, "gift", 4)
    loc_en = slot_phrase(place, "place", 3, en=True)
    gift_en = slot_phrase(gift, "gift", 4, en=True)

    if giver == "man":
        handover_zh = "男生从礼物存放处取出礼物，双手递给女生"
        handover_en = "the man takes the gift from the gift spot and hands it to the woman with both hands"
    else:
        handover_zh = "女生从礼物存放处取出礼物，双手递给男生"
        handover_en = "the woman takes the gift from the gift spot and hands it to the man with both hands"

    rows = [
        ("参考图 1", f"赠礼方 G · {g_zh}", src_label(g_rec), g_rec["reference_path"],
         "只作角色参考：提取发型 / 发色 / 眼镜 / 服装主色，不做换脸，不贴原图像素"),
        ("参考图 2", f"收礼方 R · {r_zh}", src_label(r_rec), r_rec["reference_path"],
         "同上；7 个镜头里与参考图 1 的纸偶保持同一造型"),
        ("参考图 3", "礼物存放处 LOC", slot_label(place),
         (place["photo"] + "（补充描述：" + place["desc"] + "，以照片为准）") if (place["photo"] and place["desc"]) else (place["photo"] if place["photo"] else "「" + place["effective_desc"] + "」"),
         "锁定位置 / 容器类型 / 主色 / 打开方式；S1 入镜、S3 终点、S4 打开特写"),
        ("参考图 4", "礼物 GIFT", slot_label(gift),
         (gift["photo"] + "（补充描述：" + gift["desc"] + "，以照片为准）") if (gift["photo"] and gift["desc"]) else (gift["photo"] if gift["photo"] else "「" + gift["effective_desc"] + "」"),
         "锁定轮廓 / 主色 / 1 个识别细节；S4 取出、S5 交接、S6 抱在 R 怀里、S7 飞到画面正中同款"),
    ]

    assumptions = []
    if man["source"] == "default_avatar":
        extra = ("已按描述：" + man["desc"]) if man["desc"] else ("默认造型：" + DEFAULT_ANCHOR_ZH["man"])
        assumptions.append(f"男生未提供照片 → 使用默认通用头像（{extra}）。")
    if woman["source"] == "default_avatar":
        extra = ("已按描述：" + woman["desc"]) if woman["desc"] else ("默认造型：" + DEFAULT_ANCHOR_ZH["woman"])
        assumptions.append(f"女生未提供照片 → 使用默认通用头像（{extra}）。")
    if place["source"] == "default":
        assumptions.append("未提供礼物存放处 → 使用默认描述：「" + DEFAULT_PLACE_DESC + "」。")
    if gift["source"] == "default":
        assumptions.append("未提供礼物 → 使用默认描述：「" + DEFAULT_GIFT_DESC + "」。")
    for rec, label in ((man, "男生"), (woman, "女生"), (place, "礼物存放处"), (gift, "礼物")):
        if rec["source"] == "photo" and rec.get("desc"):
            assumptions.append(f"已按「照片优先」：{label} 同时给了照片与描述，描述只作补充。")
    if not raw["giver_given"]:
        assumptions.append("未指定赠礼方向 → 默认男→女（G = 男生，R = 女生）。")
    if rname["source"] == "default":
        assumptions.append("未提供接收礼物者名字 → 默认「" + rname_text + "」（显示在 S7「圣诞快乐」正上方）。")
    assumptions.append("镜头、时间码与视觉基调按 references/storyboard.md 的 7 镜 / 24.5s 骨架生成（共舞 10.0s 一镜到底：8 段大动作 + 3 次 360° 旋转，无特写；S7 庆祝收尾：礼物飞至屏幕正中心 + 上方纸艺大字「圣诞快乐」）。")
    assumptions_md = "\n".join(f"{i + 1}. {line}" for i, line in enumerate(assumptions))

    def person_used(rec):
        if rec["source"] == "photo":
            return rec["label"] + "照片 ✓（" + Path(rec["photo"]).name + "）"
        return rec["label"] + "：默认头像" + (("（描述：" + rec["desc"] + "）") if rec["desc"] else "")

    def slot_used(rec, kind):
        if rec["source"] == "photo":
            return kind + "：照片（" + Path(rec["photo"]).name + "）"
        if rec["source"] == "desc":
            return kind + "：你写的「" + rec["desc"] + "」"
        if kind == "存放处":
            return "存放处：默认「" + DEFAULT_PLACE_DESC + "」"
        return "礼物：默认礼盒"

    dir_zh = "男→女" if giver == "man" else "女→男"
    used_line = (
        "这次用了：" + " / ".join([
            person_used(man), person_used(woman),
            slot_used(place, "存放处"), slot_used(gift, "礼物"),
            ("接收者名字：你写的「" + rname_text + "」" if rname["source"] == "user" else "接收者名字：默认「" + rname_text + "」"),
            "方向：" + dir_zh,
        ]) + "。哪一项不对，说一句我就改。"
    )

    generated_at = datetime.datetime.now().astimezone().strftime("%Y-%m-%d %H:%M:%S %z")
    placeholders = {
        "TITLE": TITLE,
        "GENERATED_AT": generated_at,
        "ASPECT": SPEC["aspect"],
        "RESOLUTION": SPEC["resolution"],
        "FPS": str(SPEC["fps"]),
        "DURATION_SEC": f"{SPEC['duration_sec']:.1f}",
        "DIR_ZH": dir_zh,
        "DIR_EN": "man → woman" if giver == "man" else "woman → man",
        "G_ZH": g_zh, "R_ZH": r_zh,
        "G": "G（" + g_zh + "）", "R": "R（" + r_zh + "）",
        "G_EN": f"G (the {g_word}, giver, reference 1)",
        "R_EN": f"R (the {r_word}, receiver, reference 2)",
        "G_ANCHOR_ZH": g_anchor_zh, "R_ANCHOR_ZH": r_anchor_zh,
        "G_ANCHOR_EN": g_anchor_en, "R_ANCHOR_EN": r_anchor_en,
        "LOC": loc, "GIFT": gift_ph, "LOC_EN": loc_en, "GIFT_EN": gift_en,
        "LOC_DESC": place["effective_desc"] or "（以参考图 3 照片为准）",
        "GIFT_DESC": gift["effective_desc"] or "（以参考图 4 照片为准）",
        "HANDOVER_ZH": handover_zh, "HANDOVER_EN": handover_en,
        "STYLE_ZH": STYLE_ZH, "STYLE_EN": STYLE_EN,
        "SCENE_ZH": "圣诞树 + 灯串 + 纸雪 + 雪地 + 夜空大月亮 + 树下礼物堆 + 木收纳箱",
        "SCENE_EN": "Christmas tree, string lights, paper snow, snowy ground, big moon in the night sky, gift pile under the tree, wooden storage box",
        "ROLE_TABLE": role_table(rows),
        "ASSUMPTIONS": assumptions_md,
        "USED_LINE": used_line,
        "RECEIVER_NAME": rname_text,
        # —— 短占位符（docs/15 §5-1，可选使用；当前模板未引用，渲染结果不变）——
        # G_SHORT / R_SHORT 只用单字母；LOC_SHORT / GIFT_SHORT 只用最短名词短语；对照关系见 SHORT_LEGEND。
        "G_SHORT": "G",
        "R_SHORT": "R",
        "LOC_SHORT": "the gift spot",
        "GIFT_SHORT": "the gift",
        "SHORT_LEGEND": (
            "图例：G = 赠礼方（参考图 1）；R = 收礼方（参考图 2）；"
            "the gift spot = 礼物存放处（参考图 3，" + slot_label(place) + "）；"
            "the gift = 礼物（参考图 4，" + slot_label(gift) + "）"
        ),
    }

    full_shots = [
        {"id": sid, "start": start, "end": end, "title": title, "shot": shot, "action": action, "camera": camera}
        for sid, start, end, title, shot, action, camera in SHOTS
    ]
    warnings = []
    for shot in full_shots:
        if shot["id"] not in _TEMPLATE_TEXT:
            warnings.append("模板里找不到镜头 " + shot["id"] + "，prompt.md 可能缺少这一镜。")

    brief = {
        "schema": SCHEMA,
        "skill": SKILL_NAME,
        "generated_at": generated_at,
        "title": TITLE,
        "spec": {
            "aspect": SPEC["aspect"], "resolution": SPEC["resolution"], "fps": SPEC["fps"],
            "stop_motion_fps": SPEC["stop_motion_fps"], "duration_sec": SPEC["duration_sec"],
            "shots": len(SHOTS), "style": "papercraft stop-motion (pop-up book)",
            "style_sentence_en": STYLE_EN,
        },
        "inputs": {
            "man": man, "woman": woman, "place": place, "gift": gift,
            "receiver_name": {"name": rname_text, "source": rname["source"]},
            "direction": {
                "giver": giver, "receiver": receiver, "label_zh": dir_zh,
                "is_default": not raw["giver_given"],
            },
        },
        "reference_roles": [
            {"ref": "参考图 1", "role": "G", "as": "赠礼方 · " + g_zh, "person": giver,
             "source": g_rec["source"], "path": g_rec["reference_path"]},
            {"ref": "参考图 2", "role": "R", "as": "收礼方 · " + r_zh, "person": receiver,
             "source": r_rec["source"], "path": r_rec["reference_path"]},
            {"ref": "参考图 3", "role": "LOC", "as": "礼物存放处", "source": place["source"],
             "path": place["photo"], "desc": place["effective_desc"]},
            {"ref": "参考图 4", "role": "GIFT", "as": "礼物", "source": gift["source"],
             "path": gift["photo"], "desc": gift["effective_desc"]},
        ],
        "anchors": {
            "G": {"person": giver, "zh": g_anchor_zh, "en": g_anchor_en},
            "R": {"person": receiver, "zh": r_anchor_zh, "en": r_anchor_en},
        },
        "shots": full_shots,
        "assumptions": assumptions,
        "warnings": warnings,
        "delivery_line": used_line,
        "short_placeholders": {
            "G_SHORT": placeholders["G_SHORT"], "R_SHORT": placeholders["R_SHORT"],
            "LOC_SHORT": placeholders["LOC_SHORT"], "GIFT_SHORT": placeholders["GIFT_SHORT"],
            "SHORT_LEGEND": placeholders["SHORT_LEGEND"],
            "note": "短占位符（docs/15 §5-1）：G / R 为单字母，LOC_SHORT / GIFT_SHORT 为最短英文名词短语，对照见 SHORT_LEGEND；模板改用后英文逐镜词数约从 98–144 降到 87–122（7 镜中多数落入 70–100），未改用前 prompt.md 输出不变。",
        },
        "outputs": {"brief": "brief.json", "prompt": "prompt.md"},
        "references": ["references/storyboard.md", "references/inputs.md", "references/qa-checklist.md",
                       "references/video-prompt-template.md", "references/video-model-notes.md",
                       "references/papercraft-adaptation.md"],
    }
    return brief, placeholders


_TEMPLATE_TEXT = ""


def render_template(template_text, placeholders):
    missing = set()

    def repl(match):
        key = match.group(1)
        if key not in placeholders:
            missing.add(key)
            return match.group(0)
        return placeholders[key]

    out = re.sub(r"\{\{\s*([A-Z0-9_]+)\s*\}\}", repl, template_text)
    if missing:
        raise UserError("prompt 模板里的占位符没有对应值：" + ", ".join(sorted(missing)) + "（模板：" + str(TEMPLATE_PATH) + "）")
    leftover = re.findall(r"\{\{[^}]*\}\}", out)
    if leftover:
        raise UserError("prompt.md 里还有未替换的占位符：" + ", ".join(sorted(set(leftover))))
    return out


def parse_args(argv):
    p = argparse.ArgumentParser(
        prog="prepare_brief.py",
        description="圣诞情侣纸艺视频：把用户输入归一化成 brief.json + prompt.md（视频参考包）。",
    )
    p.add_argument("--man-photo", help="男生照片路径（jpg/png/webp）；缺省用默认通用头像")
    p.add_argument("--woman-photo", help="女生照片路径（jpg/png/webp）；缺省用默认通用头像")
    p.add_argument("--man-desc", help="（可选）没有男生照片时的一句人物描述，如：短发戴眼镜、深蓝毛衣")
    p.add_argument("--woman-desc", help="（可选）没有女生照片时的一句人物描述")
    p.add_argument("--place-photo", help="礼物存放处照片路径")
    p.add_argument("--place-desc", help="礼物存放处描述（无照片时使用；两者都有 → 照片优先）")
    p.add_argument("--gift-photo", help="礼物照片路径")
    p.add_argument("--gift-desc", help="礼物描述（无照片时使用；两者都有 → 照片优先）")
    p.add_argument("--giver", choices=("man", "woman"), default=None,
                   help="赠礼方向：man=男生送女生（默认），woman=女生送男生")
    p.add_argument("--receiver-name", default=None,
                   help="接收礼物者名字：1–12 字（去首尾空白）；缺省「亲爱的」；显示在 S7「圣诞快乐」正上方")
    p.add_argument("--out", default="christmas-video-brief", help="输出目录（默认 ./christmas-video-brief）")
    return p.parse_args(argv)


def main(argv=None):
    global _TEMPLATE_TEXT
    args = parse_args(argv)
    if not TEMPLATE_PATH.is_file():
        print(f"prepare_brief.py 错误：缺少 prompt 模板：{TEMPLATE_PATH}", file=sys.stderr)
        return 2
    _TEMPLATE_TEXT = TEMPLATE_PATH.read_text(encoding="utf-8")
    raw = {
        "man_photo": args.man_photo, "woman_photo": args.woman_photo,
        "man_desc": args.man_desc, "woman_desc": args.woman_desc,
        "place_photo": args.place_photo, "place_desc": args.place_desc,
        "gift_photo": args.gift_photo, "gift_desc": args.gift_desc,
        "giver": args.giver or "man", "giver_given": args.giver is not None,
        "receiver_name": args.receiver_name,
    }
    try:
        brief, placeholders = build(raw)
        prompt_md = render_template(_TEMPLATE_TEXT, placeholders)
        out_dir = Path(args.out).expanduser()
        if out_dir.exists() and not out_dir.is_dir():
            raise UserError(f"--out 需要目录，但已存在同名文件：{out_dir}")
        out_dir.mkdir(parents=True, exist_ok=True)
        brief_path = out_dir / "brief.json"
        prompt_path = out_dir / "prompt.md"
        brief_path.write_text(json.dumps(brief, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
        prompt_path.write_text(prompt_md, encoding="utf-8")
    except UserError as exc:
        print(f"prepare_brief.py 错误：{exc}", file=sys.stderr)
        return 2

    print(f"✓ 已生成 brief.json → {brief_path}")
    print(f"✓ 已生成 prompt.md  → {prompt_path}")
    print(brief["delivery_line"])
    for w in brief["warnings"]:
        print("提示：" + w, file=sys.stderr)
    return 0


if __name__ == "__main__":
    sys.exit(main())
