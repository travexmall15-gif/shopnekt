import * as React from "react";

/**
 * Server-side JSON-LD renderer — emits a schema.org script tag.
 * Only public, allow-listed fields may be passed in (see lib/seo.ts).
 */
export function JsonLd({ data }: { data: Record<string, unknown> | Array<Record<string, unknown>> }) {
  return (
    <script
      type="application/ld+json"
      // The data is built only from our own typed constants — no user input.
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
    />
  );
}
