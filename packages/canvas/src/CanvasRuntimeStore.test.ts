import {
  CanvasRuntimeStore,
  computeBlockFocusFlags,
} from "./CanvasRuntimeStore";

describe("CanvasRuntimeStore", () => {
  test("notifies subscribers on update and stops after unsubscribe", () => {
    const store = new CanvasRuntimeStore();
    const listener = jest.fn();
    const unsubscribe = store.subscribe(listener);

    store.update({
      focussedField: ["body.0"],
      formValues: { _id: "root", _component: "Page", body: [] },
      definitions: { components: [] },
    });

    expect(listener).toHaveBeenCalledTimes(1);
    expect(store.snapshot.focussedField).toEqual(["body.0"]);

    unsubscribe();

    store.update({
      focussedField: ["body.1"],
      formValues: { _id: "root", _component: "Page", body: [] },
      definitions: { components: [] },
    });

    expect(listener).toHaveBeenCalledTimes(1);
  });
});

describe("computeBlockFocusFlags", () => {
  const formValues = {
    _id: "root",
    _component: "Page",
    body: [
      {
        _id: "sec0",
        _component: "Section",
        content: [{ _id: "txt0", _component: "Heading" }],
      },
      {
        _id: "sec1",
        _component: "Section",
        content: [{ _id: "txt1", _component: "Heading" }],
      },
      ...Array.from({ length: 9 }, (_, i) => ({
        _id: `sec${i + 2}`,
        _component: "Section",
        content: [],
      })),
    ],
  };

  test("marks active, child, sibling, and ancestor flags accurately without prefix collisions", () => {
    const flagsForSec1 = computeBlockFocusFlags(
      {
        focussedField: ["body.10"],
        formValues,
        definitions: {},
      },
      "body.1"
    );

    expect(flagsForSec1.isActive).toBe(false);
    expect(flagsForSec1.isChildComponentActive).toBe(false);
    expect(flagsForSec1.isSiblingComponentActive).toBe(true);

    const flagsForNestedChild = computeBlockFocusFlags(
      {
        focussedField: ["body.0"],
        formValues,
        definitions: {},
      },
      "body.0.content.0"
    );

    expect(flagsForNestedChild.isActive).toBe(false);
    expect(flagsForNestedChild.isAncestorComponentActive).toBe(true);

    const flagsForParentWhenChildSelected = computeBlockFocusFlags(
      {
        focussedField: ["body.0.content.0"],
        formValues,
        definitions: {},
      },
      "body.0"
    );

    expect(flagsForParentWhenChildSelected.isActive).toBe(false);
    expect(flagsForParentWhenChildSelected.isChildComponentActive).toBe(true);
  });
});
