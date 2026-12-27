---
title: "披露事件与撤权"
sidebar_position: 3
---

要把回答写入玩家笔记，监听 `com.iafenvoy.npc.api.knowledge.Disclosure`。检索命中、权限放行和服务端发送都可能发生在对话被打断之前。只在客户端确认展示后写入。

```java
var handle = rt.disclosure.listen(event -> {
    if (event.stage() != Disclosure.Stage.DISPLAYED) return;
    for (var item : event.items()) {
        if (!item.retain()) continue;
        var id = event.player() + "/" + event.answer() + "/" + item.key();
        journal.recordOnce(id, event.npc(), item.entry(), item.fields());
    }
});
```

`journal.recordOnce` 由接入方实现，按世界与分支隔离。示例按回答去重。若不同回答包含同一事实，可另按玩家、来源、事实和版本合并。

- `SENT` 只表示发送。用 `session`、`answer`、`revision` 和 `tick` 追溯一次展示。
- 只读取 `fields` 标出的字段。转述还需检查 `share`。用 `corrects` 关联旧条目，保留 `source`、`kind` 和 `confidence`。
- 用 `rt.disclosure.policy` 按定义、节点和字段判断权限。实时提供方也要自行鉴权。撤权时调用 `rt.knowledge.sourceChanged(source)`，同步处理外部笔记中的旧记录。
