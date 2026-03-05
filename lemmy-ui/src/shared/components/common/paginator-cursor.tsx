import { Component, linkEvent } from "inferno";
import { I18NextService } from "../../services";
import { PaginationCursor } from "lemmy-js-client";

interface PaginatorCursorProps {
  nextPage?: PaginationCursor;
  onNext(val: PaginationCursor): void;
  onPrev?(): void;
  hasPrev?: boolean;
}

function handleNext(i: PaginatorCursor) {
  if (i.props.nextPage) {
    i.props.onNext(i.props.nextPage);
  }
}

function handlePrev(i: PaginatorCursor) {
  i.props.onPrev?.();
}

export class PaginatorCursor extends Component<PaginatorCursorProps, any> {
  constructor(props: any, context: any) {
    super(props, context);
  }
  render() {
    const { hasPrev, nextPage } = this.props;
    if (!hasPrev && !nextPage) return null;
    return (
      <div className="paginator my-2">
        {hasPrev && (
          <button
            className="btn btn-secondary me-2"
            onClick={linkEvent(this, handlePrev)}
          >
            {I18NextService.i18n.t("prev")}
          </button>
        )}
        {nextPage && (
          <button
            className="btn btn-secondary"
            onClick={linkEvent(this, handleNext)}
          >
            {I18NextService.i18n.t("next")}
          </button>
        )}
      </div>
    );
  }
}
