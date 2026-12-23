---
title: Sect API
description: 从服务端查询大陆、界域、板块和宗门，保存稳定引用并处理异步结果。
sidebar_position: 5
---

如果你的模组需要知道玩家在哪个界域、附近大陆叫什么，或该界域有哪些宗门，从 `SectApi` 查询即可，无需加载区块或重算舆图。判断世界是否受支持时使用 `supports(level)`：使用灵域生成器的主世界也可以查询。

## 接入

本文对应 **Sect 1.0.1** 与 **Saturn 1.6.1**，验证环境为 Minecraft 26.1.2、NeoForge 26.1.2.129、Java 25。将 Sect JAR 放入开发项目的 `libs/`，Saturn 通过 CurseMaven 引入：

```groovy title="build.gradle"
repositories {
  maven { url = "https://cursemaven.com" }
}

dependencies {
  implementation files('libs/sect-1.0.1.jar')
  implementation "curse.maven:saturn-lib-1767455:10542352"
}
```

入口是 `com.iafenvoy.mxt.sect.api.SectApi`。在模组元数据中声明 `sect` 和 `saturn` 运行依赖，不要重复打包。`ContinentId` 位于 `com.iafenvoy.mxt.sect.atlas`，`LocalizedName` 来自 [Saturn 命名系统](../../library/saturn/data/naming.md)的 `com.iafenvoy.saturn.data.naming` 包，其余查询模型位于 `com.iafenvoy.mxt.sect.api`。

## 查询玩家所在界域的宗门

在服务端主线程调用 `PlayerGeography.query(player)`。示例输出发起查询时所在大陆、界域及宗门的名称，返回该界域的宗门列表。玩家在无界域的岛上时，仍能取得大陆名，列表为空。这不是检测玩家是否进入宗门建筑。

```java title="PlayerGeography.java"
import com.iafenvoy.mxt.sect.api.SectApi;
import com.iafenvoy.mxt.sect.api.SectInfo;
import net.minecraft.server.level.ServerPlayer;
import java.util.List;
import java.util.concurrent.CompletableFuture;

public final class PlayerGeography {
    public static CompletableFuture<List<SectInfo>> query(ServerPlayer player) {
        var level = player.level();
        var server = level.getServer();
        var pos = player.blockPosition();
        if (!SectApi.supports(level)) return CompletableFuture.completedFuture(List.of());
        return SectApi.locationAtAsync(level, pos.getX(), pos.getZ()).thenComposeAsync(result -> {
            if (result.isEmpty() || player.level() != level || player.isRemoved())
                return CompletableFuture.completedFuture(List.of());
            var location = result.get();
            location.continent().flatMap(c -> SectApi.continentName(level, c))
                    .ifPresent(n -> System.out.println(n.localized("zh_cn")));
            if (location.domain().isEmpty()) return CompletableFuture.completedFuture(List.of());
            var id = location.domain().get();
            return SectApi.domainName(level, id).thenCombine(SectApi.sects(level, id), (name, sects) -> {
                name.ifPresent(n -> System.out.println(n.localized("zh_cn")));
                for (var sect : sects) System.out.println(sect.name().localized("zh_cn") + " " + sect.status());
                return sects;
            });
        }, server);
    }
}
```

:::warning 线程与耗时
所有方法都从服务端主线程发起。首次构建界域网格可能耗时数百毫秒。已知热区域可用 `domainAt`，远处优先用 `locationAtAsync`。不要在服务端线程调用 `join()` 或 `get()`。缓存命中时回调可能立即执行；访问玩家或世界前用服务器执行器切回主线程，重新检查玩家和世界。调用方应处理异常完成，不能把取消、队列满或计算失败当作没有宗门。
:::

## 方法速查

表中省略共同的第一个参数 `ServerLevel level`。`x`、`z` 为方块坐标，`pos` 为 `BlockPos`，忽略 Y。`root` 是结构起点 `ChunkPos`，不是建筑中心。`continent` 和 `id` 为 `ContinentId`，`domainId` 为 `DomainId`，`sectId` 为 `SectInfo.Id`。不支持的世界返回空值或空列表。

| 方法 | 返回类型 | 用途 |
| --- | --- | --- |
| `supports()` | `boolean` | 检查当前世界是否挂载了灵域生成器及相应地形配置。 |
| `continentAt(x, z)` | `Optional<ContinentId>` | 按舆图对齐规则查询大陆。 |
| `plateAt(x, z)` | `Optional<ContinentId>` | 精确板块归属，深海也可查询。 |
| `domainAt(x, z) / domainAt(pos)` | `Optional<DomainId>` | 查询精确界域，不计算完整地形列。 |
| `locationAt(x, z) / locationAt(pos)` | `Optional<LocationInfo>` | 精确地形列，包含地貌、水域和各级归属。 |
| `locationAtAsync(x, z)` | `CompletableFuture<Optional<LocationInfo>>` | 后台采样，适合首次查询远处位置。 |
| `continent(id)` | `Optional<ContinentInfo>` | 名称、中心、界域数量、范围和比例。 |
| `continentName(id)` | `Optional<LocalizedName>` | 大陆名称。 |
| `domains(continent)` | `CompletableFuture<List<DomainInfo>>` | 按舆图编号列出整陆界域。 |
| `domain(domainId)` | `CompletableFuture<Optional<DomainInfo>>` | 界域名称、主题、代表中心和等面积半径。 |
| `domainName(domainId)` | `CompletableFuture<Optional<LocalizedName>>` | 按完整主题序列解析界域名。 |
| `sects(continent)` | `CompletableFuture<List<SectInfo>>` | 整陆主宗门快照。 |
| `sects(domainId)` | `CompletableFuture<List<SectInfo>>` | 按宗门当前位置筛选，不含无界域条目。 |
| `sect(continent, sectId)` | `CompletableFuture<Optional<SectInfo>>` | 在指定大陆重新查询宗门。 |
| `sectName(continent, sectId)` | `CompletableFuture<Optional<LocalizedName>>` | 重新查询宗门名称。 |
| `countyName(root) / villageName(root)` | `Optional<LocalizedName>` | 由已知结构起点生成县城或村庄名，不验证是否存在。 |
| `invalidate()` | `void` | 清理该世界的运行时查询服务。 |

## 坐标与归属

`continentAt` 与[大陆舆图](./navigation.md)一致，先将 X、Z 分别向下取整至 4 的倍数，例如 `-1` 取 `-4`。海岸线上同一位置的舆图归属和精确结果可能不同。需要同时判断大陆和界域时，从同一个 `LocationInfo` 读取 `continent()` 和 `domain()`。

- `plate()` 表示板块。远海和无尽海没有舆图大陆归属，但仍可能属于某个板块。
- `mainland()` 表示大陆本土网格。岛屿和近海有大陆、无界域；本土河流可能有界域，封闭的内陆水盆可能没有。用 `island()`、`ocean()`、`inlandWater()` 和 `zone()` 区分地貌。
- `theme()` 是界域主题，不是界域编号。`DomainTheme.CODEC` 使用 `temperate`、`frozen`、`desert`、`forbidden`。同一大陆可以有多个同主题界域。`DomainInfo.equivalentRadius()` 以格为单位，不代表真实边界；不要按最近中心推断归属。

## 保存 ID 与显示名称

按存档隔离引用。`ContinentId` 包含大陆网格坐标、布局版本及维度。优先保存查询返回的值：二参数构造默认指向灵域，手动指定主世界要用 `new ContinentId(x, z, Level.OVERWORLD)`，此处是网格坐标。`DomainId` 由大陆 ID 和从零开始的界域编号组成。无界域时保留空值，不要把 `-1` 改成 `0`。

两个类型均有 `CODEC` 与 `STREAM_CODEC`。下例使用 `com.mojang.serialization.JsonOps` 保存和读取已验证的 `DomainId`；读取外部数据时应处理解码错误。

```java
var json = DomainId.CODEC.encodeStart(JsonOps.INSTANCE, domainId).getOrThrow();
var restored = DomainId.CODEC.parse(JsonOps.INSTANCE, json).getOrThrow();
```

保存宗门时分别使用 `ContinentId.CODEC` 和 `SectInfo.Id.CODEC`。后者由结构 ID 和起点区块组成，不含维度。位置修正后用 `sect(level, continent, sectId)` 重查。种子、生成设置或布局算法改变后需要重新验证引用。用 `name.localized("zh_cn")` 等显式语言代码显示名称，不要用名称或枚举序号作为存档键。

## 宗门状态与回档

`PLANNED` 是预测或核对后的规划，探索后可能移动或消失。`GENERATED` 表示已观察到有效结构起点，不证明建筑完好。能把原规划与同起点的小型宗门对应时，`tier()` 保留原等级，`size()` 返回 `SMALL`，`fallback()` 为真。旧记录未必能证明回退路径。查不到规划不等于宗门灭亡。

同一世界内，相同目标的在途查询可共享后台工作。返回列表是不可变快照，不随探索更新。按需重新查询，不要每刻读取整陆名册。首次查询可能写入舆图名称预留记录。资源管理器更替后名称缓存会重建，世界卸载或停服时自动清理查询服务。

原地回档时，先暂停调用方任务，在主线程对旧世界调用 `SectApi.invalidate(level)`。回档方恢复并重新绑定区块、玩家和 `SavedDataStorage` 后，对当前世界再次调用，再丢弃旧快照和排队回调，重新查询。该方法不恢复磁盘数据，也不替换原版内存存档。若只替换了磁盘文件，请重启服务端。Sect 不会自动监听 Rewind 回档。


## 山门显示名 {#site-name}

`SectInfo.name()` 和 `SectApi.sectName` 返回原名。若外部模组为山门指定了新名称，使用 `SectApi.siteDisplayName(level, info)` 读取当前显示名。没有覆盖时返回原名。废弃状态应通过 `SectApi.isAbandoned(level, SectSiteId.of(info))` 判断，不能从名字推断。

```java
LocalizedName name = SectApi.siteDisplayName(level, info);
String label = name.localized(player.clientInformation().language());
```
