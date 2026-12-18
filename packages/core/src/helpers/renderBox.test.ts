import React from "react";
import { getSectionPaintStyle, renderBox, resolveTextValue } from "./renderBox";

describe("renderBox", () => {
  test("clones a ForwardRef element with extraProps and children", () => {
    const ForwardBox = React.forwardRef<
      HTMLDivElement,
      React.HTMLAttributes<HTMLDivElement> & { as?: React.ElementType }
    >((props, ref) => React.createElement("div", { ref, ...props }));

    const prebuiltBox = React.createElement(ForwardBox, {
      className: "box-cls",
    });

    const result = renderBox(
      prebuiltBox,
      { as: "section", id: "hero-sec" },
      "Hello"
    );

    expect(React.isValidElement(result)).toBe(true);
    expect(result.type).toBe(ForwardBox);
    expect(result.props.className).toBe("box-cls");
    expect(result.props.as).toBe("section");
    expect(result.props.id).toBe("hero-sec");
    expect(result.props.children).toBe("Hello");
  });

  test("preserves void elements when children is undefined", () => {
    const ForwardImg = React.forwardRef<
      HTMLImageElement,
      React.ImgHTMLAttributes<HTMLImageElement>
    >((props, ref) => React.createElement("img", { ref, ...props }));

    const prebuiltImg = React.createElement(ForwardImg, {
      src: "/pic.png",
    });

    const result = renderBox(prebuiltImg, { alt: "Sample" });

    expect(result.props.src).toBe("/pic.png");
    expect(result.props.alt).toBe("Sample");
    expect("children" in result.props).toBe(false);
  });

  test("falls back to React.createElement when boxElement is not a valid element", () => {
    const result = renderBox(
      null,
      { as: "article", className: "fallback" },
      "Body"
    );

    expect(result.type).toBe("article");
    expect(result.props.className).toBe("fallback");
    expect(result.props.children).toBe("Body");
    expect("as" in result.props).toBe(false);
  });
});

describe("resolveTextValue", () => {
  test("extracts string or { value } object and falls back to empty string", () => {
    expect(resolveTextValue("Heading")).toBe("Heading");
    expect(resolveTextValue({ value: "Compiled Heading" })).toBe(
      "Compiled Heading"
    );
    expect(resolveTextValue({ value: 42 })).toBe("");
    expect(resolveTextValue(null)).toBe("");
  });
});

describe("getSectionPaintStyle", () => {
  test("returns contentVisibility auto for unselected sections and undefined for selected", () => {
    expect(
      getSectionPaintStyle({
        id: "sec-1",
        isEditing: true,
        path: "body.0",
        runtime: {},
        isSelected: false,
      })
    ).toEqual({
      contentVisibility: "auto",
      containIntrinsicSize: "auto 420px",
    });

    expect(
      getSectionPaintStyle(
        {
          id: "sec-1",
          isEditing: true,
          path: "body.0",
          runtime: {},
          isSelected: true,
        },
        360
      )
    ).toBeUndefined();

    expect(getSectionPaintStyle(undefined, 360)).toEqual({
      contentVisibility: "auto",
      containIntrinsicSize: "auto 360px",
    });
  });
});
