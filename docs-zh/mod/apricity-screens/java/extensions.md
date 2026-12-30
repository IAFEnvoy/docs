---
title: 客户端 Java API
description: 注册客户端数据、条件和动作，从 Java 打开资源包页面。
slug: /mod/apricity-screens/extensions
sidebar_position: 1
---

将 Apricity Screens 1.0-beta.4 与 ApricityUI 1.3.3-fix.1 的 Jar 加入开发客户端的编译和运行类路径。使用 Java 25 和 NeoForge 26.1.2。将示例放在仅客户端加载的类中，初始化时在客户端线程注册一次。重复 ID 会被拒绝。

## 接入列表

先创建 [example:notice](../json/screens.md)。依次调用 `SurveyPages.register()` 和 `SurveyPages.update()`，再打开包含列表的页面。

```java
import com.google.gson.JsonArray;
import com.google.gson.JsonObject;
import com.iafenvoy.apricityscreens.api.CustomScreens;
import com.iafenvoy.apricityscreens.api.PageExtensions;
import com.iafenvoy.apricityscreens.api.ScreenBindings;
import net.minecraft.resources.Identifier;
import java.util.Map;

final class SurveyPages {
  private static final Identifier ROUTES = Identifier.parse("survey:routes");

  static void register() {
    ScreenBindings.text(Identifier.parse("survey:caption"), screen -> "Routes");
    ScreenBindings.register(ROUTES, ScreenBindings.Refresh.EVENT,
        screen -> new JsonArray());
    PageExtensions.condition(Identifier.parse("survey:ready"),
        (ctx, value) -> !ScreenBindings.value(ROUTES, ctx.screen()).getAsJsonArray().isEmpty());
    PageExtensions.action(Identifier.parse("survey:show"), (ctx, edition) ->
        ctx.userGesture() && edition.matches("[a-z]{1,16}") &&
        CustomScreens.open(Identifier.parse("example:notice"), Map.of("edition", edition)));
  }

  static void update() {
    JsonObject route = new JsonObject();
    route.addProperty("name", "Ridge");
    JsonArray routes = new JsonArray();
    routes.add(route);
    ScreenBindings.publish(ROUTES, routes);
  }
}
```

```html
<div data-bind="survey:caption"> </div>
<as-list bind="survey:routes" as="r"><div>{{r.name}}</div></as-list>
<div data-enabled='{"test":"survey:ready"}' data-click="survey:show(spring)">Open</div>
```

`EVENT` 策略在调用 `ScreenBindings.invalidate()` 后重新读取。`publish` 用快照替换事件提供者并使缓存失效。固定数据可使用 `PAGE`，计数器使用 `SECOND`，生命值等实时数据使用 `TICK`。文本、数值、布尔值、图片资源 ID 都用 JSON 基本值表示。用 `ScreenBindings.value` 读取对象与数组，读取后不要修改原对象。修改列表后用 `refresh()` 重新展开行。

## 打开与监听界面

```java
boolean opened = CustomScreens.open(Identifier.parse("example:notice"),
    Map.of("edition", "秋季"));
```

先检查返回值。缺失资源、父界面受限或重复导航都可能导致打开失败。`CustomScreens.parent(screen)` 可能返回 null。`back()` 返回上一级，`root()` 退出整条独立界面导航链。

`CustomScreens.register(id, parent -> new SurveyScreen(parent))` 允许资源包调用自己的界面工厂。进入世界后父界面可能为空，请妥善处理。使用独立命名空间。调整已有界面的样式仍使用[适配器](./adapters.md)。

`CustomScreens.listen((id, attached) -> …)` 监听页面挂载与释放。`CustomScreens.onReload(() -> …)` 监听客户端资源重载。集成结束时关闭返回的两个句柄，不要长期持有帧对象和界面引用。使用 [ScreenStyles](../tutorial/panorama.md#styles) 提供配色。

即使用户主动触发了动作，也要验证资源包传入的参数。条件仅执行无副作用的读取操作。不要开放脚本、命令、任意路径、类加载或账号数据。

## 注册本地元素

在客户端注册时调用 `CustomScreens.element(Identifier.parse("survey:badge"), com.sighs.apricityui.init.Element::new)`，即可在 HTML 中使用 `<asx-survey-badge></asx-survey-badge>`。可以将构造器替换为接收 `Document` 与标签名的 ApricityUI 元素子类，仅执行本地界面操作。ID 的两部分都只能包含小写字母、数字和下划线。

## 访问事件与数据失效

~~~java
AutoCloseable subscription = CustomScreens.onVisit((id, phase) -> System.out.println(id + " " + phase));
ScreenBindings.invalidate(Identifier.parse("example:rows"));
~~~

先注册数据提供者。按 ID 失效会保留回调。卸载时关闭订阅。访问阶段为 `ENTER`、`SUSPEND`、`RESUME`、`EXIT`。打开受控子页面会挂起父页面，原有的 `listen` 继续跟踪每次文档挂载。
