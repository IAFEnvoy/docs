---
title: 命名词池
description: 用 Saturn 的数据包词池生成人名，按语言调整词序，并在后台线程安全地分配和保存名称。
sidebar_position: 9
---

Saturn 1.6.1 为 Minecraft 26.1.2 和 1.21.1 提供相同的命名数据格式。下面用一个人名词池生成“李玄”或“李玄清”，英文显示为“Xuan Li”或“Xuan Qing Li”。**词池只定义可选名称**，由使用它的模组决定给谁命名、何时生成、是否允许重名。若只想给宗门添加词条，见 [Sect 数据包示例](../../../mod/sect/datapacks.md#naming-data-packs)。

## 定义词槽和模板 {#pool}

文件位置决定注册表 `saturn:name_pool` 中的 ID。下面的词池是 `example:person`。

```json title="data/example/saturn/name_pool/person.json"
{
  "slots": {
    "surname": ["example:li", {"term": "example:wang", "weight": 2}],
    "given": ["example:xuan", "example:qing"]
  },
  "patterns": [
    {"id": "example:short", "pattern": "{surname}{given}", "weight": 30},
    {"id": "example:long", "pattern": "{surname}{given}{given#2}", "weight": 70}
  ]
}
```

- `slots` 定义候选词条，`patterns` 定义组合方式。先抽模板，再按槽抽词。两处 `weight` 都是相对权重，范围 1–1,000,000，省略时为 1。这里长名占 70%，姓王的概率为 2/3。
- `{given}{given}` 重用一次抽取，必为叠字。`{given}{given#2}` 独立抽两次，仍可能碰巧相同。槽名用小写字母开头，后面可用小写字母、数字和下划线，最长 32 个字符。`#1` 至 `#99` 用于独立绑定，`qualifier` 留给编号。
- 可用 `{whole}` 抽完整名称，或写 `{place}之战` 加固定文本。要让修饰词可选，分别定义包含和不包含该槽的模板，再设定相对权重。

## 按语言调整词序 {#translations}

命名译文放在**服务端数据包**，不是 `assets/.../lang/`。模板 ID 决定使用哪个格式。中文沿用词池的默认词序，英文把姓放到最后。

```json title="data/example/name_lang/en_us.json"
{
  "terms": {"example:li":"Li", "example:wang":"Wang", "example:xuan":"Xuan", "example:qing":"Qing"},
  "formats": {"example:short":"{given} {surname}", "example:long":"{given} {given#2} {surname}"}
}
```

```json title="data/example/name_lang/zh_cn.json"
{
  "terms": {"example:li":"李", "example:wang":"王", "example:xuan":"玄", "example:qing":"清"},
  "qualified_formats": {
    "example:short":"{surname}{given}·{qualifier}",
    "example:long":"{surname}{given}{given#2}·{qualifier}"
  }
}
```

完整词池应为每个词条提供 `en_us`。`formats` 必须保留全部绑定，`qualified_formats` 还要包含 `{qualifier}`。没有编号格式时默认追加 ` (2)`。某语言缺词时整名回退，不混拼。切换语言不会重抽词条。不同资源文件按资源 ID 自然顺序合并，同一路径按包优先级从低到高逐键覆盖。

## 通过标签扩展 {#tags}

让调用方读取 `#example:people` 而非直接读取 `example:person`，其他数据包就能向同一标签追加词池。

```json title="data/example/tags/saturn/name_pool/people.json"
{"values": ["example:person"]}
```

贡献文件可以只包含 `{"slots":{"given":["addon:yun"]}}`。将它的词池 ID 追加到标签，并提供翻译。成员按资源 ID 排序，数组保留原顺序。同槽同 ID 同权重只算一次，权重冲突或同 ID 模板定义不一致会报错。合并后必须有模板，引用的槽不能缺失或为空。修改注册表条目后重开世界或重启服务端。

## 在模组中使用 {#api}

类位于 `com.iafenvoy.saturn.data.naming`，注册表键为 `com.iafenvoy.saturn.registry.SaturnResourceKeys.NAME_POOL`。以下示例使用 26.1.2；1.21.1 将 `Identifier` 换成 `ResourceLocation`，并用 `registryAccess().registryOrThrow(...)` 取得注册表。在服务端主线程读取资源并构建不可变快照：

```java
var registry = level.registryAccess().lookupOrThrow(SaturnResourceKeys.NAME_POOL);
var people = Identifier.parse("example:people");
NamingSnapshot snapshot = NamingSnapshot.capture(registry,
    level.getServer().getResourceManager(), List.of(), List.of(people));
```

最后两个参数分别是直接条目和标签的 ID 列表。若已有 `Holder<NamePool>`，用 `NamePool.from(holder).compile(id, translations)` 校验并编译；数据包引用可用 `NamePool.HOLDER_CODEC`。重载后发布新快照，进行中的任务可以继续使用旧快照。

工作线程只需要快照和稳定的种子。以下示例每个命名范围创建一个分配器，在循环外恢复历史，随后每个新对象调用一次 `allocate`。

```java
var pool = snapshot.pool(people);
var naming = snapshot.naming();
var index = naming.allocator(Naming.CollisionPolicy.TERMS);
history.forEach(index::reserve);

long seed = Naming.key(worldSeed, people, objectId);
Naming.Name selected = index.allocate(pool, seed);
LocalizedName frozen = naming.render(selected);
String label = frozen.localized("zh_cn");
```

| 策略 | 重名判定 |
| --- | --- |
| `NONE` | 允许重复。无需预留时直接调用 `pool.draw(seed)`。 |
| `TERMS` | 比较实际词条组合、固定文字和编号。增删翻译不改变分配。 |
| `LOCALIZED` | 任一已加载语言的最终文本规范化后相同即冲突。 |

`allocate` 成功后自动预留一次。`reserve` 可重复，`release` 每次只减少一次引用。默认重试 8 次后从 2 开始编号。用 `new NameAllocator(snapshot.translations(), policy, exhaustion, retries)` 可改用 `Naming.ExhaustionPolicy.ALLOW_DUPLICATE` 或 `FAIL`。失败只代表尝试次数用完。

相同算法、词池内容与顺序、种子才保证相同抽取结果。唯一分配还取决于占用、策略和提交顺序。不要让多个线程抢占同一索引；用 `index.assign` 按稳定 ID 排序提交。`Naming.Name.CODEC` 保存结构名供将来重译，`LocalizedName.CODEC` 冻结历史文本，两者均有 `STREAM_CODEC`。不要只存种子。
