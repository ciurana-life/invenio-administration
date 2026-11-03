/*
 * SPDX-FileCopyrightText: 2022 CERN.
 * SPDX-License-Identifier: MIT
 */

import { act } from "react";
import { createRoot } from "react-dom/client";
import Formatter from "./Formatter";

let container;
let root;
const result = {
  updated: "2022-09-06T14:30:31.576504+00:00",
  metadata: {
    title: "test",
    float: -10.555,
    updated: "2022-09-06T14:30:31.576504+00:00",
    type: {
      id: "event",
      title: {
        de: "Event",
        en: "Event",
      },
      updated: "2022-09-06T14:30:31.576504+00:00",
    },
  },
};
beforeEach(() => {
  // setup a DOM element as a render target
  container = document.createElement("div");
  document.body.appendChild(container);
  root = createRoot(container);
});

afterEach(() => {
  // cleanup on exiting
  act(() => {
    root.unmount();
  });
  container.remove();
  container = null;
  root = null;
});

it("Can format correctly simple date string", () => {
  const property = "updated";
  const resourceSchema = {
    updated: {
      createOnly: false,
      readOnly: true,
      required: false,
      metadata: {},
      title: null,
      type: "date",
    },
  };

  act(() => {
    root.render(
      <Formatter result={result} resourceSchema={resourceSchema} property={property} />
    );
  });

  // check value is correct
  expect(
    container.querySelector('[data-testid="date-formatter"]').textContent
  ).toContain("Sep 6, 2022, 2:30 PM");
});

it("Can format correctly nested date string", () => {
  const property = "metadata.type.updated";
  const resourceSchema = {
    metadata: {
      createOnly: false,
      metadata: {},
      properties: {
        type: {
          createOnly: false,
          metadata: {},
          properties: {
            updated: {
              createOnly: false,
              metadata: {},
              readOnly: true,
              required: false,
              title: null,
              type: "date",
            },
          },
          readOnly: false,
          required: false,
          title: null,
          type: "vocabulary",
        },
      },
      readOnly: false,
      required: true,
      title: null,
      type: "object",
    },
  };

  act(() => {
    root.render(
      <Formatter result={result} resourceSchema={resourceSchema} property={property} />
    );
  });

  // check value is correct
  expect(container.textContent).toContain("Sep 6, 2022, 2:30 PM");
});

it("Can format correctly simple string", () => {
  const property = "metadata.title";
  const resourceSchema = {
    metadata: {
      createOnly: false,
      metadata: {},
      properties: {
        title: {
          createOnly: false,
          readOnly: true,
          required: false,
          title: null,
          type: "string",
        },
      },
      readOnly: false,
      required: true,
      title: null,
      type: "object",
    },
  };

  act(() => {
    root.render(
      <Formatter result={result} resourceSchema={resourceSchema} property={property} />
    );
  });

  // check value is correct
  expect(container.textContent).toContain("test");
});

it("Can format correctly a floated number", () => {
  const property = "metadata.float";
  const resourceSchema = {
    metadata: {
      createOnly: false,
      metadata: {},
      properties: {
        float: {
          createOnly: false,
          readOnly: true,
          metadata: {},
          required: false,
          title: null,
          type: "float",
        },
      },
      readOnly: false,
      required: true,
      title: null,
      type: "object",
    },
  };

  act(() => {
    root.render(
      <Formatter result={result} resourceSchema={resourceSchema} property={property} />
    );
  });

  // check value is correct
  expect(container.textContent).toContain("-10.555");
});

it("Can format a list of strings as labels", () => {
  const resourceSchema = { tags: { type: "array" } };

  act(() => {
    root.render(
      <Formatter
        result={{ tags: ["recommended", "featured"] }}
        resourceSchema={resourceSchema}
        property="tags"
      />
    );
  });

  const labels = container.querySelectorAll('[data-testid="array-formatter"] .label');
  expect(Array.from(labels).map((label) => label.textContent)).toEqual([
    "recommended",
    "featured",
  ]);
});

it("Can format an object as a key/value list", () => {
  const resourceSchema = { props: { type: "object" } };

  act(() => {
    root.render(
      <Formatter
        result={{ props: { scheme: "spdx", synonyms: ["cc-by", "by"] } }}
        resourceSchema={resourceSchema}
        property="props"
      />
    );
  });

  const object = container.querySelector('[data-testid="object-formatter"]');
  expect(object.textContent).toContain("scheme: spdx");
  expect(object.textContent).toContain("synonyms: ");
  expect(
    object.querySelectorAll('[data-testid="array-formatter"] .label')
  ).toHaveLength(2);
});

it("Renders nothing for empty lists and objects", () => {
  const resourceSchema = { tags: { type: "array" }, props: { type: "object" } };

  act(() => {
    root.render(
      <div>
        <Formatter result={{ tags: [] }} resourceSchema={resourceSchema} property="tags" />
        <Formatter result={{ props: {} }} resourceSchema={resourceSchema} property="props" />
      </div>
    );
  });

  expect(container.textContent).toBe("");
});
