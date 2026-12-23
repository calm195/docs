"""检查第二版最小字段样例，使用同一页的完整封存集合和固定的撤回场景。"""
from copy import deepcopy
import json
from pathlib import Path


def valid(sample):
    sealed, send = sample["sealed"], sample["send"]
    quota = sealed["quota"]
    edit = sample["edit"]
    opened, withdrawn = sample["opened"], sample["withdrawn"]
    return all((
        sample["get"] == {"X-Task-Box-Version": "1", "X-Task-Box-Read-Version": "2"},
        sample["echo"] == {"X-Task-Box-Read-Version": "2", "Cache-Control": "private, no-store"},
        send.get("sealed_preview_version") == 1,
        send["identity"]["mode"] == "semi" and send["expected_profile_version"] > 0,
        sealed["items"] == [] and sealed["has_more"] is False and bool(sealed["list_version"]),
        not set(sealed).intersection({"total", "completed_count", "body", "ordinal", "participants"}),
        all(set(card) == {"kind", "label"} and card["kind"] and card["label"]
            for card in sealed["sealed_cards"]),
        sealed["legacy_sealed_count"] + len(sealed["sealed_cards"]) == sealed["task_count"],
        all(set(row) == {"id", "status", "version", "sealed_preview_version"}
            and row["sealed_preview_version"] == 1 for row in sealed["mine"]),
        quota["limit"] == 2 and quota["remaining"] == max(0, 2 - quota["used"]),
        set(edit) == {"body", "expected_revision", "expected_task_box_event_version"},
        edit["expected_revision"] == sealed["mine"][0]["version"] and 0 < len(edit["body"].strip()) <= 500,
        set(sample["resolveEdit"]) == {"key"},
        set(sample["history"]) == {"wish_id", "owner_label", "title", "task_count"},
        sample["history"]["task_count"] == sealed["task_count"],
        (opened["task_count"], opened["comment_count"]) == (2, 4),
        (withdrawn["task_count"], withdrawn["comment_count"]) == (1, 3),
        all(0 <= row["completed_count"] <= row["task_count"] for row in (opened, withdrawn)),
    ))


if __name__ == "__main__":
    sample = json.loads(Path(__file__).with_name("task-box.v1.4.examples.json").read_text())
    if not valid(sample):
        raise ValueError("新版正例无效")
    negatives = [
        ("get", {"X-Task-Box-Version": "2"}), ("echo", {"X-Task-Box-Read-Version": "1"}),
        ("send", {"sealed_preview_version": None}), ("send", {"expected_profile_version": 0}),
        ("sealed", {"items": [{"body": "提前公开"}]}), ("sealed", {"completed_count": 0}),
        ("sealed", {"legacy_sealed_count": 0}), ("sealed", {"total": 3}),
        ("sealed", {"quota": {"limit": 2, "used": 2, "remaining": 1}}),
        ("edit", {"kind": "不可改"}), ("edit", {"identity": {}}), ("edit", {"expected_revision": 0}),
        ("resolveEdit", {"body": "禁止持久化"}), ("history", {"sealed_cards": []}),
        ("history", {"comment_count": 0}), ("opened", {"comment_count": 6}),
        ("withdrawn", {"completed_count": 2}), ("withdrawn", {"comment_count": 2}),
    ]
    for part, patch in negatives:
        bad = deepcopy(sample)
        bad[part].update(patch)
        if valid(bad):
            raise ValueError(f"未阻止错误输入 {part}")
    for part in ("sealed_cards", "mine"):
        bad = deepcopy(sample)
        bad["sealed"][part][0]["body"] = "不可回显"
        if valid(bad):
            raise ValueError(f"未阻止正文泄漏 {part}")
    print(f"任务盒 v1.4 正例与 {len(negatives) + 2} 项反例通过")
