/*
 * SPDX-FileCopyrightText: 2026 Ubiquity Press.
 * SPDX-License-Identifier: MIT
 */

import PropTypes from "prop-types";
import React from "react";
import { Label, List } from "semantic-ui-react";
import Overridable from "react-overridable";

const isObject = (value) =>
  value !== null && typeof value === "object" && !Array.isArray(value);

const isEmpty = (value) =>
  value === null ||
  value === undefined ||
  value === "" ||
  (Array.isArray(value) && value.length === 0) ||
  (isObject(value) && Object.keys(value).length === 0);

const renderValue = (value) => {
  if (isEmpty(value)) {
    return null;
  }

  if (Array.isArray(value)) {
    if (value.some((item) => Array.isArray(item) || isObject(item))) {
      return (
        <List bulleted data-testid="array-formatter">
          {value.map((item, index) => (
            // eslint-disable-next-line react/no-array-index-key
            <List.Item key={index}>{renderValue(item)}</List.Item>
          ))}
        </List>
      );
    }
    return (
      <Label.Group size="small" data-testid="array-formatter">
        {value.map((item, index) => (
          // eslint-disable-next-line react/no-array-index-key
          <Label key={index}>{String(item)}</Label>
        ))}
      </Label.Group>
    );
  }

  if (isObject(value)) {
    return (
      <List data-testid="object-formatter">
        {Object.entries(value).map(([key, item]) => (
          <List.Item key={key}>
            <b>{key}</b>: {renderValue(item)}
          </List.Item>
        ))}
      </List>
    );
  }

  return String(value);
};

/**
 * Renders lists as labels and objects as key/value lists, recursively.
 *
 * React cannot render plain objects, and joins lists of strings without a
 * separator, so neither can be displayed as they are.
 */
class StructuredFormatter extends React.Component {
  render() {
    const { value } = this.props;
    return renderValue(value);
  }
}

StructuredFormatter.propTypes = {
  value: PropTypes.oneOfType([PropTypes.array, PropTypes.object]),
};

StructuredFormatter.defaultProps = {
  value: null,
};

export default Overridable.component(
  "InvenioAdministration.StructuredFormatter",
  StructuredFormatter
);
