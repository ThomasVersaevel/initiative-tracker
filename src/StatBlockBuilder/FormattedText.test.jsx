import React from "react";
import { render, screen, within } from "@testing-library/react";
import { FormattedText } from "./FormattedText";

describe("FormattedText lists", () => {
  test("renders bullet and numbered items with continuation lines", () => {
    const { container } = render(
      <FormattedText
        text={"- First item\ncontinues here\n- Second item\n1. First step\n2. Second step"}
      />,
    );

    const lists = container.querySelectorAll("ul, ol");
    expect(lists).toHaveLength(2);
    expect(within(lists[0]).getAllByRole("listitem")).toHaveLength(2);
    expect(
      within(lists[0]).getByText(/First item\s+continues here/),
    ).toBeTruthy();
    expect(within(lists[1]).getAllByRole("listitem")).toHaveLength(2);
    expect(lists[1].tagName).toBe("OL");
  });

  test("renders unchecked and checked checkbox list items", () => {
    render(
      <FormattedText text={"[ ] Unchecked task\n[x] Checked task"} />,
    );

    const checkboxes = screen.getAllByRole("checkbox");
    expect(checkboxes).toHaveLength(2);
    expect(checkboxes[0]).not.toBeChecked();
    expect(checkboxes[1]).toBeChecked();
    expect(checkboxes.every((checkbox) => checkbox.disabled)).toBe(true);
  });
});
