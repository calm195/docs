"""检查任务盒跨端请求与响应样例的保密边界和版本关联。"""
from copy import deepcopy
from datetime import datetime
import json
from pathlib import Path


def valid(d):
    event, wish = d["event"], d["wish"]
    send, sealed = d["send"], d["sealed"]
    opened, feedback = d["opened"], d["feedback"]
    images = feedback["image_ids"]
    start, now, opens = (datetime.fromisoformat(event[k]) for k in ("starts_at", "server_time", "opens_at"))
    return all((
        d["header"] == {"X-Task-Box-Version": "1"},
        event["enabled"] and event["phase"] == "collecting" and start <= now < opens,
        wish["category"] == "task_box" and wish["task_box_event_id"] == event["id"],
        not {"duration_days", "expires_at", "refresh_expiry", "reward_method", "reward_text"} & wish.keys(),
        send["expected_task_box_event_version"] == wish["expected_task_box_event_version"] == event["version"],
        send["kind"] in event["kinds"] and 0 < len(send["body"].strip()) <= 500,
        set(d["resolve"]) == {"key", "wish_id"},
        set(sealed) == {"items", "mine", "page", "page_size"} and sealed["items"] == [],
        all(set(row) == {"id", "version", "status"} and row["status"] in
            ("submitted", "rejected", "withdrawn", "removed") for row in sealed["mine"]),
        not {"tasks", "comments", "completed", "task_count", "completed_count", "participants"} & d["pausedHistory"].keys(),
        sealed["mine"][0]["id"] == opened["id"],
        opened["status"] == "approved" and opened["body"] == d["review"]["body"] == send["body"],
        feedback["expected_version"] == opened["version"] == d["reply"]["expected_version"],
        d["reply"]["identity"]["mode"] == "semi" and d["reply"]["expected_profile_version"] > 0,
        d["report"]["reason"].strip() and d["report"].get("expected_version") == d["publishedFeedback"]["version"],
        0 <= d["progress"]["completed_count"] <= d["progress"]["task_count"] <= d["progress"]["total"],
        feedback["body"].strip() and len(feedback["body"]) <= 500,
        len(images) == len(set(images)) <= 3,
        d["publishedFeedback"]["status"] == "approved",
        d["publishedFeedback"]["version"] == d["decision"]["expected_version"] + 1,
        d["http"]["accepted"] == d["http"]["sameKeyReplay"] == 202,
        d["http"]["differentPayload"] == d["http"]["sealedKey"] == d["http"]["lateSubmission"] == 409,
        d["http"]["noReviewRole"] == 403 and d["http"]["oldImage"] == 404,
    ))


def main():
    sample = json.loads(Path(__file__).with_name("task-box.v1.examples.json").read_text())
    if not valid(sample):
        raise ValueError("任务盒正例无效")
    invalid = [
        ("header", {"X-Task-Box-Version": "2"}), ("wish", {"duration_days": 90}),
        ("send", {"expected_task_box_event_version": 1}), ("resolve", {"body": "禁止回传"}),
        ("sealed", {"total": 0}), ("sealed", {"mine": [dict(sample["sealed"]["mine"][0], body="禁止回显")]}),
        ("pausedHistory", {"tasks": []}), ("feedback", {"body": "  "}),
        ("feedback", {"expected_version": 1}), ("feedback", {"image_ids": ["a", "a"]}),
        ("feedback", {"image_ids": ["a", "b", "c", "d"]}), ("publishedFeedback", {"status": "pending"}),
        ("report", {"expected_version": 1}), ("report", {"reason": "  "}),
        ("reply", {"expected_profile_version": 0}), ("progress", {"completed_count": 3}),
        ("pausedHistory", {"completed_count": 0}), ("sealed", {"task_count": 0}),
        ("http", {"noReviewRole": 200}), ("http", {"oldImage": 200}),
    ]
    for part, patch in invalid:
        bad = deepcopy(sample)
        bad[part].update(patch)
        if valid(bad):
            raise ValueError(f"未拦截任务盒反例 {part}")
    print(f"任务盒 v1 正例与 {len(invalid)} 项反例通过")


if __name__ == "__main__":
    main()
