---
title: Client Java API
description: Register client data, conditions and actions, then open a resource screen.
slug: /mod/apricity-screens/extensions
sidebar_position: 1
---

Add the Apricity Screens 1.0-beta.4 JAR to the development client’s compile and runtime classpaths, together with ApricityUI 1.3.3-fix.1. Compile with Java 25 for NeoForge 26.1.2. Keep the following code in a client-only class. Register once on the client thread during initialization. Duplicate IDs are rejected.

## Connect a list

Create [example:notice](../json/screens.md) first. Call `SurveyPages.register()` and then `SurveyPages.update()` before opening the page containing the list.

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

The `EVENT` policy reads again after `ScreenBindings.invalidate()`. Calling `publish` replaces an event provider with a snapshot and invalidates it. `PAGE` suits immutable data, `SECOND` suits counters and `TICK` suits live health. Return JSON primitives for text, numbers, booleans and image resource IDs. Read JSON objects and arrays with `ScreenBindings.value` and treat them as immutable. Use `refresh()` for compiled rows after changing a list.

## Open and observe a screen

```java
boolean opened = CustomScreens.open(Identifier.parse("example:notice"),
    Map.of("edition", "Autumn"));
```

Check the return value before assuming the screen opened. Missing resources, blocked parents or recursive navigation can reject the request. `CustomScreens.parent(screen)` may return null. Use `back()` to return one level and `root()` to leave the custom chain.

`CustomScreens.register(id, parent -> new SurveyScreen(parent))` exposes your own screen factory to resource packs. Handle a null parent in a world. Reserve a unique namespace. Keep [adapters](./adapters.md) for restyling existing screens.

`CustomScreens.listen((id, attached) -> …)` observes page attachment and disposal. `CustomScreens.onReload(() -> …)` observes client resource reloads. Close both returned handles when your integration ends. Do not retain frame objects or screen references. Use [ScreenStyles](../tutorial/panorama.md#styles) to supply a palette.

Validate resource pack arguments even when a user activated the action. Limit conditions to side-effect-free reads. Never expose scripting, commands, arbitrary paths, class loading or account data.

## Register a local element

Use `CustomScreens.element(Identifier.parse("survey:badge"), com.sighs.apricityui.init.Element::new)` during client registration to make `<asx-survey-badge></asx-survey-badge>` available to HTML. Replace the constructor with a passive ApricityUI subclass accepting `Document` and a tag name. Both ID parts admit only lowercase letters, digits and underscores.

## Visit events and invalidation

~~~java
AutoCloseable subscription = CustomScreens.onVisit((id, phase) -> System.out.println(id + " " + phase));
ScreenBindings.invalidate(Identifier.parse("example:rows"));
~~~

Register the provider first. Invalidation keeps its callback. Close the subscription when unloading. Visit phases are `ENTER`, `SUSPEND`, `RESUME` and `EXIT`. A controlled child suspends the parent. The existing `listen` hook still observes individual document mounts.
