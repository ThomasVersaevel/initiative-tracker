import React from "react";
import { formatLegendaryText } from "./TypesUtils/Types";

const boldExpression = /\b\d+d\d+(?:\s*[+-]\s*\d+)?(?![A-Za-z])|\bDC\s+\d+\s+[A-Za-z]+\b|\b(?:Str|Dex|Con|Int|Wis|Cha)\b/gi;
const dcExpression = /^DC\s+\d+\s+[A-Za-z]+$/;

const getListMarker = (line) => {
  const checkboxMatch = line.match(/^\s*\[([ xX])\]\s+(.*)$/);
  if (checkboxMatch) {
    return {
      type: "checkbox",
      checked: checkboxMatch[1].toLowerCase() === "x",
      content: checkboxMatch[2],
    };
  }

  const numberedMatch = line.match(/^\s*(\d+)\.\s+(.*)$/);
  if (numberedMatch) {
    return {
      type: "numbered",
      number: Number(numberedMatch[1]),
      content: numberedMatch[2],
    };
  }

  const bulletMatch = line.match(/^\s*-\s+(.*)$/);
  if (bulletMatch) {
    return { type: "bullet", content: bulletMatch[1] };
  }

  return null;
};

const renderInlineText = (text) => {
  const parts = text.split(boldExpression);
  const matches = text.match(boldExpression) || [];

  return parts.reduce((content, part, index) => {
    content.push(part);
    if (matches[index] && (dcExpression.test(matches[index]) || !/^dc\s+\d+\s+[A-Za-z]+$/i.test(matches[index]))) {
      content.push(
        <strong className="dice-expression" key={`${matches[index]}-${index}`}>
          {matches[index]}
        </strong>,
      );
    } else if (matches[index]) {
      content.push(matches[index]);
    }
    return content;
  }, []);
};

export function FormattedText({ text = "", name, amount }) {
  const formattedText = formatLegendaryText(text, name, amount);
  const lines = formattedText.split(/\r?\n/);
  const blocks = [];
  let textLines = [];
  let lineIndex = 0;

  while (lineIndex < lines.length) {
    const marker = getListMarker(lines[lineIndex]);
    if (!marker) {
      textLines.push(lines[lineIndex]);
      lineIndex += 1;
      continue;
    }

    if (textLines.length > 0) {
      blocks.push({ type: "text", content: textLines.join("\n") });
      textLines = [];
    }

    const listType = marker.type;
    const items = [];
    while (lineIndex < lines.length) {
      const itemMarker = getListMarker(lines[lineIndex]);
      if (!itemMarker || itemMarker.type !== listType) break;

      const itemLines = [itemMarker.content];
      lineIndex += 1;
      while (lineIndex < lines.length && !getListMarker(lines[lineIndex])) {
        itemLines.push(lines[lineIndex]);
        lineIndex += 1;
      }

      items.push({
        ...itemMarker,
        content: itemLines.join("\n").trim(),
      });
    }

    blocks.push({ type: "list", listType, items });
  }

  if (textLines.length > 0) {
    blocks.push({ type: "text", content: textLines.join("\n") });
  }

  if (blocks.length === 0) {
    return renderInlineText(formattedText);
  }

  return blocks.map((block, blockIndex) => {
    if (block.type === "text") {
      return (
        <React.Fragment key={`text-${blockIndex}`}>
          {renderInlineText(block.content)}
        </React.Fragment>
      );
    }

    const List = block.listType === "numbered" ? "ol" : "ul";
    const className = [
      "stat-block-text-list",
      block.listType === "checkbox" && "stat-block-text-checkbox-list",
    ]
      .filter(Boolean)
      .join(" ");

    return (
      <List
        className={className}
        key={`list-${blockIndex}`}
        start={
          block.listType === "numbered" ? block.items[0]?.number : undefined
        }
      >
        {block.items.map((item, itemIndex) => (
          <li key={`item-${itemIndex}`}>
            {block.listType === "checkbox" ? (
              <label className="stat-block-text-checkbox-label">
                <input
                  type="checkbox"
                  checked={item.checked}
                  disabled
                  aria-label="Checklist item"
                  className="stat-block-text-checkbox"
                />
                <span>{renderInlineText(item.content)}</span>
              </label>
            ) : (
              renderInlineText(item.content)
            )}
          </li>
        ))}
      </List>
    );
  });
}