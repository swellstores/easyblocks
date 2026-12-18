import { EditorHistory } from "./EditorHistory";

describe("EditorHistory", () => {
  test("supports push, back, forward, and reset without crossing page boundaries", () => {
    const history = new EditorHistory();

    history.push({
      config: { _id: "page-1", _component: "Page", title: "v1" },
      focussedField: [],
    });
    history.push({
      config: { _id: "page-1", _component: "Page", title: "v2" },
      focussedField: ["body.0"],
    });

    const backEntry = history.back();
    expect(backEntry?.config.title).toBe("v1");
    expect(history.back()).toBeNull();

    const forwardEntry = history.forward();
    expect(forwardEntry?.config.title).toBe("v2");

    history.reset({
      config: { _id: "page-2", _component: "Page", title: "new-page" },
      focussedField: [],
    });

    expect(history.getEntries()).toHaveLength(1);
    expect(history.getEntries()[0].config._id).toBe("page-2");
    expect(history.back()).toBeNull();
    expect(history.forward()).toBeNull();
  });
});
