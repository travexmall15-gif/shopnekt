import * as React from "react";
import { Button } from "./button";

/**
 * "Load more" affordance — pagination scaffold. V1 has no data feeds;
 * renders a graceful placeholder state.
 */
export function LoadMore({
  disabled = false,
  loading = false,
  onClick,
  label = "Load more",
}: {
  disabled?: boolean;
  loading?: boolean;
  onClick?: () => void;
  label?: string;
}) {
  return (
    <div className="flex justify-center">
      <Button variant="secondary" onClick={onClick} loading={loading} disabled={disabled} size="md">
        {label}
      </Button>
    </div>
  );
}
