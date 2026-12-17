---
title: 开发 API
description: 读取天空快照及受热量，注册背景和天体渲染类型。
sidebar_position: 3
---

## 读取天空和受热量

将开发项目中的 Stellar JAR 加入 Gradle 依赖，例如 `implementation files('libs/stellar-1.0-beta.1.jar')`。运行时也需要安装 Stellar。可选联动可以把 Stellar 类型引用放入独立兼容类，检测到 `stellar` 已加载后再调用。

在服务端主线程调用 `StellarApi.sky(level)`。未绑定的维度以及 Stellar 尚未启动或已经停止时会得到 `Optional.empty()`。返回的 `SkySnapshot` 是不可变的维度快照，可以跨线程读取。获取后续状态时，在服务端主线程重新查询。

下面用无量纲的 `directHeat()` 给温度系统提供增温参考。`8.0` 由接入模组自行选择。

```java
import com.iafenvoy.stellar.api.StellarApi;
import net.minecraft.server.level.ServerLevel;

public final class StellarClimate {
    public static double targetCelsius(ServerLevel level, double base, double fallback) {
        return StellarApi.sky(level)
                .map(sky -> base + 8.0 * sky.directHeat())
                .orElse(fallback);
    }
}
```

| API | 含义 |
| --- | --- |
| `daylight()` | 平滑后的昼夜亮度，范围 `0` 至 `1` |
| `directHeat()` | 水平面的瞬时相对受热量，多颗恒星叠加时可以超过 `1` |
| `observer()` | 观测天体 ID、半径（米）和旋转相位（弧度）。全静态天空为空 |
| `bodies()`、`body(id)` | 从远到近的天空天体列表和按 ID 查找。包含地平线下的天体，排除观测者和装饰背景 |
| `isEclipsed()` | 地平线上方有恒星受到遮挡 |
| `simulationSeconds()` | 当前模拟秒数，切换配置或调整世界时间时可能跳变 |

`SkyBody` 的单位方向 `(x, y, z)` 分别朝东、上、南。`angularRadiusRadians()` 计入视觉缩放，`geometry()` 提供真实半径和距离（米），固定天体没有该数据。`star()` 提供距离权重，`eclipseCoverage()` 和 `visibleLightFraction()` 分别返回遮挡和剩余可见比例。受热量计入入射角、距离衰减和日食，天气、地形及方块遮挡由接入方处理。发光参数见[数据包配置](./datapack.md)。

## 注册背景处理器

扩展在服务端和客户端使用同一个 ID 和 `MapCodec`。`codec()` 返回注册的实例，`type` 选择解码器。`prepare(seed)` 为该图层准备生成器，客户端收到参数后调用生成器。以下示例在天顶生成一个点。

在模组公共入口中使用 `net.neoforged.neoforge.registries.DeferredRegister` 和 `com.iafenvoy.stellar.registry.StellarRegistries` 注册。`modBus` 是模组事件总线。

```java
import com.iafenvoy.stellar.api.BackgroundProcessor;
import com.mojang.serialization.Codec;
import com.mojang.serialization.MapCodec;

public record BeaconLayer(int argb) implements BackgroundProcessor {
    public static final MapCodec<BeaconLayer> CODEC = Codec.INT.fieldOf("argb")
            .xmap(BeaconLayer::new, BeaconLayer::argb);

    @Override
    public MapCodec<BeaconLayer> codec() {
        return CODEC;
    }

    @Override
    public Layer prepare(long seed) {
        return new Layer(1, sink -> sink.add(0, 1, 0, .004f, argb, false));
    }
}
```

```java
DeferredRegister<MapCodec<? extends BackgroundProcessor>> layers =
        DeferredRegister.create(StellarRegistries.BACKGROUND_PROCESSOR, "example");
layers.register("beacon", () -> BeaconLayer.CODEC);
layers.register(modBus);
```

```json
{
  "background": {
    "seed": 123,
    "processors": [{ "type": "example:beacon", "argb": -30652 }]
  }
}
```

纯动态图层可以返回 `Layer.EMPTY`，并在客户端监听 `com.iafenvoy.stellar.event.CreateBackgroundRendererEvent`，通过 `setRenderer` 绑定 `com.iafenvoy.stellar.api.render.BackgroundLayerRenderer`。`draw(view, starAngle, brightness, phase)` 在静态背景之后、天体之前执行。当前视图矩阵只能在绘制期间读取。

## 注册天体渲染类型

为公共配置实现 `BodyRendererType`，再向 `StellarRegistries.BODY_RENDERER` 注册它的 `MapCodec`。有月相的自定义类型可以覆盖 `phaseLight()`，返回同一星系内的光源 ID。

```java
import com.iafenvoy.stellar.api.BodyRendererType;
import com.mojang.serialization.Codec;
import com.mojang.serialization.MapCodec;

public record BeaconBody(float pulse) implements BodyRendererType {
    public static final MapCodec<BeaconBody> CODEC = Codec.floatRange(0, 1).fieldOf("pulse")
            .xmap(BeaconBody::new, BeaconBody::pulse);

    @Override
    public MapCodec<BeaconBody> codec() {
        return CODEC;
    }
}
```

```java
DeferredRegister<MapCodec<? extends BodyRendererType>> bodies =
        DeferredRegister.create(StellarRegistries.BODY_RENDERER, "example");
bodies.register("beacon", () -> BeaconBody.CODEC);
bodies.register(modBus);
```

```json
{ "renderer": { "type": "example:beacon", "pulse": 0.5 } }
```

只在客户端监听 `com.iafenvoy.stellar.event.CreateBodyRendererEvent`。下面的 `BeaconRenderer` 由扩展实现，接口为 `com.iafenvoy.stellar.api.render.BodyRenderer`。

```java
NeoForge.EVENT_BUS.addListener((CreateBodyRendererEvent event) -> {
    if (event.config() instanceof BeaconBody beacon) {
        event.setRenderer(new BeaconRenderer(beacon.pulse()));
    }
});
```

`BodyRenderer.draw(BodyRenderContext)` 接收天体方向与角尺寸、视图矩阵、像素尺度、透明度和游戏时间。`BodyRenderContext` 位于 `com.iafenvoy.stellar.api.render`，只在绘制期间有效。每个事件只能绑定一个渲染器。背景和天体渲染器都可以在 `close()` 中释放自己创建的 GPU 资源。
